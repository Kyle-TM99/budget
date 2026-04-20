import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/api/dashboard';
import { categoriesApi } from '@/api/categories';
import { ProgressBar } from '@/components/ProgressBar';
import { formatDate, formatKRW } from '@/lib/formatters';

export default function DashboardPage() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const { data: overview, isLoading } = useQuery({
    queryKey: ['dashboard-overview', year, month],
    queryFn: () => dashboardApi.overview(year, month),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  );

  const monthly = overview?.monthly;
  const netWorth = overview?.netWorth;
  const upcoming = overview?.upcoming ?? [];
  const liabilities = overview?.liabilities ?? [];
  const savings = overview?.savings ?? [];

  const liabilityTop = [...liabilities]
    .filter((l) => !l.closed)
    .sort((a, b) => Number(b.currentBalance) - Number(a.currentBalance))
    .slice(0, 3);
  const savingsTop = [...savings]
    .filter((s) => !s.closed)
    .sort((a, b) => (a.dDayToMaturity ?? 99999) - (b.dDayToMaturity ?? 99999))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">대시보드</h1>
        <p className="text-sm text-slate-500 mt-1">
          {year}년 {month}월 가계 현황과 자산 요약입니다.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <NetWorthCard
          label="순자산"
          value={netWorth?.netWorth}
          accent={Number(netWorth?.netWorth ?? 0) >= 0 ? 'text-brand-700' : 'text-expense'}
          loading={isLoading}
          highlight
        />
        <NetWorthCard label="자산 (계좌)" value={netWorth?.assets} accent="text-slate-900" loading={isLoading} />
        <NetWorthCard
          label="예적금 누적"
          value={netWorth?.savingsAccumulated}
          accent="text-income"
          loading={isLoading}
        />
        <NetWorthCard label="부채 잔액" value={netWorth?.liabilities} accent="text-expense" loading={isLoading} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard label="이번 달 수입" value={monthly?.income} accent="text-income" loading={isLoading} />
        <SummaryCard label="이번 달 지출" value={monthly?.expense} accent="text-expense" loading={isLoading} />
        <SummaryCard label="잔액" value={monthly?.net} accent="text-slate-900" loading={isLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900">30일 내 만기·상환 일정</h2>
            <span className="text-xs text-slate-400">{upcoming.length}건</span>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">예정된 일정이 없습니다.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((u) => (
                <li key={`${u.kind}-${u.refId}-${u.date}`} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                        u.kind === 'LIABILITY' ? 'bg-expense/10 text-expense' : 'bg-brand-100 text-brand-700'
                      }`}
                    >
                      {u.kind === 'LIABILITY' ? '상환' : '만기'}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{u.name}</div>
                      <div className="text-xs text-slate-500">{formatDate(u.date)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{formatKRW(u.amount)}</div>
                    <DDay dDay={u.dDay} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3">카테고리별 합계 (이번 달)</h2>
          {isLoading ? (
            <p className="text-sm text-slate-500">불러오는 중...</p>
          ) : !monthly || monthly.byCategory.length === 0 ? (
            <p className="text-sm text-slate-500">아직 거래 내역이 없습니다.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {monthly.byCategory.map((row) => (
                <li key={row.categoryId} className="py-2 flex items-center justify-between">
                  <span className="text-sm text-slate-700">
                    {categoryMap[row.categoryId]?.name ?? `#${row.categoryId}`}
                  </span>
                  <span className="text-sm font-medium">{formatKRW(row.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900">부채 Top 3</h2>
            <Link to="/liabilities" className="text-xs text-brand-700 hover:underline">
              전체 보기 →
            </Link>
          </div>
          {liabilityTop.length === 0 ? (
            <p className="text-sm text-slate-500">등록된 부채가 없습니다.</p>
          ) : (
            <ul className="space-y-3">
              {liabilityTop.map((l) => (
                <li key={l.id}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-800 font-medium truncate">{l.name}</span>
                    <span className="text-sm font-semibold text-expense">{formatKRW(l.currentBalance)}</span>
                  </div>
                  <div className="mt-1.5">
                    <ProgressBar value={l.progressPercent} tone="brand" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900">예적금 만기 임박</h2>
            <Link to="/savings" className="text-xs text-brand-700 hover:underline">
              전체 보기 →
            </Link>
          </div>
          {savingsTop.length === 0 ? (
            <p className="text-sm text-slate-500">등록된 상품이 없습니다.</p>
          ) : (
            <ul className="space-y-3">
              {savingsTop.map((s) => (
                <li key={s.id}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-800 font-medium truncate">{s.name}</span>
                    <DDay dDay={s.dDayToMaturity ?? 0} />
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    누적 {formatKRW(s.accumulated)} · 예상 {formatKRW(s.expectedPayout)}
                  </div>
                  <div className="mt-1.5">
                    <ProgressBar value={s.progressPercent} tone="income" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function NetWorthCard({
  label,
  value,
  accent,
  loading,
  highlight,
}: {
  label: string;
  value?: string;
  accent: string;
  loading?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className={`card p-5 ${highlight ? 'bg-gradient-to-br from-brand-50 to-white' : ''}`}>
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-2xl font-bold mt-2 ${accent}`}>
        {loading ? '...' : formatKRW(value ?? '0')}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  accent,
  loading,
}: {
  label: string;
  value?: string;
  accent: string;
  loading?: boolean;
}) {
  return (
    <div className="card p-5">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-2xl font-bold mt-2 ${accent}`}>
        {loading ? '...' : formatKRW(value ?? '0')}
      </div>
    </div>
  );
}

function DDay({ dDay }: { dDay: number }) {
  const tone =
    dDay < 0 ? 'text-slate-500' : dDay <= 7 ? 'text-expense' : dDay <= 30 ? 'text-amber-600' : 'text-slate-500';
  const label = dDay < 0 ? `D+${Math.abs(dDay)}` : dDay === 0 ? 'D-DAY' : `D-${dDay}`;
  return <span className={`text-xs font-medium ${tone}`}>{label}</span>;
}
