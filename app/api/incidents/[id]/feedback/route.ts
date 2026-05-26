import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const incident = db.prepare('SELECT * FROM incidents WHERE id = ? AND user_id = ?').get(id, user.id);
  if (!incident) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const existing = db.prepare('SELECT id FROM feedback WHERE incident_id = ?').get(id);
  if (existing) {
    return NextResponse.json({ error: 'Feedback already submitted for this incident' }, { status: 409 });
  }

  const { rating, comments } = await req.json();
  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
  }

  const result = db.prepare(
    'INSERT INTO feedback (incident_id, rating, comments) VALUES (?, ?, ?)'
  ).run(id, rating, comments || '');

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
