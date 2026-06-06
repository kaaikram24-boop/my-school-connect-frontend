import { useState } from 'react';
import { Outlet, useLocation, NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, School, GraduationCap, 
  FileText, Bus, LogOut, ChevronRight, Key, Upload
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
  { label: 'Utilisateurs', to: '/admin/users', icon: Users },
  { label: 'Classes', to: '/admin/classes', icon: School },
  { label: 'Étudiants', to: '/admin/students', icon: GraduationCap },
  { label: 'Importer Étudiants', to: '/admin/students/import', icon: Upload },
  { label: 'Posts', to: '/admin/posts', icon: FileText },
  { label: 'Transport', to: '/admin/transport', icon: Bus },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Déconnexion réussie');
  };

  const pageTitle = NAV.find(item => item.to === location.pathname)?.label || 'Administration';

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-rose-100 via-pink-100 to-purple-200">
      {/* Sidebar */}
      <aside className={`flex flex-col h-full bg-white/90 backdrop-blur-sm border-r border-rose-200/50 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-rose-200/50">
          <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <School className="w-4 h-4 text-white" />
          </div>
          {!collapsed && <p className="text-sm font-semibold bg-gradient-to-r from-rose-600 to-purple-600 bg-clip-text text-transparent">MySchool Admin</p>}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV.map(({ label, to, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-md scale-105'
                    : 'text-gray-700 hover:bg-gradient-to-r hover:from-rose-500/10 hover:to-purple-600/10 hover:text-rose-600 hover:scale-105'
                }`}
              >
                <Icon className={`w-4 h-4 transition-all duration-300 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-rose-500'}`} />
                {!collapsed && <span className="truncate">{label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-rose-200/50 p-3">
          <div className={`flex items-center gap-3 px-3 py-2 rounded-lg ${!collapsed ? 'mb-2' : 'justify-center'} hover:bg-gradient-to-r hover:from-rose-500/10 hover:to-purple-600/10 transition-all duration-300`}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-md">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{user?.name}</p>
                <p className="text-[10px] text-gray-500">Admin</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:text-white hover:bg-gradient-to-r hover:from-rose-500 hover:to-purple-600 transition-all duration-300 hover:scale-105"
          >
            <LogOut className="w-4 h-4 transition-all duration-300" />
            {!collapsed && 'Déconnexion'}
          </button>
        </div>

        {/* Toggle button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white border border-rose-300 rounded-full flex items-center justify-center hover:bg-gradient-to-r hover:from-rose-500 hover:to-purple-600 hover:text-white transition-all duration-300 shadow-md hover:shadow-lg hover:scale-110"
        >
          <ChevronRight className={`w-3 h-3 text-gray-600 transition-all duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 bg-white/80 backdrop-blur-sm border-b border-rose-200/50 flex items-center px-6">
          <h1 className="text-sm font-semibold bg-gradient-to-r from-rose-600 to-purple-600 bg-clip-text text-transparent">{pageTitle}</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}