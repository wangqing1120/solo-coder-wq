import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Calendar, CheckSquare, Users, LogOut, Briefcase } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const navItems = [
  { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard, roles: ['employee', 'manager', 'hr'] },
  { path: '/leave/apply', label: '请假申请', icon: FileText, roles: ['employee', 'manager', 'hr'] },
  { path: '/leave/records', label: '请假记录', icon: FileText, roles: ['employee', 'manager', 'hr'] },
  { path: '/approval', label: '审批管理', icon: CheckSquare, roles: ['manager', 'hr'] },
  { path: '/calendar', label: '日历视图', icon: Calendar, roles: ['employee', 'manager', 'hr'] },
  { path: '/users', label: '用户管理', icon: Users, roles: ['hr'] },
];

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredNav = navItems.filter((item) => user && item.roles.includes(user.role));

  const roleLabel: Record<string, string> = {
    employee: '员工',
    manager: '经理',
    hr: 'HR',
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-primary-900 text-white flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-primary-800">
          <div className="flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-primary-300" />
            <span className="text-lg font-bold tracking-wide">请假系统</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {filteredNav.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-700 text-white shadow-md'
                    : 'text-primary-200 hover:bg-primary-800 hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-primary-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0) || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-primary-300">{roleLabel[user?.role || '']}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-primary-300 hover:text-white transition-colors w-full px-2 py-1"
          >
            <LogOut className="w-4 h-4" />
            退出登录
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
