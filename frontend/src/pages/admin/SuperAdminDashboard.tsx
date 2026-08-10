import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { 
  Plus, HardDrive, Search, X, AlertCircle, 
  CheckCircle2, PauseCircle, ExternalLink,
  ChevronLeft, ChevronRight 
} from 'lucide-react';

export function SuperAdminDashboard() {
  const navigate = useNavigate();

  const [matrizes, setMatrizes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  
  // ESTADOS DA PAGINAÇÃO
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 5;
  
  // Modais
  const [isModalNovaMatrizOpen, setIsModalNovaMatrizOpen] = useState(false);
  const [isModalPlanoOpen, setIsModalPlanoOpen] = useState(false);
  
  // Formulário Nova Matriz
  const [nomeFantasia, setNomeFantasia] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [nameAdmin, setNameAdmin] = useState('');
  const [emailAdmin, setEmailAdmin] = useState('');
  const [passwordAdmin, setPasswordAdmin] = useState('');
  const [limiteMB, setLimiteMB] = useState(1024);
  
  // Formulário Alteração de Plano
  const [matrizSelecionada, setMatrizSelecionada] = useState<any>(null);
  const [novoLimiteMB, setNovoLimiteMB] = useState(1024);

  const [erro, setErro] = useState('');
  const [processando, setProcessando] = useState(false);

  const carregarMatrizes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/super-admin/matrizes');
      setMatrizes(res.data);
    } catch (err) {
      console.error('Erro ao buscar matrizes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarMatrizes();
  }, []);

  // RESETAR PÁGINA AO BUSCAR
  useEffect(() => {
    setPaginaAtual(1);
  }, [busca]);

  // 1. Criar Nova Matriz
  const handleCriarMatriz = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setProcessando(true);

    try {
      await api.post('/super-admin/matrizes', {
        nomeFantasia,
        cnpj,
        nameAdmin,
        emailAdmin,
        passwordAdmin,
        limiteArmazenamentoMB: Number(limiteMB)
      });

      setIsModalNovaMatrizOpen(false);
      setNomeFantasia(''); setCnpj(''); setNameAdmin('');
      setEmailAdmin(''); setPasswordAdmin(''); setLimiteMB(1024);
      carregarMatrizes();
    } catch (err: any) {
      setErro(err.response?.data?.error || 'Erro ao criar empresa.');
    } finally {
      setProcessando(false);
    }
  };

  // 2. Acessar como Cliente
  const handleImpersonate = async (matrizId: string, nomeMatriz: string) => {
    if (!confirm(`Deseja entrar no ambiente da empresa "${nomeMatriz}" em Modo Suporte?`)) return;

    try {
      const currentToken = localStorage.getItem('@SaasAuth:token');
      const currentUser = localStorage.getItem('@SaasAuth:user');

      if (currentToken) localStorage.setItem('@SaasAuth:superAdminToken', currentToken);
      if (currentUser) localStorage.setItem('@SaasAuth:superAdminUser', currentUser);

      const res = await api.post(`/super-admin/impersonate/${matrizId}`);

      localStorage.setItem('@SaasAuth:token', res.data.token);
      localStorage.setItem('@SaasAuth:user', JSON.stringify(res.data.user));
      localStorage.setItem('@SaasAuth:isImpersonating', 'true');
      localStorage.setItem('@SaasAuth:impersonatedMatriz', nomeMatriz);

      api.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      navigate('/matriz');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro ao acessar o ambiente do cliente.');
    }
  };

  // 3. Suspender ou Reativar Empresa
  const handleAlterarStatus = async (id: string, statusAtual: string) => {
    const novoStatus = statusAtual === 'ATIVO' ? 'SUSPENSO' : 'ATIVO';
    try {
      await api.patch(`/super-admin/matrizes/${id}/status`, { status: novoStatus });
      carregarMatrizes();
    } catch (err) {
      alert('Erro ao alterar status da empresa.');
    }
  };

  // 4. Alterar Cota de Disco
  const handleSalvarNovoPlano = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matrizSelecionada) return;

    try {
      await api.patch(`/super-admin/matrizes/${matrizSelecionada.id}/armazenamento`, {
        limiteArmazenamentoMB: Number(novoLimiteMB)
      });
      setIsModalPlanoOpen(false);
      setMatrizSelecionada(null);
      carregarMatrizes();
    } catch (err) {
      alert('Erro ao atualizar limite de armazenamento.');
    }
  };

  // LÓGICA DE FILTRAGEM E PAGINAÇÃO
  const matrizesFiltradas = matrizes.filter(m => 
    m.nomeFantasia?.toLowerCase().includes(busca.toLowerCase()) ||
    m.cnpj?.includes(busca)
  );

  const totalPaginas = Math.ceil(matrizesFiltradas.length / itensPorPagina);
  const indexUltimoItem = paginaAtual * itensPorPagina;
  const indexPrimeiroItem = indexUltimoItem - itensPorPagina;
  const matrizesPaginadas = matrizesFiltradas.slice(indexPrimeiroItem, indexUltimoItem);

  const irParaPaginaAnterior = () => { if (paginaAtual > 1) setPaginaAtual(paginaAtual - 1); };
  const irParaProximaPagina = () => { if (paginaAtual < totalPaginas) setPaginaAtual(paginaAtual + 1); };

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* TÍTULO E BOTÃO */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-slate-900">Empresas Cadastradas (Matrizes)</h3>
            <p className="text-slate-500 text-sm mt-0.5">Gerencie o acesso, limites de armazenamento e clientes da plataforma.</p>
          </div>

          <button
            onClick={() => setIsModalNovaMatrizOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm"
          >
            <Plus size={18} /> Nova Empresa Cliente
          </button>
        </div>

        {/* BARRA DE PESQUISA */}
        <div className="relative">
          <Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar empresa por nome ou CNPJ..."
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-emerald-500 shadow-sm text-sm"
          />
        </div>

        {/* TABELA DE CLIENTES COM PAGINAÇÃO */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          {loading ? (
            <div className="p-12 text-center text-slate-500 animate-pulse">Carregando clientes do sistema...</div>
          ) : matrizesFiltradas.length === 0 ? (
            <div className="p-12 text-center text-slate-500 font-medium">Nenhuma empresa encontrada.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Empresa</th>
                    <th className="px-6 py-4">CNPJ</th>
                    <th className="px-6 py-4">Cota de Disco</th>
                    <th className="px-6 py-4">Estatísticas</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {matrizesPaginadas.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{m.nomeFantasia}</td>
                      <td className="px-6 py-4 text-slate-600">{m.cnpj}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <HardDrive size={16} className="text-slate-400" />
                          <span className="font-semibold text-slate-700">{m.limiteArmazenamentoMB} MB</span>
                          <button
                            onClick={() => {
                              setMatrizSelecionada(m);
                              setNovoLimiteMB(m.limiteArmazenamentoMB);
                              setIsModalPlanoOpen(true);
                            }}
                            className="text-xs text-blue-600 hover:underline font-semibold ml-2"
                          >
                            Alterar
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs">
                        {m._count?.filiais || 0} filiais • {m._count?.usuarios || 0} usuários
                      </td>
                      <td className="px-6 py-4">
                        {m.status === 'ATIVO' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                            <CheckCircle2 size={12} /> Ativa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                            <PauseCircle size={12} /> Suspensa
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleImpersonate(m.id, m.nomeFantasia)}
                            className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors shadow-sm"
                            title="Acessar painel como o cliente para dar suporte"
                          >
                            <ExternalLink size={12} /> Acessar Painel
                          </button>

                          <button
                            onClick={() => handleAlterarStatus(m.id, m.status)}
                            className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                              m.status === 'ATIVO'
                                ? 'border-red-200 text-red-600 hover:bg-red-50'
                                : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {m.status === 'ATIVO' ? 'Suspender' : 'Reativar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* RODAPÉ DE PAGINAÇÃO */}
          {!loading && matrizesFiltradas.length > 0 && (
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-sm text-slate-500 font-medium">
                Mostrando <span className="font-bold text-slate-900">{indexPrimeiroItem + 1}</span> a <span className="font-bold text-slate-900">{Math.min(indexUltimoItem, matrizesFiltradas.length)}</span> de <span className="font-bold text-slate-900">{matrizesFiltradas.length}</span> registros
              </span>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={irParaPaginaAnterior}
                  disabled={paginaAtual === 1}
                  className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Página Anterior"
                >
                  <ChevronLeft size={18} />
                </button>
                
                <span className="text-sm font-semibold text-slate-700 min-w-[3rem] text-center">
                  {paginaAtual} / {totalPaginas}
                </span>
                
                <button 
                  onClick={irParaProximaPagina}
                  disabled={paginaAtual === totalPaginas}
                  className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Próxima Página"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* MODAL NOVA MATRIZ */}
      {isModalNovaMatrizOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Cadastrar Novo Cliente (Matriz)</h3>
              <button onClick={() => setIsModalNovaMatrizOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCriarMatriz} className="p-6 space-y-4">
              {erro && (
                <div className="p-3 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle size={16} /> {erro}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nome da Empresa</label>
                  <input type="text" required value={nomeFantasia} onChange={(e) => setNomeFantasia(e.target.value)} placeholder="Ex: Grupo Silva" className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">CNPJ</label>
                  <input type="text" required value={cnpj} onChange={(e) => setCnpj(e.target.value)} placeholder="00.000.000/0000-00" className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-emerald-500" />
                </div>
              </div>

              <hr className="border-slate-100 my-2" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Acesso do Administrador da Matriz</p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nome do Gestor</label>
                <input type="text" required value={nameAdmin} onChange={(e) => setNameAdmin(e.target.value)} placeholder="Ex: Carlos Oliveira" className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-emerald-500" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">E-mail</label>
                  <input type="email" required value={emailAdmin} onChange={(e) => setEmailAdmin(e.target.value)} placeholder="carlos@empresa.com" className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Senha Inicial</label>
                  <input type="password" required value={passwordAdmin} onChange={(e) => setPasswordAdmin(e.target.value)} placeholder="••••••••" className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-emerald-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Limite de Armazenamento (MB)</label>
                <input type="number" required value={limiteMB} onChange={(e) => setLimiteMB(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-emerald-500" />
                <span className="text-[11px] text-slate-400">1024 MB = 1 GB</span>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalNovaMatrizOpen(false)} className="flex-1 py-2.5 text-slate-600 bg-slate-100 rounded-lg text-sm font-bold">Cancelar</button>
                <button type="submit" disabled={processando} className="flex-1 py-2.5 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-bold">{processando ? 'Salvando...' : 'Criar Empresa'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ALTERAR PLANO */}
      {isModalPlanoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Alterar Cota de Disco</h3>
            <p className="text-xs text-slate-500 mb-4">Empresa: <strong>{matrizSelecionada?.nomeFantasia}</strong></p>

            <form onSubmit={handleSalvarNovoPlano} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Novo Limite em MB</label>
                <input type="number" required value={novoLimiteMB} onChange={(e) => setNovoLimiteMB(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:border-emerald-500" />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setIsModalPlanoOpen(false)} className="flex-1 py-2 text-slate-600 bg-slate-100 rounded-lg text-sm font-bold">Cancelar</button>
                <button type="submit" className="flex-1 py-2 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-bold">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}