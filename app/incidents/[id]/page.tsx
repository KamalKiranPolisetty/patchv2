import { redirect, notFound } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import getDb from '@/lib/db';
import Navbar from '@/components/Navbar';
import IncidentTimeline from '@/components/IncidentTimeline';
import IncidentDetailClient from './IncidentDetailClient';

interface Incident {
  id: number;
  user_id: number;
  status: string;
  priority: string;
  urgency: string;
  impact: string;
  resolution_details: string | null;
  resolved_by: string | null;
  resolver_name: string | null;
  resolution_date: string | null;
  created_at: string;
}

interface Conversation {
  id: number;
  incident_id: number;
  role: string;
  content: string;
  timestamp: string;
}

interface Feedback {
  id: number;
  incident_id: number;
  rating: number;
  comments: string;
}

export default async function IncidentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect('/login?expired=1');

  const { id } = await params;
  const db = getDb();

  const incident = db.prepare('SELECT * FROM incidents WHERE id = ? AND user_id = ?').get(id, user.id) as Incident | undefined;
  if (!incident) notFound();

  const conversations = db.prepare(
    'SELECT * FROM conversations WHERE incident_id = ? ORDER BY timestamp ASC'
  ).all(id) as Conversation[];

  const feedback = db.prepare('SELECT * FROM feedback WHERE incident_id = ?').get(id) as Feedback | null;

  return (
    <div className="flex flex-col min-h-screen" data-testid="incident-page">
      <Navbar username={user.username} />
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 flex-1">
        {/* Header */}
        <div data-testid="incident-header" className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h1 data-testid="incident-id-heading" className="text-xl font-bold text-slate-800">
              INC-{String(incident.id).padStart(4, '0')}
            </h1>
            <span
              data-testid="incident-status-badge"
              className={`text-sm font-medium px-3 py-1 rounded-full ${
                incident.status === 'resolved' ? 'bg-green-100 text-green-700' :
                incident.status === 'escalated' ? 'bg-red-100 text-red-700' :
                incident.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                'bg-blue-100 text-blue-700'
              }`}
            >
              {incident.status.replace('_', ' ')}
            </span>
          </div>
          <IncidentTimeline status={incident.status} />
        </div>

        {/* Details panel */}
        <div data-testid="incident-details-panel" className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
          <h2 className="font-semibold text-slate-700 mb-3 text-sm uppercase tracking-wide">Details</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Priority</p>
              <p data-testid="incident-priority" className="font-medium text-slate-700 capitalize">{incident.priority}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Urgency</p>
              <p data-testid="incident-urgency" className="font-medium text-slate-700 capitalize">{incident.urgency}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Impact</p>
              <p data-testid="incident-impact" className="font-medium text-slate-700 capitalize">{incident.impact}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Opened</p>
              <p data-testid="incident-created-at" className="font-medium text-slate-700">{new Date(incident.created_at).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Resolution info */}
        {incident.status === 'resolved' && (
          <div data-testid="resolution-info" className="bg-green-50 rounded-xl border border-green-200 p-5 mb-4">
            <h2 className="font-semibold text-green-800 mb-2">Resolution</h2>
            {incident.resolution_details && (
              <p data-testid="resolution-details" className="text-slate-600 text-sm mb-2">{incident.resolution_details}</p>
            )}
            <div className="flex gap-4 text-sm">
              {incident.resolved_by && (
                <span data-testid="resolved-by">Resolved by: <span className="font-medium capitalize">{incident.resolved_by}</span></span>
              )}
              {incident.resolver_name && (
                <span data-testid="resolver-name">Resolver: <span className="font-medium">{incident.resolver_name}</span></span>
              )}
              {incident.resolution_date && (
                <span data-testid="resolution-date">{new Date(incident.resolution_date).toLocaleDateString()}</span>
              )}
            </div>
          </div>
        )}

        {/* Conversation + chat */}
        <IncidentDetailClient
          incidentId={incident.id}
          initialConversations={conversations}
          status={incident.status}
          existingFeedback={feedback}
        />
      </main>
    </div>
  );
}
