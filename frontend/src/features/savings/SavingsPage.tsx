import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SAVINGS_TYPE_LABEL, SavingsSummary, SavingsType, savingsApi } from '@/api/savings';
import { accountsApi } from '@/api/accounts';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { formatDate, formatKRW } from '@/lib/formatters';
import { SavingsForm } from './SavingsForm';
import { SavingsDetailModal } from './SavingsDetailModal';

const TABS: { key: 'ALL' | SavingsType; label: string }[] = [
  { key: 'ALL', label: '전체' },
  { key: 'TIME_DEPOSIT', label: '정기예금' },
  { key: 'INSTALLMENT_SAVINGS', label: '정기적금' },
  { key: 'FREE_SAVINGS', label: '자유적금' },
];

export default function SavingsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'ALL' | SavingsType>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<SavingsSummary | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ['savings'],
    queryFn: savingsApi.list,
  });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: accountsApi.list });

  const removeMutation = useMutation({
    mutationFn: savingsApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['savings'] });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });

  const filtered = useMemo(
    () => (tab === 'ALL' ? plans : plans.filter((p) => p.type === tab)),
    [tab, plans]
  );
  const totalAccumulated = plans
    .filter((p) => !p.closed)
    .reduce((acc, p) => acc + Number(p.accumulated), 0);
  const totalExpected = plans
    .filter((p) => !p.closed)
    .reduce((acc, p) => acc + Number(p.expectedPayout), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">예적금</h1>
          <p className="text-sm text-slate-500 mt-1">
            정기예금·정기적금·자유적금 상품을 등록하고 만기 예상액을 추적합니다.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + 예적금 등록
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="text-xs text-slate-500">누적 납입 합계</div>
          <div className="text-2xl font-bold text-income mt-1">{formatKRW(totalAccumulated)}</div>
        </div>
        <div className="card p-5 bg-gradient-to-br from-brand-50 to-white">
          <div className="text-xs text-slate-500">만기 예상 수령액 합계</div>
          <div className="text-2xl font-bold text-brand-700 mt-1">{formatKRW(totalExpected)}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200">
        {TABS.map((t) => {
          const count = t.key === 'ALL' ? plans.length : plans.filter((p) => p.type === t.key).length;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 transition-colors ${
                tab === t.key
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label} <span className="ml-1 text-xs text-slate-400">{count}</span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="card p-6 text-sm text-slate-500">불러오는 중...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          등록된 상품이 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <SavingsCard
              key={p.id}
              data={p}
              onOpen={() => setDetailId(p.id)}
              onEdit={() => {
                setEditing(p);
                setShowForm(true);
              }}
              onRemove={() => {
                if (confirm(`'${p.name}'을(를) 삭제할까요? 납입 기록과 자동 거래도 함께 삭제됩니다.`)) {
                  removeMutation.mutate(p.id);
                }
              }}
            />
          ))}
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editing ? '예적금 수정' : '예적금 등록'}
      >
        <SavingsForm
          initial={editing}
          accounts={accounts}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            qc.invalidateQueries({ queryKey: ['savings'] });
            qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
          }}
        />
      </Modal>

      {detailId !== null && (
        <SavingsDetailModal
          planId={detailId}
          accounts={accounts}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  );
}

function SavingsCard({
  data,
  onOpen,
  onEdit,
  onRemove,
}: {
  data: SavingsSummary;
  onOpen: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <div
      className={`card p-5 transition-shadow hover:shadow-md cursor-pointer ${
        data.closed ? 'opacity-60' : ''
      }`}
      onClick={onOpen}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-slate-500">{SAVINGS_TYPE_LABEL[data.type]}</div>
          <div className="text-base font-semibold text-slate-900 mt-0.5 truncate">
            {data.name}
            {data.closed && <span className="ml-2 text-xs text-slate-500">(종료)</span>}
          </div>
        </div>
        {!data.closed && <DDayBadge dDay={data.dDayToMaturity} />}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-slate-500">누적 납입</div>
          <div className="text-lg font-bold text-income mt-0.5">{formatKRW(data.accumulated)}</div>
        </div>
        <div>
          <div className="text-xs text-slate-500">만기 예상</div>
          <div className="text-lg font-bold text-brand-700 mt-0.5">{formatKRW(data.expectedPayout)}</div>
        </div>
      </div>

      <div className="mt-3">
        <ProgressBar value={data.progressPercent} tone="income" />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>{data.progressPercent.toFixed(1)}% 납입</span>
          <span>목표 {formatKRW(data.targetContribution)}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-500">
        <div>이자율 · {Number(data.interestRate).toFixed(2)}%</div>
        <div>만기 · {formatDate(data.maturityDate)}</div>
      </div>

      <div className="mt-4 flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
        <button className="btn-secondary text-xs px-3 py-1" onClick={onEdit}>
          수정
        </button>
        <button className="btn-danger text-xs px-3 py-1" onClick={onRemove}>
          삭제
        </button>
      </div>
    </div>
  );
}

function DDayBadge({ dDay }: { dDay: number | null }) {
  if (dDay === null) return null;
  const tone =
    dDay < 0 ? 'bg-slate-200 text-slate-700' : dDay <= 30 ? 'bg-amber-500 text-white' : 'bg-brand-100 text-brand-700';
  const label = dDay < 0 ? '만기 경과' : dDay === 0 ? 'D-DAY' : `D-${dDay}`;
  return (
    <span className={`text-xs px-2 py-1 rounded-md font-medium ${tone}`}>{label}</span>
  );
}
