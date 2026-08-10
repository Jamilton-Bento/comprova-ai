import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Building2, ShieldCheck, Activity, Settings, 
  HardDrive, BarChart3, LogOut, ChevronDown,
  ChevronLeft, X, FileSignature, Users // 👈 1. Ícone Users adicionado aqui!
} from 'lucide-react';

// Interface para receber o comando de fechar do MasterLayout
interface SidebarProps {
  onCloseMobile?: () => void;
}

export function SidebarSuperAdmin({ onCloseMobile }: SidebarProps) {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();

  const userSalvo = localStorage.getItem('@SaasAuth:user');
  const usuario = userSalvo ? JSON.parse(userSalvo) : null;

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('@SaasAuth:token');
    localStorage.removeItem('@SaasAuth:user');
    navigate('/login');
  };

  return (
    <aside className={`transition-all duration-300 ease-in-out bg-slate-900 text-slate-300 flex flex-col h-full shrink-0 border-r border-slate-800 w-64 ${isCollapsed ? 'lg:w-[72px]' : ''}`}>
      
      {/* LOGO E BOTÕES DE CONTROLE */}
      <div className={`h-16 flex items-center justify-between bg-slate-950 border-b border-slate-800 shrink-0 transition-all duration-300 px-4 ${isCollapsed ? 'lg:px-2.5' : ''}`}>
        <div className="flex items-center text-white overflow-hidden shrink-0">
          <ShieldCheck size={24} className="text-emerald-500 shrink-0 min-w-[24px]" />
          
          <div className={`flex items-center transition-all duration-300 ease-in-out whitespace-nowrap overflow-hidden max-w-[150px] opacity-100 ml-2 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
            <span className="text-lg font-bold tracking-wide">Comprova.AI</span>
          </div>
        </div>
        
        <div className="flex items-center">
          {/* BOTÃO DESKTOP (Setinha para encolher - Some no celular) */}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:block p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors outline-none shrink-0"
            title={isCollapsed ? "Expandir Menu" : "Encolher Menu"}
          >
            <ChevronLeft size={18} className={`transition-transform duration-300 ease-in-out ${isCollapsed ? 'rotate-180' : 'rotate-0'}`} />
          </button>

          {/* BOTÃO MOBILE (X para fechar - Some no computador) */}
          <button 
            onClick={onCloseMobile}
            className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors outline-none shrink-0"
            title="Fechar Menu"
          >
            <X size={22} />
          </button>
        </div>
      </div>

      {/* MENU DE NAVEGAÇÃO */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto overflow-x-hidden">
        
        <p className={`px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 transition-all duration-300 whitespace-nowrap overflow-hidden max-w-[150px] opacity-100 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0' : ''}`}>
          Gestão Global
        </p>

        <Link 
          to="/admin" 
          onClick={onCloseMobile}
          title={isCollapsed ? "Empresas (Matrizes)" : undefined}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-colors justify-start ${
            isActive('/admin') 
              ? 'bg-emerald-600/10 text-emerald-400 font-bold border border-emerald-500/20' 
              : 'hover:bg-slate-800 hover:text-white'
          } ${isCollapsed ? 'lg:justify-center' : ''}`}
        >
          <Building2 size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
            Empresas (Matrizes)
          </span>
        </Link>

        {/* 👇 2. BOTÃO DE USUÁRIOS GLOBAIS ADICIONADO AQUI 👇 */}
        <Link 
          to="/admin/usuarios" 
          onClick={onCloseMobile}
          title={isCollapsed ? "Usuários Globais" : undefined}
          className={`flex items-center px-3 py-2.5 mt-1 rounded-lg transition-colors justify-start ${
            isActive('/admin/usuarios') 
              ? 'bg-emerald-600/10 text-emerald-400 font-bold border border-emerald-500/20' 
              : 'hover:bg-slate-800 hover:text-white'
          } ${isCollapsed ? 'lg:justify-center' : ''}`}
        >
          <Users size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
            Usuários Globais
          </span>
        </Link>
        {/* 👆 FIM DO BOTÃO 👆 */}

        <a 
          href="#" 
          onClick={onCloseMobile}
          title={isCollapsed ? "Métricas & Uso" : undefined}
          className={`flex items-center px-3 py-2.5 mt-1 hover:bg-slate-800 hover:text-white rounded-lg transition-colors outline-none justify-start ${isCollapsed ? 'lg:justify-center' : ''}`}
        >
          <BarChart3 size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
            Métricas & Uso
          </span>
        </a>

        <a 
          href="#" 
          onClick={onCloseMobile}
          title={isCollapsed ? "Cotas de Disco" : undefined}
          className={`flex items-center px-3 py-2.5 mt-1 hover:bg-slate-800 hover:text-white rounded-lg transition-colors outline-none justify-start ${isCollapsed ? 'lg:justify-center' : ''}`}
        >
          <HardDrive size={20} className="shrink-0 min-w-[20px]" />
          <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
            Cotas de Disco
          </span>
        </a>

        <div className="pt-8">
          <p className={`px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 transition-all duration-300 whitespace-nowrap overflow-hidden max-w-[150px] opacity-100 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0' : ''}`}>
            Sistema & Suporte
          </p>

          <a 
            href="#" 
            onClick={onCloseMobile}
            title={isCollapsed ? "Logs de Auditoria" : undefined}
            className={`flex items-center px-3 py-2.5 hover:bg-slate-800 hover:text-white rounded-lg transition-colors outline-none justify-start ${isCollapsed ? 'lg:justify-center' : ''}`}
          >
            <Activity size={20} className="shrink-0 min-w-[20px]" />
            <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
              Logs de Auditoria
            </span>
          </a>

          <Link 
            to="/admin/auditoria-termos" 
            onClick={onCloseMobile}
            title={isCollapsed ? "Auditoria de Contratos" : undefined}
            className={`flex items-center px-3 py-2.5 mt-1 rounded-lg transition-colors outline-none justify-start ${
              isActive('/admin/auditoria-termos') 
                ? 'bg-emerald-600/10 text-emerald-400 font-bold border border-emerald-500/20' 
                : 'hover:bg-slate-800 hover:text-white'
            } ${isCollapsed ? 'lg:justify-center' : ''}`}
          >
            <FileSignature size={20} className="shrink-0 min-w-[20px]" />
            <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
              Auditoria de Contratos
            </span>
          </Link>

          {/* CONFIGURAÇÕES */}
          <button 
            onClick={() => {
              if (window.innerWidth >= 1024 && isCollapsed) {
                setIsCollapsed(false);
                setIsConfigOpen(true);
              } else {
                setIsConfigOpen(!isConfigOpen);
              }
            }}
            title={isCollapsed ? "Configurações" : undefined}
            className={`w-full flex items-center px-3 py-2.5 mt-1 rounded-lg transition-colors hover:bg-slate-800 hover:text-white outline-none justify-between ${
              isConfigOpen ? 'bg-slate-800/50 text-white' : 'text-slate-300'
            } ${isCollapsed ? 'lg:justify-center' : ''}`}
          >
            <div className="flex items-center">
              <Settings size={20} className="shrink-0 min-w-[20px]" />
              <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[150px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
                Configurações
              </span>
            </div>
            <ChevronDown size={16} className={`transition-transform duration-300 shrink-0 block opacity-100 w-auto ${isCollapsed ? 'lg:w-0 lg:opacity-0 lg:hidden' : ''} ${isConfigOpen ? 'rotate-180' : ''}`} />
          </button>

          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isConfigOpen ? (isCollapsed ? 'lg:max-h-0 lg:opacity-0' : 'max-h-40 opacity-100 mt-1') : 'max-h-0 opacity-0 mt-0'}`}>
            <Link 
              to="/configuracoes/seguranca" 
              onClick={onCloseMobile}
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

      {/* RODAPÉ COM PERFIL E LOGOUT */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/50 shrink-0">
        <div className={`flex items-center transition-all duration-300 justify-start mb-3 px-2 ${isCollapsed ? 'lg:justify-center lg:mb-0 lg:px-0' : ''}`}>
          <div 
            title={usuario?.name || 'Suporte Master'}
            className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/30 shrink-0"
          >
            {usuario?.name ? usuario.name.substring(0, 2).toUpperCase() : 'SU'}
          </div>
          
          <div className={`overflow-hidden transition-all duration-300 whitespace-nowrap max-w-[160px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
            <p className="text-sm font-medium text-white truncate">{usuario?.name || 'Suporte Master'}</p>
            <p className="text-[11px] text-slate-400 truncate">{usuario?.email || 'admin@comprova.ai'}</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          title={isCollapsed ? "Sair do Sistema" : undefined}
          className={`w-full flex items-center py-2 text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors outline-none justify-start px-3 ${isCollapsed ? 'lg:justify-center lg:mt-3 lg:px-0' : ''}`}
        >
          <LogOut size={16} className="shrink-0 min-w-[16px]" /> 
          <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[150px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
            Sair do Sistema
          </span>
        </button>
      </div>

    </aside>
  );
}