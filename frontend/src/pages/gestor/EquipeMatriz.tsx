import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { UserPlus, Users, X, AlertCircle, Edit, Lock, Unlock } from 'lucide-react';

export function EquipeMatriz() {
  const [operadores, setOperadores] = useState<any[]>([]);
  const [filiais, setFiliais] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  
  const [editingId, setEditingId] = useState<string | null>(null);

  // Campos do formulário
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [filialId, setFilialId] = useState('');
  const [status, setStatus] = useState('ATIVO'); // 👈 Estado do Status

  const carregarDados = async () => {
    try {
      const [respOperadores, respFiliais] = await Promise.all([
        api.get('/equipe'),
        api.get('/filiais')
      ]);
      setOperadores(respOperadores.data);
      setFiliais(respFiliais.data);
    } catch (error) {
      console.error('Erro ao buscar equipe/filiais:', error);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const abrirModalNova = () => {
    setEditingId(null);
    setName('');
    setEmail('');
    setPassword('');
    setFilialId('');
    setStatus('ATIVO');
    setErro('');
    setIsModalOpen(true);
  };

  const abrirModalEdicao = (op: any) => {
    setEditingId(op.id);
    setName(op.name);
    setEmail(op.email);
    setPassword('');
    setFilialId(op.filialId || '');
    setStatus(op.status || 'ATIVO');
    setErro('');
    setIsModalOpen(true);
  };

  const handleSalvarOperador = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setLoading(true);

    try {
      const payload = {
        name,
        email,
        filialId,
        status, // 👈 Envia o status para o backend
        ...(password ? { password } : {})
      };

      if (editingId) {
        await api.put(`/equipe/${editingId}`, payload);
      } else {
        await api.post('/equipe', { ...payload, password });
      }

      setIsModalOpen(false);
      carregarDados();
    } catch (err: any) {
      setErro(err.response?.data?.error || 'Erro ao salvar operador.');
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (dataIso: string) => {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(dataIso));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* TÍTULO E BOTÃO */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-900">Minha Equipe</h3>
          <p className="text-sm text-slate-500 mt-1">Crie e gerencie os acessos para os operadores das lojas.</p>
        </div>
        <button 
          onClick={abrirModalNova}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors shadow-sm"
        >
          <UserPlus size={18} /> Novo Operador
        </button>
      </div>

      {/* TABELA DE OPERADORES */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {operadores.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
              <Users size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Nenhum operador cadastrado</h3>
            <p className="text-slate-500 text-sm mb-6">Cadastre os funcionários que enviarão comprovantes nas lojas.</p>
            <button onClick={abrirModalNova} className="text-emerald-600 font-semibold text-sm hover:text-emerald-700">
              + Cadastrar primeiro operador
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Funcionário</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Unidade</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cadastro em</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {operadores.map((op) => (
                  <tr key={op.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <p className={`text-sm font-bold ${op.status === 'INATIVO' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{op.name}</p>
                        <p className="text-xs text-slate-500">{op.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-medium">
                      {op.filial?.nome || 'Sem Filial'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {formatarData(op.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {/* 👇 Exibição do Status Dinâmico 👇 */}
                      {op.status === 'INATIVO' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                          <Lock size={12} /> Bloqueado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                          <Unlock size={12} /> Ativo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <button 
                        onClick={() => abrirModalEdicao(op)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors outline-none"
                        title="Editar Operador"
                      >
                        <Edit size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL SALVAR (CRIAR/EDITAR) OPERADOR */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? 'Editar Operador' : 'Cadastrar Novo Operador'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              {erro && (
                <div className="mb-4 p-3 bg-red-50 rounded-lg flex items-start gap-2 text-red-600 border border-red-100 text-sm">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span className="font-medium">{erro}</span>
                </div>
              )}

              <form onSubmit={handleSalvarOperador} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nome do Operador</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Unidade / Filial</label>
                  <select
                    required
                    value={filialId}
                    onChange={(e) => setFilialId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                  >
                    <option value="">Selecione uma filial...</option>
                    {filiais.map((f) => (
                      <option key={f.id} value={f.id}>{f.nome}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">E-mail de Acesso</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                  />
                </div>

                {/* 👇 SÓ MOSTRA O CAMPO DE STATUS SE FOR EDIÇÃO 👇 */}
                {editingId && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Status de Acesso</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:ring-4 transition-all text-sm font-semibold ${
                        status === 'ATIVO' ? 'text-emerald-700 focus:border-emerald-500 focus:ring-emerald-500/10' : 'text-red-700 focus:border-red-500 focus:ring-red-500/10'
                      }`}
                    >
                      <option value="ATIVO">✅ Acesso Liberado (Ativo)</option>
                      <option value="INATIVO">🔒 Acesso Bloqueado (Inativo)</option>
                    </select>
                    {status === 'INATIVO' && (
                      <p className="text-xs text-red-500 mt-1 font-medium">O usuário não conseguirá fazer login.</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {editingId ? 'Nova Senha (opcional)' : 'Senha Inicial'}
                  </label>
                  <input
                    type="password"
                    required={!editingId}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                    placeholder={editingId ? "Deixe em branco para manter a mesma" : "••••••••"}
                  />
                </div>
                
                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-4 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70"
                  >
                    {loading ? 'Salvando...' : (editingId ? 'Salvar Alterações' : 'Salvar Operador')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}