import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import {
  Transaction,
  TransactionInput,
  TransactionType,
  transactionsApi,
} from '@/api/transactions';
import { accountsApi } from '@/api/accounts';
import { categoriesApi } from '@/api/categories';
import { formatDate, formatKRW } from '@/lib/formatters';

const TYPE_LABEL: Record<TransactionType, string> = {
  INCOME: '수입',
  EXPENSE: '지출',
  TRANSFER: '이체',
};

const TYPE_COLOR: Record<TransactionType, string> = {
  INCOME: 'text-income',
  EXPENSE: 'text-expense',
  TRANSFER: 'text-slate-500',
};

export default function TransactionsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => transactionsApi.list(),
  });
  const { data: accounts = [] } = useQuery({ queryKey: ['accounts'], queryFn: accountsApi.list });
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: categoriesApi.list });

  const accountMap = useMemo(() => Object.fromEntries(accounts.map((a) => [a.id, a])), [accounts]);
  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);

  const removeMutation = useMutation({
    mutationFn: transactionsApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['transactions'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">거래 내역</h1>
          <p className="text-sm text-slate-500 mt-1">수입과 지출, 이체 내역을 기록합니다.</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + 거래 추가
        </button>
      </div>

      {showForm && (
        <TransactionForm
          initial={editing}
          accounts={accounts}
          categories={categories}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            qc.invalidateQueries({ queryKey: ['transactions'] });
            qc.invalidateQueries({ queryKey: ['dashboard'] });
          }}
        />
      )}

      <div className="card divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : transactions.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">아직 거래 내역이 없습니다.</div>
        ) : (
          transactions.map((t) => (
            <div key={t.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{formatDate(t.occurredOn)}</span>
                  <span>·</span>
                  <span>{accountMap[t.accountId]?.name ?? '-'}</span>
                  {t.categoryId && (
                    <>
                      <span>·</span>
                      <span>{categoryMap[t.categoryId]?.name ?? '-'}</span>
                    </>
                  )}
                </div>
                <div className="mt-1 text-sm text-slate-800 truncate">{t.memo || '메모 없음'}</div>
              </div>
              <div className={`text-sm font-semibold ${TYPE_COLOR[t.type]}`}>
                {t.type === 'EXPENSE' ? '-' : t.type === 'INCOME' ? '+' : ''}
                {formatKRW(t.amount)}
                <div className="text-[10px] text-slate-400 text-right mt-0.5">{TYPE_LABEL[t.type]}</div>
              </div>
              <div className="flex flex-col gap-1">
                <button
                  className="btn-secondary text-xs px-2 py-1"
                  onClick={() => {
                    setEditing(t);
                    setShowForm(true);
                  }}
                >
                  수정
                </button>
                <button
                  className="btn-danger text-xs px-2 py-1"
                  onClick={() => {
                    if (confirm('삭제할까요?')) removeMutation.mutate(t.id);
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

function TransactionForm({
  initial,
  accounts,
  categories,
  onClose,
  onSaved,
}: {
  initial: Transaction | null;
  accounts: { id: number; name: string }[];
  categories: { id: number; name: string; type: 'INCOME' | 'EXPENSE' }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { register, handleSubmit, watch } = useForm<TransactionInput>({
    defaultValues: initial
      ? {
          accountId: initial.accountId,
          categoryId: initial.categoryId ?? undefined,
          type: initial.type,
          amount: Number(initial.amount),
          occurredOn: initial.occurredOn,
          memo: initial.memo ?? '',
        }
      : {
          accountId: accounts[0]?.id,
          categoryId: undefined,
          type: 'EXPENSE',
          amount: 0,
          occurredOn: new Date().toISOString().slice(0, 10),
          memo: '',
        },
  });

  const type = watch('type');
  const filteredCategories = categories.filter(
    (c) => type === 'TRANSFER' || c.type === (type as 'INCOME' | 'EXPENSE'),
  );

  const mutation = useMutation({
    mutationFn: (values: TransactionInput) => {
      const payload: TransactionInput = {
        ...values,
        accountId: Number(values.accountId),
        amount: Number(values.amount),
        categoryId: values.categoryId ? Number(values.categoryId) : null,
      };
      return initial ? transactionsApi.update(initial.id, payload) : transactionsApi.create(payload);
    },
    onSuccess: onSaved,
  });

  if (accounts.length === 0) {
    return (
      <div className="card p-5 text-sm text-slate-500">
        먼저 자산을 1개 이상 등록해주세요.{' '}
        <button className="text-brand-600 underline" onClick={onClose}>
          닫기
        </button>
      </div>
    );
  }

  return (
    <form className="card p-5 space-y-4" onSubmit={handleSubmit((v) => mutation.mutate(v))}>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">유형</label>
          <select className="input" {...register('type', { required: true })}>
            <option value="EXPENSE">지출</option>
            <option value="INCOME">수입</option>
            <option value="TRANSFER">이체</option>
          </select>
        </div>
        <div>
          <label className="label">자산</label>
          <select className="input" {...register('accountId', { required: true, valueAsNumber: true })}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">카테고리</label>
          <select className="input" {...register('categoryId')}>
            <option value="">선택 안함</option>
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">금액</label>
          <input
            type="number"
            step="1"
            className="input"
            {...register('amount', { required: true, valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="label">날짜</label>
          <input type="date" className="input" {...register('occurredOn', { required: true })} />
        </div>
        <div className="sm:col-span-3">
          <label className="label">메모</label>
          <input className="input" {...register('memo')} />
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
