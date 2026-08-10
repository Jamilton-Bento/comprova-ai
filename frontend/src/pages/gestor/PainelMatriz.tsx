import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Receipt, Building2, HardDrive, ArrowUpCircle, ExternalLink, Calendar, Paperclip } from 'lucide-react';

export function PainelMatriz() {
  const [dadosUso, setDadosUso] = useState({
    armazenamentoUsadoMB: 0,
    limiteArmazenamentoMB: 1024, 
    totalComprovantes: 0,
    filiaisAtivas: 0
  });

  const [comprovantes, setComprovantes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregarDados() {
      try {
        const respEstatistica = await api.get('/matriz/estatisticas');
        setDadosUso(respEstatistica.data);

        const respComprovantes = await api.get('/matriz/comprovantes');
        setComprovantes(respComprovantes.data);
      } catch (error) {
        console.error('Erro ao carregar dados da matriz:', error);
      } finally {
        setLoading(false);
      }
    }
    carregarDados();
  }, []);

  const formatarData = (dataIso: string) => {
    const data = new Date(dataIso);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(data);
  };

  const porcentagemUso = dadosUso.limiteArmazenamentoMB > 0 
    ? (dadosUso.armazenamentoUsadoMB / dadosUso.limiteArmazenamentoMB) * 100 
    : 0;
    
  const isAtingindoLimite = porcentagemUso > 80;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* ==========================================
          INDICADORES (CARDS)
          ========================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Filiais */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-blue-100 p-4 rounded-xl text-blue-600 shrink-0">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Filiais Ativas</p>
            <h3 className="text-2xl font-bold text-slate-900">{dadosUso.filiaisAtivas}</h3>
          </div>
        </div>

        {/* Card 2: Documentos */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-indigo-100 p-4 rounded-xl text-indigo-600 shrink-0">
            <Receipt size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Processos Lançados</p>
            <h3 className="text-2xl font-bold text-slate-900">{dadosUso.totalComprovantes}</h3>
          </div>
        </div>

        {/* Card 3: WIDGET DE ARMAZENAMENTO */}
        <div className={`bg-white p-6 rounded-2xl border shadow-sm transition-all ${isAtingindoLimite ? 'border-orange-300 bg-orange-50/30' : 'border-slate-200 hover:shadow-md'}`}>
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm font-medium text-slate-500">Espaço em Nuvem</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                {dadosUso.armazenamentoUsadoMB} MB <span className="text-sm font-normal text-slate-500">/ {dadosUso.limiteArmazenamentoMB} MB</span>
              </h3>
            </div>
            <div className={`p-2 rounded-lg shrink-0 ${isAtingindoLimite ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'}`}>
              <HardDrive size={20} />
            </div>
          </div>
          
          <div className="w-full bg-slate-200 rounded-full h-2.5 mt-4 mb-2 overflow-hidden">
            <div 
              className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${isAtingindoLimite ? 'bg-orange-500' : 'bg-emerald-500'}`} 
              style={{ width: `${Math.min(porcentagemUso, 100)}%` }}
            ></div>
          </div>

          {isAtingindoLimite && (
            <button className="w-full mt-3 flex items-center justify-center gap-2 py-2 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors">
              <ArrowUpCircle size={16} /> Aumentar Armazenamento
            </button>
          )}
        </div>
      </div>

      {/* ==========================================
          TABELA DE AUDITORIA
          ========================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-0 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Atividade Recente</h3>
            <p className="text-sm text-slate-500">Últimos processos lançados por todas as filiais.</p>
          </div>
          <Link to="/auditoria" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
            Ver auditoria completa
          </Link>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500 font-medium animate-pulse">Carregando atividades...</div>
        ) : comprovantes.length === 0 ? (
          <div className="p-10 text-center text-slate-500 font-medium">Nenhum processo lançado ainda.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Origem</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Dados do Processo</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Valores</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comprovantes.map((comp) => (
                  <tr key={comp.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* COLUNA 1: ORIGEM / FILIAL */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                          <Building2 size={16} className="text-slate-500" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{comp.filial?.nome || 'Filial Desconhecida'}</p>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                            <Calendar size={12} /> {formatarData(comp.dataEnvio)}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    {/* COLUNA 2: DADOS DO CLIENTE E PROCESSO */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-bold text-slate-900">{comp.nomeCliente}</p>
                      <p className="text-xs text-slate-500 mt-0.5">CPF/CNPJ: {comp.cpfCliente} • Proc: {comp.numeroProcesso}</p>
                    </td>
                    
                    {/* COLUNA 3: VALOR TOTAL E QUANTIDADE DE ANEXOS */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-bold text-slate-900 text-emerald-600">R$ {comp.valorTotal || '0,00'}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Paperclip size={12} className="text-slate-400" />
                        <p className="text-xs font-medium text-slate-500">
                          {comp.pagamentos?.length || 0} anexo(s)
                        </p>
                      </div>
                    </td>
                    
                    {/* COLUNA 4: AÇÃO (Redireciona para os detalhes do processo) */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <Link 
                        to={`/auditoria/${comp.id}`} 
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-sm transition-all active:scale-95"
                      >
                        Auditar <ExternalLink size={14} />
                      </Link>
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