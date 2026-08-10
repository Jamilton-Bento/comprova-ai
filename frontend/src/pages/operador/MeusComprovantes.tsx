import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { 
  Receipt, 
  ExternalLink, 
  Calendar, 
  Search, 
  Download,
  Edit2,
  X,
  UploadCloud,
  ChevronLeft,  // 👈 Ícones de paginação
  ChevronRight
} from 'lucide-react';

interface Comprovante {
  id: string;
  nomeCliente: string;
  cpfCliente: string;
  numeroProcesso: string;
  valor: string;
  urlComprovante: string;
  dataEnvio: string;
  status?: 'pendente' | 'auditado' | 'rejeitado';
}

export function MeusComprovantes() {
  const [comprovantes, setComprovantes] = useState<Comprovante[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados dos Filtros
  const dataHoje = new Date().toISOString().split('T')[0];
  const [dataInicio, setDataInicio] = useState(dataHoje);
  const [dataFim, setDataFim] = useState(dataHoje);
  const [buscaTermo, setBuscaTermo] = useState('');
  const [statusFiltro, setStatusFiltro] = useState('todos');

  // 👇 ESTADOS DA PAGINAÇÃO 👇
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 8; // Ideal para a tela de comprovantes

  // Estados do Modal de Edição
  const [editando, setEditando] = useState<Comprovante | null>(null);
  const [formEdit, setFormEdit] = useState({
    nomeCliente: '',
    cpfCliente: '',
    numeroProcesso: '',
    valor: ''
  });
  const [novoArquivo, setNovoArquivo] = useState<File | null>(null);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  useEffect(() => {
    carregarComprovantes();
  }, []);

  // 👇 Voltar para a página 1 sempre que um filtro for alterado 👇
  useEffect(() => {
    setPaginaAtual(1);
  }, [buscaTermo, dataInicio, dataFim, statusFiltro]);

  const carregarComprovantes = async () => {
    try {
      const response = await api.get('/comprovantes');
      setComprovantes(response.data);
    } catch (error) {
      console.error('Erro ao buscar comprovantes', error);
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (dataIso: string) => {
    const data = new Date(dataIso);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(data);
  };

  const renderStatusBadge = (status?: string) => {
    const statusAtual = status ? status.toLowerCase() : 'pendente';
    if (statusAtual === 'auditado') return <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">Auditado</span>;
    if (statusAtual === 'rejeitado') return <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-100 text-red-700 border border-red-200">Rejeitado</span>;
    return <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-700 border border-amber-200">Pendente</span>;
  };

  const abrirModalEdicao = (comp: Comprovante) => {
    setEditando(comp);
    setFormEdit({
      nomeCliente: comp.nomeCliente,
      cpfCliente: comp.cpfCliente,
      numeroProcesso: comp.numeroProcesso,
      valor: comp.valor
    });
    setNovoArquivo(null);
  };

  const fecharModal = () => {
    setEditando(null);
    setNovoArquivo(null);
  };

  const handleSalvarEdicao = async (e: React.SyntheticEvent) => {
  e.preventDefault();
  if (!editando) return;

    try {
      setSalvandoEdicao(true);
      const formData = new FormData();
      formData.append('nomeCliente', formEdit.nomeCliente);
      formData.append('cpfCliente', formEdit.cpfCliente);
      formData.append('numeroProcesso', formEdit.numeroProcesso);
      formData.append('valor', formEdit.valor);
      
      if (novoArquivo) {
        formData.append('arquivo', novoArquivo);
      }

      await api.put(`/comprovantes/${editando.id}`, formData);
      
      alert('Comprovante corrigido e reenviado com sucesso!');
      fecharModal();
      carregarComprovantes();
    } catch (error: any) {
      console.error('Erro ao editar', error);
      alert(error.response?.data?.error || 'Erro ao salvar correção.');
    } finally {
      setSalvandoEdicao(false);
    }
  };

  // 1. Filtragem Completa
  const comprovantesFiltrados = comprovantes.filter(comp => {
    const dataComprovante = comp.dataEnvio.split('T')[0];
    const dentroDoPeriodo = dataComprovante >= dataInicio && dataComprovante <= dataFim;
    const termoNormalizado = buscaTermo.toLowerCase();
    const textoBate = 
      comp.nomeCliente.toLowerCase().includes(termoNormalizado) ||
      comp.cpfCliente.includes(termoNormalizado) ||
      comp.numeroProcesso.includes(termoNormalizado);
    const statusAtual = comp.status ? comp.status.toLowerCase() : 'pendente';
    const statusBate = statusFiltro === 'todos' || statusAtual === statusFiltro;

    return dentroDoPeriodo && textoBate && statusBate;
  });

  // 👇 2. Lógica de Paginação (Fatiamento) 👇
  const totalPaginas = Math.ceil(comprovantesFiltrados.length / itensPorPagina);
  const indexUltimoItem = paginaAtual * itensPorPagina;
  const indexPrimeiroItem = indexUltimoItem - itensPorPagina;
  const comprovantesPaginados = comprovantesFiltrados.slice(indexPrimeiroItem, indexUltimoItem);

  const irParaPaginaAnterior = () => { if (paginaAtual > 1) setPaginaAtual(paginaAtual - 1); };
  const irParaProximaPagina = () => { if (paginaAtual < totalPaginas) setPaginaAtual(paginaAtual + 1); };

  return (
    <div className="max-w-6xl mx-auto relative">
      
      {/* CABEÇALHO */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Histórico de Envios</h1>
          <p className="text-sm text-slate-500 mt-1">Consulte e acompanhe os comprovantes registrados.</p>
        </div>
        <Link to="/dashboard" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors">
          + Novo Lançamento
        </Link>
      </div>

      {/* BARRA DE FILTROS E RELATÓRIOS */}
      <div className="mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col xl:flex-row gap-4 items-end justify-between">
        <div className="flex flex-1 flex-col lg:flex-row gap-4 w-full">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Buscar</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input 
                type="text" 
                value={buscaTermo}
                onChange={(e) => setBuscaTermo(e.target.value)}
                placeholder="Nome, CPF ou Processo..." 
                className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="flex gap-2 sm:w-72">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Início</label>
              <input 
                type="date" 
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="px-3 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Fim</label>
              <input 
                type="date" 
                value={dataFim}
                min={dataInicio} 
                onChange={(e) => setDataFim(e.target.value)}
                className="px-3 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="sm:w-36">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Status</label>
            <select 
              value={statusFiltro}
              onChange={(e) => setStatusFiltro(e.target.value)}
              className="px-3 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            >
              <option value="todos">Todos</option>
              <option value="pendente">Pendente</option>
              <option value="auditado">Auditado</option>
              <option value="rejeitado">Rejeitado</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2 w-full xl:w-auto mt-2 xl:mt-0">
          <button className="flex-1 xl:flex-none flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 active:bg-slate-100 transition-colors shadow-sm">
            <Download size={16} /> Exportar
          </button>
        </div>
      </div>

      {/* ÁREA DA TABELA */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Carregando dados...</div>
        ) : comprovantesFiltrados.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center">
            <Receipt size={48} className="text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium">Nenhum comprovante encontrado.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Envio</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cliente</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Processo / CPF</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Valor</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Arquivo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* 👇 RENDERIZA APENAS OS COMPROVANTES FATIADOS DA PÁGINA 👇 */}
                  {comprovantesPaginados.map((comp) => (
                    <tr key={comp.id} className="hover:bg-slate-50/50 transition-colors">
                      
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                          <Calendar size={14} className="text-slate-400" />
                          {formatarData(comp.dataEnvio)}
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-bold text-slate-900">{comp.nomeCliente}</p>
                        {renderStatusBadge(comp.status)}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-slate-700 font-medium">Nº: {comp.numeroProcesso}</p>
                        <p className="text-xs text-slate-500 mt-0.5">CPF: {comp.cpfCliente}</p>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-bold text-slate-900">R$ {comp.valor}</p>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a 
                            href={`http://localhost:3333${comp.urlComprovante}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-600 hover:text-white rounded-md transition-colors"
                          >
                            Visualizar <ExternalLink size={14} />
                          </a>

                          {comp.status === 'rejeitado' && (
                            <button 
                              onClick={() => abrirModalEdicao(comp)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-red-600 bg-red-50 border border-red-100 hover:bg-red-600 hover:text-white rounded-md transition-colors"
                            >
                              Corrigir <Edit2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 👇 RODAPÉ COM PAGINAÇÃO 👇 */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-sm text-slate-500 font-medium">
                Mostrando <span className="font-bold text-slate-900">{indexPrimeiroItem + 1}</span> a <span className="font-bold text-slate-900">{Math.min(indexUltimoItem, comprovantesFiltrados.length)}</span> de <span className="font-bold text-slate-900">{comprovantesFiltrados.length}</span> registros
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
          </>
        )}
      </div>

      {/* MODAL DE EDIÇÃO SOBREPOSTO */}
      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Corrigir Lançamento</h3>
                <p className="text-sm text-slate-500">Altere os dados incorretos e reenvie.</p>
              </div>
              <button onClick={fecharModal} className="text-slate-400 hover:text-slate-600 p-1">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvarEdicao} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Cliente</label>
                <input 
                  type="text" required
                  value={formEdit.nomeCliente}
                  onChange={e => setFormEdit({...formEdit, nomeCliente: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">CPF</label>
                  <input 
                    type="text" required
                    value={formEdit.cpfCliente}
                    onChange={e => setFormEdit({...formEdit, cpfCliente: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Valor (R$)</label>
                  <input 
                    type="text" required
                    value={formEdit.valor}
                    onChange={e => setFormEdit({...formEdit, valor: e.target.value})}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Número do Processo</label>
                <input 
                  type="text" required
                  value={formEdit.numeroProcesso}
                  onChange={e => setFormEdit({...formEdit, numeroProcesso: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Comprovante (Opcional)</label>
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud size={24} className="text-slate-400 mb-1" />
                    <p className="text-xs text-slate-500">
                      {novoArquivo ? <span className="font-semibold text-blue-600">{novoArquivo.name}</span> : 'Clique para enviar arquivo corrigido (se necessário)'}
                    </p>
                  </div>
                  <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => setNovoArquivo(e.target.files?.[0] || null)} />
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button type="button" onClick={fecharModal} className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={salvandoEdicao} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-70">
                  {salvandoEdicao ? 'Salvando...' : 'Reenviar Comprovante'}
                </button>
              </div>
            </form>
            
          </div>
        </div>
      )}
    </div>
  );
}