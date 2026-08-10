import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Activity, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setLoading(true);

    try {
      // Faz a requisição na API
      const response = await api.post('/auth/login', { email, password: senha });
      
      // Captura o token (aceita 'token' ou 'accessToken')
      const token = response.data.token || response.data.accessToken;
      const user = response.data.user;

      if (!token) {
        throw new Error('Token de autenticação não retornado pelo servidor.');
      }

      // Salva no localStorage com a chave correta
      localStorage.setItem('@SaasAuth:token', token);
      localStorage.setItem('@SaasAuth:user', JSON.stringify(user));
      
      // Injeta o token nas requisições do Axios
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Roteamento baseado no perfil e estrutura do usuário
      if (user.role === 'SUPER_ADMIN') {
        navigate('/admin');
      } else if (!user.filialId) {
        navigate('/matriz');
      } else {
        navigate('/dashboard');
      }

    } catch (err: any) {
      setErro(err.response?.data?.error || err.message || 'E-mail ou senha incorretos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 sm:p-10">
          
          <div className="flex items-center gap-2 text-slate-900 justify-center mb-8">
            <Activity size={32} className="text-emerald-500" />
            <span className="text-2xl font-bold tracking-wide">Comprova.AI</span>
          </div>

          <h2 className="text-xl font-bold text-slate-800 text-center mb-2">Acesse sua conta</h2>
          <p className="text-sm text-slate-500 text-center mb-8">Digite suas credenciais corporativas para continuar.</p>

          {erro && (
            <div className="mb-6 p-4 bg-red-50 rounded-xl flex items-start gap-3 text-red-600 border border-red-100">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{erro}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">E-mail Corporativo</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail size={18} className="text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                  placeholder="voce@empresa.com.br"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Senha</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={18} className="text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                  placeholder="••••••••"
                />
              </div>
              <div className="flex justify-end mt-2">
                <a href="#" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">Esqueceu a senha?</a>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 focus:ring-4 focus:ring-slate-900/10 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? 'Autenticando...' : 'Entrar no Sistema'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}