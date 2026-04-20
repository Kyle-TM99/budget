import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Budget, BudgetInput, budgetsApi } from '@/api/budgets';
import { categoriesApi } from '@/api/categories';
import { formatKRW } from '@/lib/formatters';

export default function BudgetsPage() {
  const qc = useQueryClient();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data: budgets = [], isLoading } = useQuery({
    queryKey: ['budgets', year, month],
    queryFn: () => budgetsApi.list(year, month),
  });
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'EXPENSE'),
    [categories],
  );
  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories],
  );

  const removeMutation = useMutation({
    mutationFn: budgetsApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">예산</h1>
          <p className="text-sm text-slate-500 mt-1">월별·카테고리별 지출 예산을 설정합니다.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            className="input w-24"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          />
          <span className="text-slate-500 text-sm">년</span>
          <input
            type="number"
            min={1}
            max={12}
            className="input w-20"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          />
          <span className="text-slate-500 text-sm">월</span>
        </div>
      </div>

      <BudgetForm
        year={year}
        month={month}
        categories={expenseCategories}
        onSaved={() => qc.invalidateQueries({ queryKey: ['budgets'] })}
      />

      <div className="card divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : budgets.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">설정된 예산이 없습니다.</div>
        ) : (
          budgets.map((b: Budget) => (
            <div key={b.id} className="p-4 flex items-center justify-between">
              <div className="font-medium text-slate-900">
                {categoryMap[b.categoryId]?.name ?? `#${b.categoryId}`}
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm text-slate-700">{formatKRW(b.amount)}</div>
                <button
                  className="btn-danger text-xs px-3 py-1"
                  onClick={() => {
                    if (confirm('삭제할까요?')) removeMutation.mutate(b.id);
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

function BudgetForm({
  year,
  month,
  categories,
  onSaved,
}: {
  year: number;
  month: number;
  categories: { id: number; name: string }[];
  onSaved: () => void;
}) {
  const { register, handleSubmit, reset } = useForm<BudgetInput>({
    defaultValues: { categoryId: categories[0]?.id, year, month, amount: 0 },
  });

  const mutation = useMutation({
    mutationFn: (values: BudgetInput) =>
      budgetsApi.upsert({
        ...values,
        categoryId: Number(values.categoryId),
        amount: Number(values.amount),
        year,
        month,
      }),
    onSuccess: () => {
      onSaved();
      reset({ categoryId: categories[0]?.id, year, month, amount: 0 });
    },
  });

  if (categories.length === 0) {
    return (
      <div className="card p-5 text-sm text-slate-500">
        먼저 지출 카테고리를 1개 이상 등록해주세요.
      </div>
    );
  }

  return (
    <form
      className="card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
      onSubmit={handleSubmit((v) => mutation.mutate(v))}
    >
      <div>
        <label className="label">카테고리</label>
        <select className="input" {...register('categoryId', { required: true, valueAsNumber: true })}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">예산 금액</label>
        <input
          type="number"
          step="1"
          className="input"
          {...register('amount', { required: true, valueAsNumber: true })}
        />
      </div>
      <button type="submit" className="btn-primary" disabled={mutation.isPending}>
        예산 저장
      </button>
    </form>
  );
}
