import { NavLink, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth-store';

const navGroups: { title: string; items: { to: string; label: string; end?: boolean }[] }[] = [
  {
    title: '개요',
    items: [{ to: '/', label: '대시보드', end: true }],
  },
  {
    title: '기록',
    items: [
      { to: '/transactions', label: '거래 내역' },
      { to: '/budgets', label: '예산' },
    ],
  },
  {
    title: '자산 · 부채',
    items: [
      { to: '/accounts', label: '자산 (계좌)' },
      { to: '/savings', label: '예적금' },
      { to: '/liabilities', label: '부채' },
    ],
  },
  {
    title: '설정',
    items: [{ to: '/categories', label: '카테고리' }],
  },
];

export function AppLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 shrink-0 border-r border-slate-200 bg-white">
        <div className="px-6 py-5 border-b border-slate-200">
          <div className="text-lg font-bold text-brand-700">Budget</div>
          <div className="text-xs text-slate-500 mt-1">개인 가계부</div>
        </div>
        <nav className="p-3 space-y-4">
          {navGroups.map((group) => (
            <div key={group.title}>
              <div className="px-3 pb-1 text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                {group.title}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-14 border-b border-slate-200 bg-white px-6 flex items-center justify-between">
          <div className="text-sm text-slate-500">
            안녕하세요, <span className="font-semibold text-slate-800">{user?.nickname ?? '사용자'}</span> 님
          </div>
          <button onClick={logout} className="btn-secondary text-xs px-3 py-1.5">
            로그아웃
          </button>
        </header>
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
