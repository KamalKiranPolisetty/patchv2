import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import getDb from '@/lib/db';
import Navbar from '@/components/Navbar';

interface Incident {
  id: number;
  status: string;
  priority: string;
  urgency: string;
  impact: string;
  created_at: string;
}

const statusColors: Record<string, string> = {
  opened: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  escalated: 'bg-red-100 text-red-700',
  resolved: 'bg-green-100 text-green-700',
};

export default async function IncidentsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?expired=1');

  const db = getDb();
  const incidents = db.prepare(
    'SELECT * FROM incidents WHERE user_id = ? ORDER BY created_at DESC'
  ).all(user.id) as Incident[];

  return (
    <div className="flex flex-col min-h-screen" data-testid="incidents-page">
      <Navbar username={user.username} />
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 flex-1">
        <h1 data-testid="incidents-heading" className="text-2xl font-bold text-slate-800 mb-6">My Incidents</h1>

        {incidents.length === 0 ? (
          <div data-testid="incidents-empty" className="text-center py-16 text-slate-400">
            <p className="text-lg mb-2">No incidents yet</p>
            <Link href="/" className="text-indigo-600 hover:underline text-sm">Start a support session</Link>
          </div>
        ) : (
          <ul data-testid="incidents-list" className="space-y-3">
            {incidents.map(incident => (
              <li key={incident.id} data-testid={`incident-item-${incident.id}`}>
                <Link
                  href={`/incidents/${incident.id}`}
                  data-testid={`incident-link-${incident.id}`}
                  className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span data-testid={`incident-id-${incident.id}`} className="font-semibold text-slate-800">
                        INC-{String(incident.id).padStart(4, '0')}
                      </span>
                      <span className="ml-3 text-slate-400 text-sm">{new Date(incident.created_at).toLocaleDateString()}</span>
                    </div>
                    <span
                      data-testid={`incident-status-${incident.id}`}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[incident.status] || 'bg-slate-100 text-slate-600'}`}
                    >
                      {incident.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex gap-4 mt-2 text-xs text-slate-500">
                    <span>Priority: <span className="font-medium capitalize">{incident.priority}</span></span>
                    <span>Urgency: <span className="font-medium capitalize">{incident.urgency}</span></span>
                    <span>Impact: <span className="font-medium capitalize">{incident.impact}</span></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
