import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LIABILITY_TYPE_LABEL, LiabilitySummary, liabilitiesApi } from '@/api/liabilities';
import { accountsApi } from '@/api/accounts';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { formatDate, formatKRW } from '@/lib/formatters';
import { LiabilityForm } from './LiabilityForm';
import { LiabilityDetailModal } from './LiabilityDetailModal';

export default function LiabilitiesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LiabilitySummary | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);

  const { data: liabilities = [], isLoading } = useQuery({
    queryKey: ['liabilities'],
    queryFn: liabilitiesApi.list,
  });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: accountsApi.list });

  const removeMutation = useMutation({
    mutationFn: liabilitiesApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['liabilities'] });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });

  const totalBalance = liabilities
    .filter((l) => !l.closed)
    .reduce((acc, l) => acc + Number(l.currentBalance), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">부채</h1>
          <p className="text-sm text-slate-500 mt-1">
            대출, 카드 할부, 마이너스 통장 등을 등록하고 상환을 추적합니다.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + 부채 등록
        </button>
      </div>

      <div className="card p-5 flex items-center justify-between">
        <div>
          <div className="text-xs text-slate-500">총 부채 잔액 (진행 중)</div>
          <div className="text-2xl font-bold text-expense mt-1">{formatKRW(totalBalance)}</div>
        </div>
        <div className="text-xs text-slate-400">
          진행 {liabilities.filter((l) => !l.closed).length}건 · 완료 {liabilities.filter((l) => l.closed).length}건
        </div>
      </div>

      {isLoading ? (
        <div className="card p-6 text-sm text-slate-500">불러오는 중...</div>
      ) : liabilities.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          등록된 부채가 없습니다. 첫 부채를 등록해보세요.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {liabilities.map((l) => (
            <LiabilityCard
              key={l.id}
              data={l}
              onOpen={() => setDetailId(l.id)}
              onEdit={() => {
                setEditing(l);
                setShowForm(true);
              }}
              onRemove={() => {
                if (confirm(`'${l.name}'을(를) 삭제할까요? 모든 상환 기록과 자동 거래도 함께 삭제됩니다.`)) {
                  removeMutation.mutate(l.id);
                }
              }}
            />
          ))}
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editing ? '부채 수정' : '부채 등록'}
      >
        <LiabilityForm
          initial={editing}
          accounts={accounts}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            qc.invalidateQueries({ queryKey: ['liabilities'] });
            qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
          }}
        />
      </Modal>

      {detailId !== null && (
        <LiabilityDetailModal
          liabilityId={detailId}
          accounts={accounts}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  );
}

function LiabilityCard({
  data,
  onOpen,
  onEdit,
  onRemove,
}: {
  data: LiabilitySummary;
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
          <div className="text-xs text-slate-500">{LIABILITY_TYPE_LABEL[data.type]}</div>
          <div className="text-base font-semibold text-slate-900 mt-0.5 truncate">
            {data.name}
            {data.closed && <span className="ml-2 text-xs text-slate-500">(완료)</span>}
          </div>
        </div>
        {data.dDayToNextDue !== null && !data.closed && (
          <DDayBadge dDay={data.dDayToNextDue} />
        )}
      </div>

      <div className="mt-4">
        <div className="text-xs text-slate-500">현재 잔액</div>
        <div className="text-xl font-bold text-expense mt-1">{formatKRW(data.currentBalance)}</div>
      </div>

      <div className="mt-3">
        <ProgressBar value={data.progressPercent} tone="brand" />
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>{data.progressPercent.toFixed(1)}% 상환</span>
          <span>원금 {formatKRW(data.principalAmount)}</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-500">
        <div>이자율 · {Number(data.interestRate).toFixed(2)}%</div>
        <div>
          다음 상환 ·{' '}
          {data.nextDueDate ? formatDate(data.nextDueDate) : '-'}
        </div>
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

function DDayBadge({ dDay }: { dDay: number }) {
  const tone =
    dDay < 0 ? 'bg-expense text-white' : dDay <= 7 ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600';
  const label = dDay < 0 ? `D+${Math.abs(dDay)}` : dDay === 0 ? 'D-DAY' : `D-${dDay}`;
  return (
    <span className={`text-xs px-2 py-1 rounded-md font-medium ${tone}`}>{label}</span>
  );
}
