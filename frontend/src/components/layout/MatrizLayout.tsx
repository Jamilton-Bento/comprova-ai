import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu, Activity } from 'lucide-react';
import { SidebarGestor } from './SidebarGestor';
import { ImpersonationBanner } from './ImpersonationBanner';

export function MatrizLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Função para descobrir o nome da tela atual baseado na URL
  const getNomeTelaAtual = () => {
    const path = location.pathname;
    if (path.includes('/matriz')) return 'Dashboard Matriz';
    if (path.includes('/filiais')) return 'Gerenciar Lojas';
    if (path.includes('/equipe')) return 'Minha Equipe';
    if (path.includes('/auditoria')) return 'Auditoria Geral';
    if (path.includes('/configuracoes/seguranca')) return 'Segurança (Senha)';
    return 'Painel de Controle';
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900 flex-col">
      
      {/* 1. BANNER FIXO NO TOPO (Aparece se estiver impersonando) */}
      <ImpersonationBanner />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        
        {/* Overlay escuro para mobile quando a sidebar estiver aberta */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)} 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
          />
        )}

        {/* 2. SIDEBAR DO GESTOR */}
        <div className={`fixed inset-y-0 left-0 z-40 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <SidebarGestor />
        </div>

        {/* 3. ÁREA DE CONTEÚDO */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          
          {/* ==========================================
              HEADER SUPERIOR (PREMIUM, ESTILO APP NATIVO)
              ========================================== */}
          <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20 shrink-0 sticky top-0 relative">
            
            <div className="flex items-center gap-3 z-10 w-full">
              {/* Botão Mobile */}
              <button 
                onClick={() => setIsSidebarOpen(true)} 
                className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 active:bg-slate-200 rounded-xl transition-colors"
                title="Abrir Menu"
              >
                <Menu size={24} />
              </button>
              
              {/* Breadcrumb dinâmico (APENAS NO DESKTOP) */}
              <div className="hidden lg:flex items-center gap-2 text-sm">
                <span className="text-slate-500 font-medium">Gestão</span>
                <span className="text-slate-300">/</span>
                <span className="text-slate-900 font-bold">
                  {getNomeTelaAtual()}
                </span>
              </div>
            </div>

            {/* CENTRO: LOGO ESTILO APP NATIVO (APENAS NO CELULAR) */}
            <div className="flex items-center gap-1.5 lg:hidden absolute left-1/2 -translate-x-1/2">
              <Activity size={22} className="text-emerald-500" />
              <span className="text-lg font-black tracking-tight text-slate-900">
                Comprova.AI
              </span>
            </div>

            {/* LADO DIREITO (Espaço vazio para balancear a logo no mobile) */}
            <div className="flex items-center justify-end w-10 z-10 lg:hidden"></div>
          </header>

          {/* ==========================================
              OUTLET (ÁREA DAS PÁGINAS)
              ========================================== */}
          {/* Padding removido da tag main para permitir layouts edge-to-edge nas páginas filhas */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden relative bg-slate-50">
            <Outlet />
          </main>

        </div>
      </div>
    </div>
  );
}