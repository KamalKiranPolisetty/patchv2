import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getSessionUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const incidents = db.prepare(
    'SELECT * FROM incidents WHERE user_id = ? ORDER BY created_at DESC'
  ).all(user.id);

  return NextResponse.json({ incidents });
}
