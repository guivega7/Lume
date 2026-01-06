import React, { useContext } from 'react';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  LineChart, 
  Wallet, 
  Landmark, 
  Repeat, 
  Tags, 
  FileBarChart,
  Settings,
  HelpCircle,
  Crown,
  Bell,
  User,
  Sparkles,
  Target
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  to: string;
}

const NavItem = ({ icon: Icon, label, to }: NavItemProps) => {
  const location = useLocation();
  const active = location.pathname === to;

  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors relative group",
        active 
          ? "bg-blue-50 text-blue-600" 
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      )}
    >
      {active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-600 rounded-r-full -ml-4" />
      )}
      <Icon size={20} className={cn(active ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700")} />
      <span>{label}</span>
    </Link>
  );
};

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
}

export const AppShell = ({ children, title = "Dashboard" }: AppShellProps) => {
  const { user } = useContext(AuthContext);

  const getInitials = (name: string | undefined) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full flex flex-col z-10">
        {/* Logo Area */}
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Sparkles className="text-white" size={20} fill="currentColor" />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">Lume</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-1">
          <div className="mb-2 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Principal
          </div>
          <NavItem icon={LayoutDashboard} label="Dashboard" to="/" />
          <NavItem icon={ArrowRightLeft} label="Transações" to="/transactions" />
          <NavItem icon={LineChart} label="Fluxo de Caixa" to="/cashflow" />
          <NavItem icon={Wallet} label="Contas" to="/accounts" />
          <NavItem icon={Landmark} label="Patrimônio" to="/assets" />
          
          <div className="mt-6 mb-2 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Gestão
          </div>
          <NavItem icon={Target} label="Metas de Gastos" to="/budgets" />
          <NavItem icon={Repeat} label="Recorrentes" to="/recurring" />
          <NavItem icon={Tags} label="Categorias" to="/categories" />
          <NavItem icon={FileBarChart} label="Relatórios" to="/reports" />
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-100 space-y-1">
          <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-1">
              <Crown size={16} className="text-blue-600" />
              <span className="text-xs font-bold text-blue-700">Plano PRO</span>
            </div>
            <p className="text-xs text-blue-600/80 mb-2">Acesse recursos avançados</p>
            <button className="w-full text-xs bg-blue-600 text-white py-1.5 rounded font-medium hover:bg-blue-700 transition-colors">
              Fazer Upgrade
            </button>
          </div>
          
          <NavItem icon={HelpCircle} label="Suporte" to="/support" />
          <NavItem icon={Settings} label="Configurações" to="/settings" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-10 px-8 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="h-8 w-px bg-gray-200 mx-1"></div>
            
            <button className="flex items-center gap-3 hover:bg-gray-50 p-1.5 pr-3 rounded-full transition-colors border border-transparent hover:border-gray-200">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                {user?.profileImage ? (
                  <img src={user.profileImage} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={18} className="text-gray-500" />
                )}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-sm font-medium text-gray-700 leading-none">{user?.name || 'Usuário'}</p>
                <p className="text-xs text-gray-500 mt-0.5">Admin</p>
              </div>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};
