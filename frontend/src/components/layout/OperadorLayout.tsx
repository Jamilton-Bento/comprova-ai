import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  UploadCloud, LayoutDashboard, Receipt, Building2, Settings, 
  Menu, LogOut, ShieldCheck, ChevronDown, ChevronLeft, X
} from 'lucide-react';

export function OperadorLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  const userSalvo = localStorage.getItem('@SaasAuth:user');
  const usuario = userSalvo ? JSON.parse(userSalvo) : null;

  const handleLogout = () => {
    localStorage.removeItem('@SaasAuth:token');
    localStorage.removeItem('@SaasAuth:user');
    navigate('/login');
  };

  const isLinkActive = (path: string) => location.pathname === path;
  
  // Função para fechar o menu mobile ao clicar em um link
  const fecharMenu = () => setIsSidebarOpen(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      
      {/* ==========================================
          SIDEBAR (BLINDADA PARA DESKTOP E MOBILE)
          Nota: O "encolhimento" (w-[72px]) agora só se aplica no Desktop (lg:w-[72px])
          ========================================== */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 bg-slate-900 text-slate-300 transition-all duration-300 ease-in-out lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} w-64 ${isCollapsed ? 'lg:w-[72px]' : ''} flex flex-col h-full shrink-0`}
      >
        
        {/* LOGO E BOTÕES DO TOPO */}
        <div className={`h-16 flex items-center justify-between bg-slate-950 border-b border-slate-800 shrink-0 px-4 transition-all duration-300 ${isCollapsed ? 'lg:px-2.5' : ''}`}>
          <div className="flex items-center text-white overflow-hidden shrink-0">
            <UploadCloud size={24} className="text-blue-500 shrink-0 min-w-[24px]" />
            
            <div className={`flex items-center transition-all duration-300 ease-in-out whitespace-nowrap overflow-hidden max-w-[150px] opacity-100 ml-2 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
              <span className="text-lg font-bold tracking-wide">Comprova.AI</span>
              <span className="ml-1.5 text-[10px] font-bold bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0">
                OP
              </span>
            </div>
          </div>
          
          <div className="flex items-center">
            {/* BOTÃO DESKTOP (Encolhe a barra) */}
            <button 
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:block p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors outline-none shrink-0"
              title={isCollapsed ? "Expandir Menu" : "Encolher Menu"}
            >
              <ChevronLeft size={18} className={`transition-transform duration-300 ease-in-out ${isCollapsed ? 'rotate-180' : 'rotate-0'}`} />
            </button>

            {/* BOTÃO MOBILE (Fecha o menu igual clicando fora) */}
            <button 
              onClick={fecharMenu}
              className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors outline-none shrink-0"
              title="Fechar Menu"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* MENU DE NAVEGAÇÃO */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto overflow-x-hidden">
          
          <p className={`px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 transition-all duration-300 whitespace-nowrap overflow-hidden max-w-[100px] opacity-100 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0' : ''}`}>
            Módulos
          </p>
          
          <Link 
            to="/dashboard" 
            onClick={fecharMenu}
            title={isCollapsed ? "Novo Lançamento" : undefined}
            className={`flex items-center px-3 py-2.5 rounded-lg transition-colors justify-start ${isCollapsed ? 'lg:justify-center' : ''} ${
              isLinkActive('/dashboard') ? 'bg-blue-600/10 text-blue-400 font-medium' : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard size={20} className="shrink-0 min-w-[20px]" />
            <span className={`text-sm whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
              Novo Lançamento
            </span>
          </Link>
          
          <Link 
            to="/comprovantes" 
            onClick={fecharMenu}
            title={isCollapsed ? "Meus Comprovantes" : undefined}
            className={`flex items-center px-3 py-2.5 rounded-lg transition-colors justify-start ${isCollapsed ? 'lg:justify-center' : ''} ${
              isLinkActive('/comprovantes') ? 'bg-blue-600/10 text-blue-400 font-medium' : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Receipt size={20} className="shrink-0 min-w-[20px]" />
            <span className={`text-sm whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
              Meus Comprovantes
            </span>
          </Link>
          
          <a 
            href="#" 
            onClick={fecharMenu}
            title={isCollapsed ? "Dados da Filial" : undefined}
            className={`flex items-center px-3 py-2.5 hover:bg-slate-800 hover:text-white rounded-lg transition-colors outline-none justify-start ${isCollapsed ? 'lg:justify-center' : ''}`}
          >
            <Building2 size={20} className="shrink-0 min-w-[20px]" />
            <span className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 max-w-[200px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
              Dados da Filial
            </span>
          </a>

          {/* SESSÃO DE CONFIGURAÇÕES COM MENU SUSPENSO */}
          <div className="pt-8">
            <p className={`px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 transition-all duration-300 whitespace-nowrap overflow-hidden max-w-[100px] opacity-100 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0' : ''}`}>
              Sistema
            </p>
            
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
              className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-colors hover:bg-slate-800 hover:text-white outline-none justify-between ${isCollapsed ? 'lg:justify-center' : ''} ${
                isConfigOpen ? 'bg-slate-800/50 text-white' : 'text-slate-300'
              }`}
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
                onClick={fecharMenu} 
                className={`flex items-center pl-11 pr-3 py-2 rounded-lg transition-colors outline-none ${
                  isLinkActive('/configuracoes/seguranca') ? 'bg-blue-600/10 text-blue-400 font-medium' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <ShieldCheck size={18} className="shrink-0 min-w-[18px]" />
                <span className="text-sm truncate ml-3">Segurança (Senha)</span>
              </Link>
            </div>
          </div>
        </nav>
        
        {/* RODAPÉ COM PERFIL */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/50 shrink-0">
          <div className={`flex items-center transition-all duration-300 mb-3 px-2 justify-start ${isCollapsed ? 'lg:justify-center lg:mb-0 lg:px-0' : ''}`}>
            <div 
              title={usuario?.name || 'Operador'}
              className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm border border-blue-400/30 shrink-0"
            >
              {usuario?.name ? usuario.name.substring(0, 2).toUpperCase() : 'OP'}
            </div>
            
            <div className={`overflow-hidden transition-all duration-300 whitespace-nowrap max-w-[150px] opacity-100 ml-3 ${isCollapsed ? 'lg:max-w-0 lg:opacity-0 lg:ml-0' : ''}`}>
              <p className="text-sm font-medium text-white truncate">{usuario?.name || 'Operador'}</p>
              <p className="text-[11px] text-slate-400 truncate">Filial Ativa</p>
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

      {/* ==========================================
          OVERLAY MOBILE (Fecha o menu ao clicar fora)
          ========================================== */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden backdrop-blur-sm" onClick={fecharMenu} />
      )}

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20 shrink-0 sticky top-0 relative">
          <div className="flex items-center gap-3 z-10">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 active:bg-slate-200 rounded-xl transition-colors">
              <Menu size={24} />
            </button>
            <div className="hidden lg:flex items-center gap-2 text-sm">
              <span className="text-slate-500 font-medium">Operação</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-900 font-bold">
                {isLinkActive('/dashboard') ? 'Captura de Documentos' : isLinkActive('/comprovantes') ? 'Meus Comprovantes' : 'Painel'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 lg:hidden absolute left-1/2 -translate-x-1/2">
            <UploadCloud size={22} className="text-blue-600" />
            <span className="text-lg font-black tracking-tight text-slate-900">Comprova.AI</span>
          </div>
          <div className="flex items-center justify-end w-10 z-10 lg:hidden"></div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden relative bg-slate-50">
          <Outlet />
        </main>
      </div>

    </div>
  );
}