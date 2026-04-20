import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import {
  LIABILITY_TYPE_LABEL,
  LiabilityInput,
  LiabilitySummary,
  REPAYMENT_METHOD_LABEL,
  liabilitiesApi,
} from '@/api/liabilities';
import type { Account } from '@/api/accounts';

interface Props {
  initial: LiabilitySummary | null;
  accounts: Account[];
  onClose: () => void;
  onSaved: () => void;
}

export function LiabilityForm({ initial, accounts, onClose, onSaved }: Props) {
  const { register, handleSubmit } = useForm<LiabilityInput>({
    defaultValues: initial
      ? {
          name: initial.name,
          type: initial.type,
          principalAmount: Number(initial.principalAmount),
          interestRate: Number(initial.interestRate),
          repaymentMethod: initial.repaymentMethod,
          startedOn: initial.startedOn,
          maturityDate: initial.maturityDate ?? '',
          paymentDay: initial.paymentDay ?? undefined,
          linkedAccountId: initial.linkedAccountId ?? undefined,
          memo: initial.memo ?? '',
        }
      : {
          name: '',
          type: 'CREDIT_LOAN',
          principalAmount: 0,
          interestRate: 0,
          repaymentMethod: 'EQUAL_PAYMENT',
          startedOn: new Date().toISOString().slice(0, 10),
          maturityDate: '',
          paymentDay: 1,
          memo: '',
        },
  });

  const mutation = useMutation({
    mutationFn: (values: LiabilityInput) => {
      const payload: LiabilityInput = {
        ...values,
        principalAmount: Number(values.principalAmount),
        interestRate: Number(values.interestRate),
        paymentDay: values.paymentDay ? Number(values.paymentDay) : null,
        linkedAccountId: values.linkedAccountId ? Number(values.linkedAccountId) : null,
        maturityDate: values.maturityDate ? values.maturityDate : null,
      };
      return initial ? liabilitiesApi.update(initial.id, payload) : liabilitiesApi.create(payload);
    },
    onSuccess: onSaved,
  });

  return (
    <form className="space-y-4" onSubmit={handleSubmit((v) => mutation.mutate(v))}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">부채명</label>
          <input className="input" placeholder="예: 주담대 1억" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">유형</label>
          <select className="input" {...register('type', { required: true })}>
            {Object.entries(LIABILITY_TYPE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">원금 (원)</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('principalAmount', { required: true, valueAsNumber: true })}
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
          <label className="label">상환 방식</label>
          <select className="input" {...register('repaymentMethod', { required: true })}>
            {Object.entries(REPAYMENT_METHOD_LABEL).map(([k, v]) => (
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
            {...register('paymentDay', { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">개시일</label>
          <input type="date" className="input" {...register('startedOn', { required: true })} />
        </div>
        <div>
          <label className="label">만기일</label>
          <input type="date" className="input" {...register('maturityDate')} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">자동 출금 계좌 (상환 시 자동 거래 생성)</label>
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
