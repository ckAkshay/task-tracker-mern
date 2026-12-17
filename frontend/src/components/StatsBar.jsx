export default function StatsBar({ stats }) {
  if (!stats) return null;

  const items = [
    { label: 'Total', value: stats.total },
    { label: 'Pending', value: stats.pending },
    { label: 'In progress', value: stats.inProgress },
    { label: 'Completed', value: stats.completed },
    { label: 'Overdue', value: stats.overdue },
    { label: 'Completion rate', value: `${stats.completionRate}%` },
  ];

  return (
    <div className="stats-bar">
      {items.map((item) => (
        <div key={item.label} className="stat-card">
          <span className="stat-value">{item.value}</span>
          <span className="stat-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
