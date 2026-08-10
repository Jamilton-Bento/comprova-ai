import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Building2, Plus, X, AlertCircle } from 'lucide-react';

export function FiliaisMatriz() {
  // Estados do CRUD
  const [filiais, setFiliais] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  // Estados do Formulário
  const [nome, setNome] = useState('');
  const [cnpj, setCnpj] = useState('');

  const carregarFiliais = async () => {
    try {
      const response = await api.get('/filiais');
      setFiliais(response.data);
    } catch (error) {
      console.error('Erro ao buscar filiais:', error);
    }
  };

  useEffect(() => {
    carregarFiliais();
  }, []);

  const handleCriarFilial = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setLoading(true);

    try {
      await api.post('/filiais', { nome, cnpj });
      setIsModalOpen(false); 
      setNome(''); 
      setCnpj('');
      carregarFiliais(); 
    } catch (err: any) {
      setErro(err.response?.data?.error || 'Erro ao cadastrar filial.');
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
          <h3 className="text-2xl font-bold text-slate-900">Suas Unidades</h3>
          <p className="text-sm text-slate-500 mt-1">Cadastre e gerencie as lojas que utilizarão o sistema.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus size={18} /> Nova Loja
        </button>
      </div>

      {/* TABELA DE FILIAIS */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {filiais.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
              <Building2 size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">Nenhuma filial cadastrada</h3>
            <p className="text-slate-500 text-sm mb-6">Comece adicionando a primeira loja da sua rede.</p>
            <button onClick={() => setIsModalOpen(true)} className="text-emerald-600 font-semibold text-sm hover:text-emerald-700">
              + Cadastrar minha primeira filial
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Unidade</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">CNPJ</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cadastro em</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filiais.map((filial) => (
                  <tr key={filial.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                          <Building2 size={18} className="text-indigo-600" />
                        </div>
                        <p className="text-sm font-bold text-slate-900">{filial.nome}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                      {filial.cnpj}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {formatarData(filial.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                        Ativa
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DE NOVA FILIAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Cadastrar Nova Filial</h3>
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

              <form onSubmit={handleCriarFilial} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nome da Unidade</label>
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                    placeholder="Ex: Loja Centro, Unidade Shopping..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">CNPJ</label>
                  <input
                    type="text"
                    required
                    value={cnpj}
                    onChange={(e) => setCnpj(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm"
                    placeholder="00.000.000/0000-00"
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
                    {loading ? 'Salvando...' : 'Salvar Filial'}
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