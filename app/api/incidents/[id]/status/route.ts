import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const incident = db.prepare('SELECT * FROM incidents WHERE id = ? AND user_id = ?').get(id, user.id) as {
    id: number; status: string;
  } | undefined;
  if (!incident) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const body = await req.json();
  const { status, priority, urgency, impact, resolutionDetails, resolvedBy, resolverName } = body;

  const validStatuses = ['opened', 'in_progress', 'escalated', 'resolved'];
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const fields: string[] = [];
  const values: unknown[] = [];

  if (status) { fields.push('status = ?'); values.push(status); }
  if (priority) { fields.push('priority = ?'); values.push(priority); }
  if (urgency) { fields.push('urgency = ?'); values.push(urgency); }
  if (impact) { fields.push('impact = ?'); values.push(impact); }
  if (resolutionDetails) { fields.push('resolution_details = ?'); values.push(resolutionDetails); }
  if (resolvedBy) { fields.push('resolved_by = ?'); values.push(resolvedBy); }
  if (resolverName) { fields.push('resolver_name = ?'); values.push(resolverName); }
  if (status === 'resolved') { fields.push('resolution_date = CURRENT_TIMESTAMP'); }

  if (fields.length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
  }

  values.push(id, user.id);
  db.prepare(`UPDATE incidents SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`).run(...values);

  const updated = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id);
  return NextResponse.json({ incident: updated });
}
