import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Receipt, Settings, 
  Building2, Activity, Users, HardDrive,
  LogOut, ChevronDown, ChevronLeft, ShieldCheck
} from 'lucide-react';

export function SidebarGestor() {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();

  const userSalvo = localStorage.getItem('@SaasAuth:user');
  const usuario = userSalvo ? JSON.parse(userSalvo) : null;

  // 👇 VARIÁVEIS DO MODO SUPORTE ADICIONADAS AQUI 👇
  const isImpersonating = localStorage.getItem('@SaasAuth:isImpersonating') === 'true';
  const superAdmin = localStorage.getItem('@SaasAuth:originalUser') 
    ? JSON.parse(localStorage.getItem('@SaasAuth:originalUser') as string) 
    : null;

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('@SaasAuth:token');
    localStorage.removeItem('@SaasAuth:user');
    navigate('/login');
  };

  return (
    <aside className={`transition-all duration-300 ease-in-out bg-slate-900 text-slate-300 flex flex-col h-full shrink-0 border-r border-slate-800 ${isCollapsed ? 'w-[72px]' : 'w-64'}`}>
      
      {/* LOGO E BOTÃO DE ENCOLHER (ANIMAÇÃO SUAVE) */}
      <div className={`h-16 flex items-center justify-between bg-slate-950 border-b border-slate-800 shrink-0 transition-all duration-300 px-4`}>
        <div className="flex items-center text-white overflow-hidden shrink-0">
          <Activity size={24} className="text-emerald-500 shrink-0 min-w-[24px]" />
          
          <div className={`flex items-center transition-all duration-300 ease-in-out whitespace-nowrap overflow-hidden ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[150px] opacity-100 ml-2'}`}>
            <span className="text-lg font-bold tracking-wide">Comprova.AI</span>
          </div>
        </div>
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors outline-none shrink-0"
          title={isCollapsed ? "Expandir Menu" : "Encolher Menu"}
        >
          {/* Ícone gira suavemente em vez de trocar bruscamente */}
          <ChevronLeft size={18} className={`transition-transform duration-300 ease-in-out ${isCollapsed ? 'rotate-180' : 'rotate-0'}`} />
        </button>
      </div>

      {/* MENU DE NAVEGAÇÃO */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto overflow-x-hidden">
        
        <p className={`px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 transition-all duration-300 whitespace-nowrap overflow-hidden ${isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[150px] opacity-100'}`}>
          Visão Global
        </p>
        
        <Link 
          to="/matriz" 
          title={isCollapsed ? "Dashboard Matriz" : undefined}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-colors ${
            isActive('/matriz') 
              ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' 
              : 'hover:bg-slate-800 hover:text-white'
          } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
        >
          <LayoutDashboard size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
            Dashboard Matriz
          </span>
        </Link>
        
        <Link 
          to="/filiais" 
          title={isCollapsed ? "Gerenciar Lojas" : undefined}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-colors ${
            isActive('/filiais') 
              ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' 
              : 'hover:bg-slate-800 hover:text-white'
          } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
        >
          <Building2 size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
            Gerenciar Lojas
          </span>
        </Link>

        <Link 
          to="/equipe" 
          title={isCollapsed ? "Minha Equipe" : undefined}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-colors ${
            isActive('/equipe') 
              ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' 
              : 'hover:bg-slate-800 hover:text-white'
          } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
        >
          <Users size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
            Minha Equipe
          </span>
        </Link>

        <Link 
          to="/auditoria" 
          title={isCollapsed ? "Auditoria Geral" : undefined}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-colors ${
            isActive('/auditoria') 
              ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' 
              : 'hover:bg-slate-800 hover:text-white'
          } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
        >
          <Receipt size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
            Auditoria Geral
          </span>
        </Link>

        <div className="pt-8">
          <p className={`px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 transition-all duration-300 whitespace-nowrap overflow-hidden ${isCollapsed ? 'max-w-0 opacity-0' : 'max-w-[150px] opacity-100'}`}>
            Sistema
          </p>

          <a 
            href="#" 
            title={isCollapsed ? "Meu Plano" : undefined}
            className={`flex items-center px-3 py-2.5 hover:bg-slate-800 hover:text-white rounded-lg transition-colors outline-none ${isCollapsed ? 'justify-center' : 'justify-start'}`}
          >
            <HardDrive size={20} className="shrink-0 min-w-[20px]" />
            <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[200px] opacity-100 ml-3'}`}>
              Meu Plano
            </span>
          </a>
          
          <button 
            onClick={() => {
              if (isCollapsed) {
                setIsCollapsed(false);
                setIsConfigOpen(true);
              } else {
                setIsConfigOpen(!isConfigOpen);
              }
            }}
            title={isCollapsed ? "Configurações" : undefined}
            className={`w-full flex items-center px-3 py-2.5 mt-1 rounded-lg transition-colors hover:bg-slate-800 hover:text-white outline-none ${
              isConfigOpen ? 'bg-slate-800/50 text-white' : 'text-slate-300'
            } ${isCollapsed ? 'justify-center' : 'justify-between'}`}
          >
            <div className="flex items-center">
              <Settings size={20} className="shrink-0 min-w-[20px]" />
              <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[150px] opacity-100 ml-3'}`}>
                Configurações
              </span>
            </div>
            <ChevronDown size={16} className={`transition-transform duration-300 shrink-0 block opacity-100 w-auto ${isCollapsed ? 'w-0 opacity-0 hidden' : ''} ${isConfigOpen ? 'rotate-180' : ''}`} />
          </button>

          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isConfigOpen && !isCollapsed ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0 mt-0'}`}>
            <Link 
              to="/configuracoes/seguranca" 
              className={`flex items-center pl-11 pr-3 py-2 rounded-lg transition-colors outline-none ${
                isActive('/configuracoes/seguranca') 
                  ? 'bg-emerald-600/10 text-emerald-400 font-medium' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ShieldCheck size={18} className="shrink-0 min-w-[18px]" />
              <span className="text-sm truncate ml-3">Segurança (Senha)</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* 👇 RODAPÉ COM PERFIL E LOGOUT ATUALIZADO AQUI 👇 */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/50 shrink-0">
        <div className={`flex items-center transition-all duration-300 ${isCollapsed ? 'justify-center mb-0' : 'justify-start mb-3 px-2'}`}>
          <div 
            title={isImpersonating ? 'Suporte Master' : (usuario?.name || 'Gestor Matriz')}
            className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs border shrink-0 ${
              isImpersonating 
                ? 'bg-orange-600 border-orange-500/30' // Laranja se estiver suportando
                : 'bg-emerald-600 border-emerald-500/30' // Verde normal
            }`}
          >
            {isImpersonating 
              ? (superAdmin?.name ? superAdmin.name.substring(0, 2).toUpperCase() : 'SU')
              : (usuario?.name ? usuario.name.substring(0, 2).toUpperCase() : 'G')}
          </div>
          
          <div className={`overflow-hidden transition-all duration-300 whitespace-nowrap ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[160px] opacity-100 ml-3'}`}>
            <p className="text-sm font-medium text-white truncate">
              {isImpersonating ? (superAdmin?.name || 'Super Admin') : (usuario?.name || 'Gestor Matriz')}
            </p>
            <p className={`text-[11px] truncate font-semibold ${isImpersonating ? 'text-orange-400' : 'text-slate-500'}`}>
              {isImpersonating ? 'Modo Suporte' : 'Matriz Ativa'}
            </p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          title={isCollapsed ? "Sair do Sistema" : undefined}
          className={`w-full flex items-center py-2 text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors outline-none ${isCollapsed ? 'justify-center mt-3' : 'justify-start px-3'}`}
        >
          <LogOut size={16} className="shrink-0 min-w-[16px]" /> 
          <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'max-w-0 opacity-0 ml-0' : 'max-w-[150px] opacity-100 ml-3'}`}>
            Sair do Sistema
          </span>
        </button>
      </div>
    </aside>
  );
}