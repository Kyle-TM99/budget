import { useForm, useWatch } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import {
  INTEREST_TYPE_LABEL,
  SAVINGS_TYPE_LABEL,
  SavingsInput,
  SavingsSummary,
  TAX_TYPE_LABEL,
  savingsApi,
} from '@/api/savings';
import type { Account } from '@/api/accounts';

interface Props {
  initial: SavingsSummary | null;
  accounts: Account[];
  onClose: () => void;
  onSaved: () => void;
}

export function SavingsForm({ initial, accounts, onClose, onSaved }: Props) {
  const { register, handleSubmit, control } = useForm<SavingsInput>({
    defaultValues: initial
      ? {
          name: initial.name,
          type: initial.type,
          principalAmount: Number(initial.principalAmount),
          monthlyContribution: Number(initial.monthlyContribution),
          interestRate: Number(initial.interestRate),
          interestType: initial.interestType,
          taxType: initial.taxType,
          startedOn: initial.startedOn,
          maturityDate: initial.maturityDate,
          depositDay: initial.depositDay ?? undefined,
          linkedAccountId: initial.linkedAccountId ?? undefined,
          memo: initial.memo ?? '',
        }
      : {
          name: '',
          type: 'INSTALLMENT_SAVINGS',
          principalAmount: 0,
          monthlyContribution: 0,
          interestRate: 0,
          interestType: 'SIMPLE',
          taxType: 'TAXABLE',
          startedOn: new Date().toISOString().slice(0, 10),
          maturityDate: '',
          depositDay: 1,
          memo: '',
        },
  });
  const watchedType = useWatch({ control, name: 'type' });

  const mutation = useMutation({
    mutationFn: (values: SavingsInput) => {
      const payload: SavingsInput = {
        ...values,
        principalAmount: Number(values.principalAmount),
        monthlyContribution: Number(values.monthlyContribution),
        interestRate: Number(values.interestRate),
        depositDay: values.depositDay ? Number(values.depositDay) : null,
        linkedAccountId: values.linkedAccountId ? Number(values.linkedAccountId) : null,
      };
      return initial ? savingsApi.update(initial.id, payload) : savingsApi.create(payload);
    },
    onSuccess: onSaved,
  });

  const isDeposit = watchedType === 'TIME_DEPOSIT';

  return (
    <form className="space-y-4" onSubmit={handleSubmit((v) => mutation.mutate(v))}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">상품명</label>
          <input className="input" placeholder="예: KB 정기적금" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">유형</label>
          <select className="input" {...register('type', { required: true })}>
            {Object.entries(SAVINGS_TYPE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">{isDeposit ? '예치 원금 (원)' : '초기 입금 (원, 선택)'}</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('principalAmount', { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">{isDeposit ? '권장 월 납입 (자유)' : '월 납입액 (원)'}</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('monthlyContribution', { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">연 이자율 (%)</label>
          <input
            type="number"
            step="0.001"
            className="input"
            {...register('interestRate', { required: true, valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">이자 방식</label>
          <select className="input" {...register('interestType', { required: true })}>
            {Object.entries(INTEREST_TYPE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">세제</label>
          <select className="input" {...register('taxType', { required: true })}>
            {Object.entries(TAX_TYPE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">납입일 (1~31)</label>
          <input
            type="number"
            min={1}
            max={31}
            className="input"
            {...register('depositDay', { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">개시일</label>
          <input type="date" className="input" {...register('startedOn', { required: true })} />
        </div>
        <div>
          <label className="label">만기일</label>
          <input type="date" className="input" {...register('maturityDate', { required: true })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">자동 출금 계좌 (납입 시 자동 거래 생성)</label>
          <select className="input" {...register('linkedAccountId', { valueAsNumber: true })}>
            <option value="">선택 안함</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label">메모</label>
          <input className="input" {...register('memo')} />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onClose}>
          취소
        </button>
        <button type="submit" className="btn-primary" disabled={mutation.isPending}>
          {initial ? '수정' : '등록'}
        </button>
      </div>
    </form>
  );
}
