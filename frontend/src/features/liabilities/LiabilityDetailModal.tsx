import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import {
  LIABILITY_TYPE_LABEL,
  REPAYMENT_METHOD_LABEL,
  RepaymentInput,
  liabilitiesApi,
} from '@/api/liabilities';
import type { Account } from '@/api/accounts';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { formatDate, formatKRW } from '@/lib/formatters';

interface Props {
  liabilityId: number;
  accounts: Account[];
  onClose: () => void;
}

export function LiabilityDetailModal({ liabilityId, accounts, onClose }: Props) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['liability', liabilityId],
    queryFn: () => liabilitiesApi.detail(liabilityId),
  });

  const removeRepaymentMutation = useMutation({
    mutationFn: (repaymentId: number) => liabilitiesApi.removeRepayment(liabilityId, repaymentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['liability', liabilityId] });
      qc.invalidateQueries({ queryKey: ['liabilities'] });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });

  return (
    <Modal open onClose={onClose} title={data?.summary.name ?? '부채 상세'} width="max-w-4xl">
      {isLoading || !data ? (
        <p className="text-sm text-slate-500">불러오는 중...</p>
      ) : (
        <div className="space-y-6">
          <SummarySection data={data.summary} />
          <RepaymentSection
            liabilityId={liabilityId}
            accounts={accounts}
            onSaved={() => {
              qc.invalidateQueries({ queryKey: ['liability', liabilityId] });
              qc.invalidateQueries({ queryKey: ['liabilities'] });
              qc.invalidateQueries({ queryKey: ['transactions'] });
              qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
            }}
          />
          <ScheduleSection schedule={data.schedule} />
          <HistorySection
            repayments={data.repayments}
            onRemove={(id) => {
              if (confirm('이 상환 기록을 삭제할까요? 자동 거래도 함께 삭제됩니다.')) {
                removeRepaymentMutation.mutate(id);
              }
            }}
          />
        </div>
      )}
    </Modal>
  );
}

function SummarySection({ data }: { data: import('@/api/liabilities').LiabilitySummary }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="card p-4 md:col-span-2">
        <div className="text-xs text-slate-500">현재 잔액 (남은 원금)</div>
        <div className="text-2xl font-bold text-expense mt-1">{formatKRW(data.currentBalance)}</div>
        <div className="mt-3">
          <ProgressBar
            value={data.progressPercent}
            label={`상환 진행률 · 누적 상환 원금 ${formatKRW(data.paidPrincipal)}`}
            tone="brand"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
          <Field label="유형" value={LIABILITY_TYPE_LABEL[data.type]} />
          <Field label="상환 방식" value={REPAYMENT_METHOD_LABEL[data.repaymentMethod]} />
          <Field label="원금" value={formatKRW(data.principalAmount)} />
          <Field label="연 이자율" value={`${Number(data.interestRate).toFixed(3)} %`} />
          <Field label="개시일" value={formatDate(data.startedOn)} />
          <Field
            label="만기일"
            value={data.maturityDate ? formatDate(data.maturityDate) : '-'}
          />
          <Field label="누적 이자" value={formatKRW(data.paidInterest)} />
          <Field label="납입일" value={data.paymentDay ? `매월 ${data.paymentDay}일` : '-'} />
        </div>
      </div>
      <div className="card p-4">
        <div className="text-xs text-slate-500">다음 상환 예정</div>
        {data.nextDueDate ? (
          <>
            <div className="text-2xl font-bold mt-1">{formatKRW(data.nextDueAmount)}</div>
            <div className="text-sm text-slate-600 mt-1">{formatDate(data.nextDueDate)}</div>
            <DDayBadge dDay={data.dDayToNextDue} />
          </>
        ) : (
          <p className="text-sm text-slate-500 mt-2">예정된 상환이 없습니다.</p>
        )}
      </div>
    </div>
  );
}

function RepaymentSection({
  liabilityId,
  accounts,
  onSaved,
}: {
  liabilityId: number;
  accounts: Account[];
  onSaved: () => void;
}) {
  const { register, handleSubmit, reset } = useForm<RepaymentInput>({
    defaultValues: {
      paidOn: new Date().toISOString().slice(0, 10),
      principalAmount: 0,
      interestAmount: 0,
      memo: '',
    },
  });
  const mutation = useMutation({
    mutationFn: (values: RepaymentInput) =>
      liabilitiesApi.addRepayment(liabilityId, {
        ...values,
        principalAmount: Number(values.principalAmount),
        interestAmount: Number(values.interestAmount),
        accountId: values.accountId ? Number(values.accountId) : null,
      }),
    onSuccess: () => {
      onSaved();
      reset({ paidOn: new Date().toISOString().slice(0, 10), principalAmount: 0, interestAmount: 0, memo: '' });
    },
  });

  return (
    <div className="card p-5">
      <h4 className="text-sm font-semibold text-slate-900 mb-3">빠른 상환 기록</h4>
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="label">상환일</label>
          <input type="date" className="input" {...register('paidOn', { required: true })} />
        </div>
        <div>
          <label className="label">원금</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('principalAmount', { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">이자</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('interestAmount', { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">출금 계좌</label>
          <select className="input" {...register('accountId', { valueAsNumber: true })}>
            <option value="">자동 (등록된 계좌)</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-primary" disabled={mutation.isPending}>
          상환 기록
        </button>
      </form>
    </div>
  );
}

function ScheduleSection({ schedule }: { schedule: import('@/api/liabilities').ScheduleRow[] }) {
  if (schedule.length === 0) {
    return null;
  }
  return (
    <div className="card overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-900">상환 스케줄 (예상)</h4>
        <span className="text-xs text-slate-500">총 {schedule.length}회</span>
      </div>
      <div className="max-h-72 overflow-y-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs sticky top-0">
            <tr>
              <th className="text-left px-4 py-2 w-12">회차</th>
              <th className="text-left px-4 py-2">예정일</th>
              <th className="text-right px-4 py-2">원금</th>
              <th className="text-right px-4 py-2">이자</th>
              <th className="text-right px-4 py-2">합계</th>
              <th className="text-right px-4 py-2">잔액</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {schedule.map((row) => (
              <tr key={row.seq}>
                <td className="px-4 py-2 text-slate-500">{row.seq}</td>
                <td className="px-4 py-2">{formatDate(row.dueDate)}</td>
                <td className="px-4 py-2 text-right">{formatKRW(row.principal)}</td>
                <td className="px-4 py-2 text-right text-slate-500">{formatKRW(row.interest)}</td>
                <td className="px-4 py-2 text-right font-medium">{formatKRW(row.total)}</td>
                <td className="px-4 py-2 text-right text-slate-500">{formatKRW(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HistorySection({
  repayments,
  onRemove,
}: {
  repayments: import('@/api/liabilities').LiabilityRepayment[];
  onRemove: (id: number) => void;
}) {
  return (
    <div className="card">
      <div className="px-5 py-3 border-b border-slate-100">
        <h4 className="text-sm font-semibold text-slate-900">상환 내역</h4>
      </div>
      {repayments.length === 0 ? (
        <p className="p-5 text-sm text-slate-500">아직 상환 기록이 없습니다.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {repayments.map((r) => (
            <li key={r.id} className="px-5 py-3 flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-800 font-medium">{formatDate(r.paidOn)}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  원금 {formatKRW(r.principalAmount)} · 이자 {formatKRW(r.interestAmount)}
                  {r.memo && ` · ${r.memo}`}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold">{formatKRW(r.totalAmount)}</span>
                <button className="btn-danger text-xs px-2 py-1" onClick={() => onRemove(r.id)}>
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-0.5 text-slate-900">{value}</div>
    </div>
  );
}

function DDayBadge({ dDay }: { dDay: number | null }) {
  if (dDay === null) return null;
  const tone =
    dDay < 0 ? 'bg-expense text-white' : dDay <= 7 ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700';
  const label = dDay < 0 ? `D+${Math.abs(dDay)}` : dDay === 0 ? 'D-DAY' : `D-${dDay}`;
  return (
    <span className={`mt-2 inline-block text-xs px-2 py-1 rounded-md font-medium ${tone}`}>{label}</span>
  );
}
