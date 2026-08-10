import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export function ImpersonationBanner() {
  const navigate = useNavigate();

  const isImpersonating = localStorage.getItem('@SaasAuth:isImpersonating') === 'true';
  const nomeMatriz = localStorage.getItem('@SaasAuth:impersonatedMatriz') || 'Cliente';

  if (!isImpersonating) return null;

  const handleSairModoSuporte = () => {
    // Restaura o backup do Super Admin
    const superAdminToken = localStorage.getItem('@SaasAuth:superAdminToken');
    const superAdminUser = localStorage.getItem('@SaasAuth:superAdminUser');

    if (superAdminToken && superAdminUser) {
      localStorage.setItem('@SaasAuth:token', superAdminToken);
      localStorage.setItem('@SaasAuth:user', superAdminUser);

      // Limpa os dados temporários de impersonação
      localStorage.removeItem('@SaasAuth:superAdminToken');
      localStorage.removeItem('@SaasAuth:superAdminUser');
      localStorage.removeItem('@SaasAuth:isImpersonating');
      localStorage.removeItem('@SaasAuth:impersonatedMatriz');

      // Redireciona de volta para o Painel Master
      navigate('/admin');
      window.location.reload(); // Recarrega para aplicar os dados do token master
    } else {
      localStorage.clear();
      navigate('/login');
    }
  };

  return (
    <div className="bg-amber-500 text-slate-950 px-6 py-2.5 flex items-center justify-between font-medium text-xs sm:text-sm shadow-md shrink-0 border-b border-amber-600">
      <div className="flex items-center gap-2.5">
        <ShieldAlert size={20} className="shrink-0 font-bold" />
        <span>
          <strong>MODO SUPORTE ATIVO:</strong> Você está navegando como o cliente <strong>{nomeMatriz}</strong>.
        </span>
      </div>

      <button
        onClick={handleSairModoSuporte}
        className="inline-flex items-center gap-1.5 bg-slate-950 text-white hover:bg-slate-900 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
      >
        <ArrowLeft size={14} /> Voltar ao Painel Master
      </button>
    </div>
  );
}