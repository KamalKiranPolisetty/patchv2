import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

  const conversations = db.prepare(
    'SELECT * FROM conversations WHERE incident_id = ? ORDER BY timestamp ASC'
  ).all(id);

  const feedback = db.prepare('SELECT * FROM feedback WHERE incident_id = ?').get(id);

  return NextResponse.json({ incident, conversations, feedback: feedback || null });
}
