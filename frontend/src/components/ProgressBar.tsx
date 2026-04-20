interface Props {
  value: number;
  max?: number;
  label?: string;
  tone?: 'brand' | 'income' | 'expense' | 'warning';
}

const TONE: Record<NonNullable<Props['tone']>, string> = {
  brand: 'bg-brand-500',
  income: 'bg-income',
  expense: 'bg-expense',
  warning: 'bg-amber-500',
};

export function ProgressBar({ value, max = 100, label, tone = 'brand' }: Props) {
  const percent = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      {label && (
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
          <span>{label}</span>
          <span className="font-medium text-slate-700">{percent.toFixed(1)}%</span>
        </div>
      )}
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${TONE[tone]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
