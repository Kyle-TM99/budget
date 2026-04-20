import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Category, CategoryInput, CategoryType, categoriesApi } from '@/api/categories';

const TYPE_LABEL: Record<CategoryType, string> = { INCOME: '수입', EXPENSE: '지출' };

export default function CategoriesPage() {
  const qc = useQueryClient();
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const removeMutation = useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">카테고리</h1>
          <p className="text-sm text-slate-500 mt-1">수입/지출을 분류할 카테고리를 관리합니다.</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          + 카테고리 추가
        </button>
      </div>

      {showForm && (
        <CategoryForm
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            qc.invalidateQueries({ queryKey: ['categories'] });
          }}
        />
      )}

      <div className="card divide-y divide-slate-100">
        {isLoading ? (
          <div className="p-6 text-sm text-slate-500">불러오는 중...</div>
        ) : categories.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">등록된 카테고리가 없습니다.</div>
        ) : (
          categories.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="inline-block w-3 h-3 rounded-full"
                  style={{ backgroundColor: c.color || '#cbd5e1' }}
                />
                <div>
                  <div className="font-medium text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{TYPE_LABEL[c.type]}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="btn-secondary text-xs px-3 py-1"
                  onClick={() => {
                    setEditing(c);
                    setShowForm(true);
                  }}
                >
                  수정
                </button>
                <button
                  className="btn-danger text-xs px-3 py-1"
                  onClick={() => {
                    if (confirm('정말 삭제하시겠어요?')) removeMutation.mutate(c.id);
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

function CategoryForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Category | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { register, handleSubmit } = useForm<CategoryInput>({
    defaultValues: initial
      ? { name: initial.name, type: initial.type, color: initial.color ?? '#3b82f6' }
      : { name: '', type: 'EXPENSE', color: '#3b82f6' },
  });

  const mutation = useMutation({
    mutationFn: (values: CategoryInput) =>
      initial ? categoriesApi.update(initial.id, values) : categoriesApi.create(values),
    onSuccess: onSaved,
  });

  return (
    <form className="card p-5 space-y-4" onSubmit={handleSubmit((v) => mutation.mutate(v))}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">이름</label>
          <input className="input" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">유형</label>
          <select className="input" {...register('type', { required: true })}>
            <option value="EXPENSE">지출</option>
            <option value="INCOME">수입</option>
          </select>
        </div>
        <div>
          <label className="label">색상</label>
          <input type="color" className="input h-10 p-1" {...register('color')} />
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
