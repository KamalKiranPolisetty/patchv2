import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';
import { chat, ChatMessage } from '@/lib/ollama';

export async function POST(req: NextRequest) {
  const user = await getSessionUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { message, tileType, incidentId: existingIncidentId } = await req.json();

  if (!message) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 });
  }

  const db = getDb();

  // Create or reuse incident
  let incidentId: number;
  if (existingIncidentId) {
    const incident = db.prepare('SELECT id, status FROM incidents WHERE id = ? AND user_id = ?').get(existingIncidentId, user.id) as { id: number; status: string } | undefined;
    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }
    if (incident.status === 'resolved') {
      return NextResponse.json({ error: 'Incident is resolved' }, { status: 400 });
    }
    incidentId = incident.id;
    // Move to in_progress if still opened
    if (incident.status === 'opened') {
      db.prepare("UPDATE incidents SET status = 'in_progress' WHERE id = ?").run(incidentId);
    }
  } else {
    const result = db.prepare(
      "INSERT INTO incidents (user_id, status) VALUES (?, 'opened')"
    ).run(user.id);
    incidentId = result.lastInsertRowid as number;
    db.prepare("UPDATE incidents SET status = 'in_progress' WHERE id = ?").run(incidentId);
  }

  // Retrieve relevant documents for RAG
  let context = '';
  if (tileType) {
    const docs = db.prepare(
      "SELECT extracted_text FROM documents WHERE tile_type = ? AND extracted_text != '' ORDER BY created_at DESC LIMIT 3"
    ).all(tileType) as { extracted_text: string }[];
    context = docs.map(d => d.extracted_text).join('\n\n');
  }

  // Build conversation history
  const history = db.prepare(
    'SELECT role, content FROM conversations WHERE incident_id = ? ORDER BY timestamp ASC LIMIT 20'
  ).all(incidentId) as { role: string; content: string }[];

  // Persist user message
  db.prepare(
    'INSERT INTO conversations (incident_id, role, content) VALUES (?, ?, ?)'
  ).run(incidentId, 'user', message);

  // Build messages for LLM
  const systemContent = context
    ? `You are Patch, an IT support assistant. Use the following documentation to help the user:\n\n${context}\n\nBe concise and helpful.`
    : 'You are Patch, an IT support assistant. Be concise and helpful.';

  const messages: ChatMessage[] = [
    { role: 'system', content: systemContent },
    ...history.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content })),
    { role: 'user', content: message },
  ];

  let answer: string;
  try {
    answer = await chat(messages);
  } catch {
    answer = 'The agent is currently unavailable. Please try again later.';
  }

  // Check if LLM suggests escalation
  const escalationKeywords = ['escalate', 'cannot resolve', 'need human', 'specialist', 'tier 2'];
  const shouldEscalate = escalationKeywords.some(kw => answer.toLowerCase().includes(kw));
  if (shouldEscalate) {
    db.prepare(
      "UPDATE incidents SET status = 'escalated', priority = 'high', urgency = 'high', impact = 'high' WHERE id = ?"
    ).run(incidentId);
  }

  // Persist assistant response
  db.prepare(
    'INSERT INTO conversations (incident_id, role, content) VALUES (?, ?, ?)'
  ).run(incidentId, 'assistant', answer);

  return NextResponse.json({ answer, incidentId });
}
