import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { 
  ExternalLink, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  Building2, 
  Search, 
  AlertCircle,
  Download,
  RotateCcw // 👈 Novo ícone para "Desfazer"
} from 'lucide-react';

interface Comprovante {
  id: string;
  nomeCliente: string;
  cpfCliente: string;
  numeroProcesso: string;
  valor: string;
  urlComprovante: string;
  dataEnvio: string;
  status: 'pendente' | 'auditado' | 'rejeitado';
  filial?: { nome: string };
  operador?: { name: string };
}

export function AuditoriaGeral() {
  const [comprovantes, setComprovantes] = useState<Comprovante[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 📅 Filtros de Data
  const dataHoje = new Date().toISOString().split('T')[0];
  const [dataInicio, setDataInicio] = useState(dataHoje);
  const [dataFim, setDataFim] = useState(dataHoje);
  
  const [filtroStatus, setFiltroStatus] = useState<'pendente' | 'auditado' | 'rejeitado' | 'todos'>('pendente');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    carregarComprovantes();
  }, []);

  const carregarComprovantes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/matriz/comprovantes');
      setComprovantes(response.data);
    } catch (error) {
      console.error('Erro ao buscar comprovantes para auditoria', error);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Função que Atualiza o Status (Aprovar, Rejeitar ou Desfazer)
  const handleAtualizarStatus = async (id: string, novoStatus: 'pendente' | 'auditado' | 'rejeitado') => {
    try {
      // O backend já está preparado para aceitar 'pendente' graças à validação de segurança que fizemos
      await api.patch(`/comprovantes/${id}/status`, { status: novoStatus });
      
      setComprovantes(prev => 
        prev.map(comp => 
          comp.id === id ? { ...comp, status: novoStatus } : comp
        )
      );
    } catch (error) {
      console.error('Erro ao atualizar status', error);
      alert('Não foi possível atualizar o status. Tente novamente.');
    }
  };

  const formatarData = (dataIso: string) => {
    const data = new Date(dataIso);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(data);
  };

  const renderStatusBadge = (status: string) => {
    if (status === 'auditado') return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-700">Auditado</span>;
    if (status === 'rejeitado') return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-red-100 text-red-700">Rejeitado</span>;
    return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-700 animate-pulse">Aguardando</span>;
  };

  // ⚙️ Lógica de filtragem com Datas inclusas
  const comprovantesFiltrados = comprovantes.filter(comp => {
    const dataComprovante = comp.dataEnvio.split('T')[0];
    const dentroDoPeriodo = dataComprovante >= dataInicio && dataComprovante <= dataFim;

    const statusBate = filtroStatus === 'todos' || comp.status === filtroStatus;
    
    const buscaBate = 
      comp.nomeCliente.toLowerCase().includes(busca.toLowerCase()) ||
      comp.cpfCliente.includes(busca) ||
      comp.numeroProcesso.includes(busca);

    return statusBate && buscaBate && dentroDoPeriodo;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Auditoria Geral</h1>
        <p className="text-sm text-slate-500 mt-1">Valide os comprovantes enviados pelas filiais da sua rede.</p>
      </div>

      {/* BARRA DE FERRAMENTAS E FILTROS */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-4">
        
        {/* Abas de Status (Fila de Trabalho) */}
        <div className="flex bg-slate-100 p-1 rounded-lg w-full md:w-fit">
          {(['pendente', 'auditado', 'rejeitado', 'todos'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFiltroStatus(status)}
              className={`flex-1 px-4 md:px-8 py-2 text-sm font-semibold rounded-md transition-all capitalize ${
                filtroStatus === status 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              {status === 'pendente' ? 'Fila (Pendentes)' : status}
            </button>
          ))}
        </div>

        {/* Linha de Filtros (Datas, Busca e Exportação) */}
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Buscar Lançamento</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input 
                type="text" 
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por cliente, CPF..." 
                className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="flex gap-2 w-full lg:w-72">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Data Início</label>
              <input 
                type="date" 
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="px-3 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Data Fim</label>
              <input 
                type="date" 
                value={dataFim}
                min={dataInicio} 
                onChange={(e) => setDataFim(e.target.value)}
                className="px-3 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer"
              />
            </div>
          </div>

          <button className="w-full lg:w-auto flex items-center justify-center gap-2 px-6 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 active:bg-slate-100 transition-colors shadow-sm">
            <Download size={16} />
            Exportar CSV
          </button>

        </div>
      </div>

      {/* TABELA DE AUDITORIA */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Carregando fila de auditoria...</div>
        ) : comprovantesFiltrados.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            {filtroStatus === 'pendente' && dataInicio === dataHoje && dataFim === dataHoje ? (
              <>
                <CheckCircle size={48} className="text-emerald-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 mb-1">Tudo limpo por aqui!</h3>
                <p className="text-slate-500 text-sm">Não há nenhum comprovante pendente para hoje.</p>
              </>
            ) : (
              <>
                <AlertCircle size={48} className="text-slate-300 mb-4" />
                <p className="text-slate-500 font-medium">Nenhum comprovante encontrado com estes filtros.</p>
                <button 
                  onClick={() => {
                    setBusca('');
                    setDataInicio(dataHoje);
                    setDataFim(dataHoje);
                  }}
                  className="mt-4 text-blue-600 font-semibold text-sm hover:text-blue-700"
                >
                  Limpar Filtros de Busca e Data
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Lançamento</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Origem</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Detalhes</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Documento</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comprovantesFiltrados.map((comp) => (
                  <tr key={comp.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* DATA E STATUS */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <div className="flex items-center gap-1.5 text-sm text-slate-700 font-medium">
                          <Calendar size={14} className="text-slate-400" />
                          {formatarData(comp.dataEnvio)}
                        </div>
                        {renderStatusBadge(comp.status)}
                      </div>
                    </td>

                    {/* ORIGEM (FILIAL E OPERADOR) */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-start gap-2">
                        <Building2 size={16} className="text-blue-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{comp.filial?.nome || 'Matriz/Geral'}</p>
                          <p className="text-xs text-slate-500 mt-0.5">Op: {comp.operador?.name || 'Desconhecido'}</p>
                        </div>
                      </div>
                    </td>

                    {/* DETALHES DO CLIENTE */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-bold text-slate-900 truncate max-w-[180px]" title={comp.nomeCliente}>
                        {comp.nomeCliente}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">CPF: {comp.cpfCliente} • Proc: {comp.numeroProcesso}</p>
                    </td>

                    {/* VALOR E DOCUMENTO */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-bold text-emerald-600 mb-1">R$ {comp.valor}</p>
                      <a 
                        href={`http://localhost:3333${comp.urlComprovante}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <ExternalLink size={12} /> Ver Arquivo Original
                      </a>
                    </td>

                    {/* ⚙️ BOTÕES DE AÇÃO: Aprovar/Rejeitar OU Desfazer */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {comp.status === 'pendente' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleAtualizarStatus(comp.id, 'rejeitado')}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                            title="Rejeitar Comprovante"
                          >
                            <XCircle size={20} />
                          </button>
                          <button 
                            onClick={() => handleAtualizarStatus(comp.id, 'auditado')}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
                          >
                            <CheckCircle size={16} /> Aprovar
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-3">
                          <span className="text-xs font-semibold text-slate-400">
                            Finalizado
                          </span>
                          {/* Botão de Desfazer */}
                          <button 
                            onClick={() => handleAtualizarStatus(comp.id, 'pendente')}
                            className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                            title="Desfazer e voltar para fila"
                          >
                            <RotateCcw size={12} /> Desfazer
                          </button>
                        </div>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}