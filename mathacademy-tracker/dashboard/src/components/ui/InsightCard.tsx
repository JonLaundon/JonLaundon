import type { Insight } from '../../utils/patterns';

const typeStyles = {
  info: 'border-blue-500/30 bg-blue-500/5',
  warning: 'border-amber-500/30 bg-amber-500/5',
  success: 'border-emerald-500/30 bg-emerald-500/5',
  tip: 'border-violet-500/30 bg-violet-500/5',
};

const typeIcons = {
  info: 'i',
  warning: '!',
  success: '\u2713',
  tip: '\u2605',
};

const typeColors = {
  info: 'text-blue-400',
  warning: 'text-amber-400',
  success: 'text-emerald-400',
  tip: 'text-violet-400',
};

export default function InsightCard({ insight }: { insight: Insight }) {
  return (
    <div className={`rounded-xl border p-4 ${typeStyles[insight.type]}`}>
      <div className="flex items-start gap-3">
        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${typeColors[insight.type]} bg-slate-800`}>
          {typeIcons[insight.type]}
        </span>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-200">{insight.title}</h4>
          <p className="text-xs text-slate-400 mt-1">{insight.description}</p>
          {insight.metric && (
            <p className={`text-xs mt-2 font-mono ${typeColors[insight.type]}`}>{insight.metric}</p>
          )}
        </div>
      </div>
    </div>
  );
}
