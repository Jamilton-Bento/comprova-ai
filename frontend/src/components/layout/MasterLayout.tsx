import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu, ShieldCheck } from 'lucide-react';
import { SidebarSuperAdmin } from './SidebarSuperAdmin';

export function MasterLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const getNomeTelaAtual = () => {
    const path = location.pathname;
    
    // 👇 1. A regra da Auditoria deve vir ANTES do '/admin' geral
    if (path.includes('/auditoria-termos')) return 'Auditoria de Contratos'; 
    
    if (path.includes('/admin') || path.includes('/empresas')) return 'Empresas (Matrizes)';
    if (path.includes('/metricas')) return 'Métricas & Uso';
    if (path.includes('/cotas')) return 'Cotas de Disco';
    if (path.includes('/logs')) return 'Logs de Auditoria';
    if (path.includes('/configuracoes/seguranca')) return 'Segurança (Senha)';
    if (path.includes('/configuracoes')) return 'Configurações Globais';
    return 'Painel de Controle Master';
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900 flex-col">
      
      <div className="flex flex-1 min-h-0 overflow-hidden">
        
        {/* Overlay escuro para mobile */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)} 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
          />
        )}

        {/* Sidebar com suporte a fechamento mobile */}
        <div className={`fixed inset-y-0 left-0 z-40 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <SidebarSuperAdmin onCloseMobile={() => setIsSidebarOpen(false)} />
        </div>

        {/* Conteúdo Principal */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          
          <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20 shrink-0 sticky top-0 relative">
            
            <div className="flex items-center gap-3 z-10 w-full">
              <button 
                onClick={() => setIsSidebarOpen(true)} 
                className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 active:bg-slate-200 rounded-xl transition-colors"
                title="Abrir Menu"
              >
                <Menu size={24} />
              </button>
              
              <div className="hidden lg:flex items-center gap-2 text-sm">
                <span className="text-slate-500 font-medium">Gestão Global</span>
                <span className="text-slate-300">/</span>
                <span className="text-slate-900 font-bold">
                  {getNomeTelaAtual()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 lg:hidden absolute left-1/2 -translate-x-1/2">
              <ShieldCheck size={22} className="text-emerald-500" />
              <span className="text-lg font-black tracking-tight text-slate-900">
                Comprova.AI
              </span>
            </div>

            <div className="flex items-center justify-end w-10 z-10 lg:hidden"></div>
          </header>

          <main className="flex-1 overflow-y-auto overflow-x-hidden relative bg-slate-50">
            <Outlet />
          </main>

        </div>
      </div>
    </div>
  );
}