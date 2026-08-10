import { useState } from 'react';
import { ShieldCheck, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';

export function Seguranca() {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);

  const handleTrocarSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso(false);

    if (novaSenha !== confirmarSenha) {
      setErro('A nova senha e a confirmação não batem.');
      return;
    }

    if (novaSenha.length < 6) {
      setErro('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    try {
      setLoading(true);
      // 👇 A rota genérica que você pode criar no backend depois
      await api.put('/usuarios/senha', {
        senhaAtual,
        novaSenha
      });
      
      setSucesso(true);
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarSenha('');
    } catch (err: any) {
      setErro(err.response?.data?.error || 'Erro ao alterar a credencial. Verifique sua senha atual.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldCheck size={28} className="text-emerald-500" />
          Segurança da Conta
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Gerencie suas credenciais de acesso e mantenha sua conta protegida.
        </p>
      </div>

      {/* CARTÃO DO FORMULÁRIO */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <KeyRound size={18} className="text-slate-400" />
            Alterar Senha de Acesso
          </h3>
        </div>

        <form onSubmit={handleTrocarSenha} className="p-6 space-y-5">
          
          {/* FEEDBACKS (ERRO / SUCESSO) */}
          {erro && (
            <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm flex items-center gap-2 animate-in fade-in">
              <AlertCircle size={18} className="shrink-0" /> {erro}
            </div>
          )}
          
          {sucesso && (
            <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-sm flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 size={18} className="shrink-0" /> Senha atualizada com sucesso!
            </div>
          )}

          {/* CAMPOS */}
          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Senha Atual
              </label>
              <input 
                type="password" 
                required
                value={senhaAtual}
                onChange={(e) => setSenhaAtual(e.target.value)}
                placeholder="Insira sua senha atual" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nova Senha
              </label>
              <input 
                type="password" 
                required
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Mínimo de 6 caracteres" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Confirmar Nova Senha
              </label>
              <input 
                type="password" 
                required
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="Repita a nova senha" 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* AÇÕES */}
          <div className="pt-4 flex items-center gap-3 border-t border-slate-100">
            <button 
              type="submit" 
              disabled={loading}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-70"
            >
              {loading ? 'Atualizando...' : 'Atualizar Senha'}
            </button>
            
            <button 
              type="button"
              onClick={() => {
                setSenhaAtual(''); setNovaSenha(''); setConfirmarSenha(''); setErro(''); setSucesso(false);
              }}
              className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 text-sm font-semibold rounded-xl transition-colors"
            >
              Limpar
            </button>
          </div>
          
        </form>
      </div>

    </div>
  );
}