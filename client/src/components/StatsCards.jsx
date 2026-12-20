import { Layers, Send, CalendarClock, AlertTriangle } from 'lucide-react';
import { getDeadlineInfo } from '../utils/dateUtils.js';

export default function StatsCards({ applications }) {
  const total = applications.length;
  const toApply = applications.filter((app) => app.status === 'To Apply').length;
  const applied = applications.filter((app) => app.status === 'Applied').length;
  const interview = applications.filter((app) => app.status === 'Interview').length;
  const accepted = applications.filter((app) => app.status === 'Accepted').length;
  const active = applied + interview;

  let upcoming = 0;
  let overdue = 0;

  for (const app of applications) {
    const info = getDeadlineInfo(app.deadline, app.status);
    if (info.state === 'upcoming') upcoming += 1;
    if (info.state === 'overdue') overdue += 1;
  }

  const cards = [
    {
      label: 'Total Applications',
      value: total,
      meta: `${toApply} to apply · ${accepted} accepted`,
      icon: Layers,
      tone: 'indigo',
    },
    {
      label: 'In Progress',
      value: active,
      meta: `${applied} applied · ${interview} interview`,
      icon: Send,
      tone: 'sky',
    },
    {
      label: 'Upcoming Deadlines',
      value: upcoming,
      meta: 'To apply within 7 days',
      icon: CalendarClock,
      tone: upcoming > 0 ? 'amber' : 'neutral',
    },
    {
      label: 'Overdue',
      value: overdue,
      meta: overdue > 0 ? 'Past deadline, still To Apply' : 'All deadlines on track',
      icon: AlertTriangle,
      tone: overdue > 0 ? 'rose' : 'neutral',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Dashboard statistics">
      {cards.map(({ label, value, meta, icon: Icon, tone }) => (
        <article key={label} className={`stat-card stat-card-${tone}`}>
          <div className="stat-header">
            <span className="stat-label">{label}</span>
            <span className={`stat-icon stat-icon-${tone}`} aria-hidden="true">
              <Icon size={18} strokeWidth={2} />
            </span>
          </div>
          <div className="stat-value">{value}</div>
          <p className="stat-meta">{meta}</p>
        </article>
      ))}
    </section>
  );
}
