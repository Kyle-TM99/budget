import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import {
  ContributionInput,
  INTEREST_TYPE_LABEL,
  SAVINGS_TYPE_LABEL,
  SavingsContribution,
  SavingsSummary,
  TAX_TYPE_LABEL,
  savingsApi,
} from '@/api/savings';
import type { Account } from '@/api/accounts';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { formatDate, formatKRW } from '@/lib/formatters';

interface Props {
  planId: number;
  accounts: Account[];
  onClose: () => void;
}

export function SavingsDetailModal({ planId, accounts, onClose }: Props) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['savings', planId],
    queryFn: () => savingsApi.detail(planId),
  });

  const removeContributionMutation = useMutation({
    mutationFn: (id: number) => savingsApi.removeContribution(planId, id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['savings', planId] });
      qc.invalidateQueries({ queryKey: ['savings'] });
      qc.invalidateQueries({ queryKey: ['transactions'] });
      qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
    },
  });

  return (
    <Modal open onClose={onClose} title={data?.summary.name ?? '예적금 상세'} width="max-w-4xl">
      {isLoading || !data ? (
        <p className="text-sm text-slate-500">불러오는 중...</p>
      ) : (
        <div className="space-y-6">
          <SummarySection data={data.summary} />
          <ContributionForm
            planId={planId}
            accounts={accounts}
            defaultAmount={Number(data.summary.monthlyContribution) || 0}
            onSaved={() => {
              qc.invalidateQueries({ queryKey: ['savings', planId] });
              qc.invalidateQueries({ queryKey: ['savings'] });
              qc.invalidateQueries({ queryKey: ['transactions'] });
              qc.invalidateQueries({ queryKey: ['dashboard-overview'] });
            }}
          />
          <ContributionList
            contributions={data.contributions}
            onRemove={(id) => {
              if (confirm('납입 기록을 삭제할까요? 자동 거래도 함께 삭제됩니다.')) {
                removeContributionMutation.mutate(id);
              }
            }}
          />
        </div>
      )}
    </Modal>
  );
}

function SummarySection({ data }: { data: SavingsSummary }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="card p-4 md:col-span-2">
        <div className="text-xs text-slate-500">누적 납입</div>
        <div className="text-2xl font-bold text-income mt-1">{formatKRW(data.accumulated)}</div>
        <div className="mt-3">
          <ProgressBar
            value={data.progressPercent}
            label={`납입 진행률 · 목표 ${formatKRW(data.targetContribution)}`}
            tone="income"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
          <Field label="유형" value={SAVINGS_TYPE_LABEL[data.type]} />
          <Field
            label="이자 방식"
            value={`${INTEREST_TYPE_LABEL[data.interestType]} · 연 ${Number(
              data.interestRate
            ).toFixed(3)}%`}
          />
          <Field label="세제" value={TAX_TYPE_LABEL[data.taxType]} />
          <Field
            label="개시 / 만기"
            value={`${formatDate(data.startedOn)} → ${formatDate(data.maturityDate)}`}
          />
          {data.type === 'TIME_DEPOSIT' && (
            <Field label="예치 원금" value={formatKRW(data.principalAmount)} />
          )}
          {data.type !== 'TIME_DEPOSIT' && (
            <Field label="월 납입액" value={formatKRW(data.monthlyContribution)} />
          )}
          <Field
            label="납입일"
            value={data.depositDay ? `매월 ${data.depositDay}일` : '-'}
          />
        </div>
      </div>
      <div className="card p-4 bg-gradient-to-br from-brand-50 to-white">
        <div className="text-xs text-slate-500">만기 예상 수령액</div>
        <div className="text-2xl font-bold text-brand-700 mt-1">{formatKRW(data.expectedPayout)}</div>
        <div className="mt-3 space-y-1 text-xs text-slate-600">
          <div className="flex justify-between">
            <span>세전 이자</span>
            <span>{formatKRW(data.expectedInterest)}</span>
          </div>
          <div className="flex justify-between">
            <span>세금</span>
            <span>- {formatKRW(data.expectedTax)}</span>
          </div>
        </div>
        <DDayBadge dDay={data.dDayToMaturity} />
      </div>
    </div>
  );
}

function ContributionForm({
  planId,
  accounts,
  defaultAmount,
  onSaved,
}: {
  planId: number;
  accounts: Account[];
  defaultAmount: number;
  onSaved: () => void;
}) {
  const { register, handleSubmit, reset } = useForm<ContributionInput>({
    defaultValues: {
      paidOn: new Date().toISOString().slice(0, 10),
      amount: defaultAmount,
      memo: '',
    },
  });
  const mutation = useMutation({
    mutationFn: (values: ContributionInput) =>
      savingsApi.addContribution(planId, {
        ...values,
        amount: Number(values.amount),
        accountId: values.accountId ? Number(values.accountId) : null,
      }),
    onSuccess: () => {
      onSaved();
      reset({ paidOn: new Date().toISOString().slice(0, 10), amount: defaultAmount, memo: '' });
    },
  });

  return (
    <div className="card p-5">
      <h4 className="text-sm font-semibold text-slate-900 mb-3">빠른 납입</h4>
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="label">납입일</label>
          <input type="date" className="input" {...register('paidOn', { required: true })} />
        </div>
        <div>
          <label className="label">금액</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('amount', { valueAsNumber: true, required: true })}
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
          납입 기록
        </button>
      </form>
    </div>
  );
}

function ContributionList({
  contributions,
  onRemove,
}: {
  contributions: SavingsContribution[];
  onRemove: (id: number) => void;
}) {
  return (
    <div className="card">
      <div className="px-5 py-3 border-b border-slate-100">
        <h4 className="text-sm font-semibold text-slate-900">납입 내역</h4>
      </div>
      {contributions.length === 0 ? (
        <p className="p-5 text-sm text-slate-500">아직 납입 기록이 없습니다.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {contributions.map((c) => (
            <li key={c.id} className="px-5 py-3 flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-800 font-medium">{formatDate(c.paidOn)}</div>
                {c.memo && <div className="text-xs text-slate-500 mt-0.5">{c.memo}</div>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-income">+ {formatKRW(c.amount)}</span>
                <button className="btn-danger text-xs px-2 py-1" onClick={() => onRemove(c.id)}>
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
    dDay < 0 ? 'bg-slate-200 text-slate-700' : dDay <= 30 ? 'bg-amber-500 text-white' : 'bg-brand-100 text-brand-700';
  const label = dDay < 0 ? '만기 경과' : dDay === 0 ? 'D-DAY' : `D-${dDay}`;
  return (
    <span className={`mt-3 inline-block text-xs px-2 py-1 rounded-md font-medium ${tone}`}>{label}</span>
  );
}
