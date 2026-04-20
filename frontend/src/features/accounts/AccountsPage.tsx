import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Account, AccountInput, AccountType, accountsApi } from '@/api/accounts';
import { formatKRW } from '@/lib/formatters';

const TYPE_LABEL: Record<AccountType, string> = { CASH: '현금', BANK: '은행', CARD: '카드' };

export default function AccountsPage() {
  const qc = useQueryClient();
  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: accountsApi.list,
  });
  const [editing, setEditing] = useState<Account | null>(null);
  const [showForm, setShowForm] = useState(false);

  const removeMutation = useMutation({
    mutationFn: accountsApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">자산</h1>
          <p className="text-sm text-slate-500 mt-1">현금, 은행 계좌, 카드 등을 관리합니다.</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + 자산 추가
        </button>
      </div>

      {showForm && (
        <AccountForm
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            qc.invalidateQueries({ queryKey: ['accounts'] });
          }}
        />
      )}

      <div className="card divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : accounts.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">등록된 자산이 없습니다.</div>
        ) : (
          accounts.map((a) => (
            <div key={a.id} className="p-4 flex items-center justify-between">
              <div>
                <div className="font-medium text-slate-900">{a.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{TYPE_LABEL[a.type]}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm text-slate-700">{formatKRW(a.initialBalance)}</div>
                <button
                  className="btn-secondary text-xs px-3 py-1"
                  onClick={() => {
                    setEditing(a);
                    setShowForm(true);
                  }}
                >
                  수정
                </button>
                <button
                  className="btn-danger text-xs px-3 py-1"
                  onClick={() => {
                    if (confirm('정말 삭제하시겠어요?')) removeMutation.mutate(a.id);
                  }}
                >
                  삭제
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function AccountForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Account | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { register, handleSubmit } = useForm<AccountInput>({
    defaultValues: initial
      ? { name: initial.name, type: initial.type, initialBalance: Number(initial.initialBalance) }
      : { name: '', type: 'BANK', initialBalance: 0 },
  });

  const mutation = useMutation({
    mutationFn: (values: AccountInput) =>
      initial ? accountsApi.update(initial.id, values) : accountsApi.create(values),
    onSuccess: onSaved,
  });

  return (
    <form
      className="card p-5 space-y-4"
      onSubmit={handleSubmit((v) => mutation.mutate({ ...v, initialBalance: Number(v.initialBalance) }))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">이름</label>
          <input className="input" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">유형</label>
          <select className="input" {...register('type', { required: true })}>
            <option value="CASH">현금</option>
            <option value="BANK">은행</option>
            <option value="CARD">카드</option>
          </select>
        </div>
        <div>
          <label className="label">초기 잔액</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('initialBalance', { valueAsNumber: true })}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>
          취소
        </button>
        <button type="submit" className="btn-primary" disabled={mutation.isPending}>
          {initial ? '수정' : '추가'}
        </button>
      </div>
    </form>
  );
}
