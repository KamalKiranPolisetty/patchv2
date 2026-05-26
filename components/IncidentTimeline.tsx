interface TimelineProps {
  status: string;
}

const STEPS = [
  { key: 'opened', label: 'Opened' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'escalated', label: 'Escalated' },
  { key: 'resolved', label: 'Resolved' },
];

const statusOrder: Record<string, number> = {
  opened: 0,
  in_progress: 1,
  escalated: 2,
  resolved: 3,
};

const statusColors: Record<string, string> = {
  opened: 'bg-blue-500',
  in_progress: 'bg-yellow-500',
  escalated: 'bg-red-500',
  resolved: 'bg-green-500',
};

export default function IncidentTimeline({ status }: TimelineProps) {
  const currentOrder = statusOrder[status] ?? 0;

  return (
    <div data-testid="incident-timeline" className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const stepOrder = statusOrder[step.key];
        const isActive = step.key === status;
        const isDone = stepOrder <= currentOrder;
        const color = isActive ? statusColors[step.key] : isDone ? 'bg-indigo-400' : 'bg-slate-200';

        return (
          <div key={step.key} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                data-testid={`timeline-step-${step.key}`}
                className={`w-4 h-4 rounded-full ${color} border-2 ${isActive ? 'border-white ring-2 ring-offset-1 ring-indigo-500' : 'border-white'} transition-all`}
              />
              <span className={`text-xs whitespace-nowrap ${isActive ? 'font-semibold text-slate-800' : 'text-slate-500'}`}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-1 ${stepOrder < currentOrder ? 'bg-indigo-400' : 'bg-slate-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
