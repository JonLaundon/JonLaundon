interface Props {
  data: Map<string, number>;
}

export default function ActivityHeatmap({ data }: Props) {
  // Build 52 weeks of data ending today
  const today = new Date();
  const cells: { date: string; xp: number; weekIdx: number; dayIdx: number }[] = [];

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayOfWeek = d.getDay();
    const weekIdx = Math.floor((364 - i + ((today.getDay() + 6) % 7)) / 7);

    cells.push({
      date: dateStr,
      xp: data.get(dateStr) ?? 0,
      weekIdx: 52 - Math.floor(i / 7),
      dayIdx: dayOfWeek,
    });
  }

  const maxXP = Math.max(...Array.from(data.values()), 1);

  function getColor(xp: number): string {
    if (xp === 0) return '#1e293b';
    const intensity = Math.min(xp / maxXP, 1);
    if (intensity < 0.25) return '#1e3a5f';
    if (intensity < 0.5) return '#1d4ed8';
    if (intensity < 0.75) return '#2563eb';
    return '#3b82f6';
  }

  const dayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Activity Heatmap</h3>
      <div className="flex gap-1 overflow-x-auto pb-2">
        <div className="flex flex-col gap-1 mr-1">
          {dayLabels.map((label, i) => (
            <div key={i} className="h-3 text-[9px] text-slate-500 leading-3 w-6">{label}</div>
          ))}
        </div>
        <div className="flex gap-[3px]">
          {Array.from({ length: 53 }, (_, weekIdx) => (
            <div key={weekIdx} className="flex flex-col gap-[3px]">
              {Array.from({ length: 7 }, (_, dayIdx) => {
                const cell = cells.find((c) => c.weekIdx === weekIdx && c.dayIdx === dayIdx);
                return (
                  <div
                    key={dayIdx}
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: getColor(cell?.xp ?? 0) }}
                    title={cell ? `${cell.date}: ${cell.xp} XP` : ''}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-2 justify-end">
        <span className="text-[10px] text-slate-500">Less</span>
        {['#1e293b', '#1e3a5f', '#1d4ed8', '#2563eb', '#3b82f6'].map((color) => (
          <div key={color} className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
        ))}
        <span className="text-[10px] text-slate-500">More</span>
      </div>
    </div>
  );
}
