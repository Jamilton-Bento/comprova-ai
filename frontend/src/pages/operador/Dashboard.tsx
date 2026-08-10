import { useState } from 'react';
import { api } from '../../services/api';
import { 
  Camera, CheckCircle2, AlertCircle, Plus, Trash2, Check, 
  X, Receipt, FileText, User, ChevronRight, FilePlus, MessageSquare
} from 'lucide-react';

interface Pagamento {
  id: string;
  beneficiario: string;
  valor: string;
  observacao: string; // 👈 Novo campo adicionado
  arquivo: File | null;
}

export function Dashboard() {
  const [nomeCliente, setNomeCliente] = useState('');
  const [cpfCliente, setCpfCliente] = useState('');
  const [numeroProcesso, setNumeroProcesso] = useState('');
  
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalBeneficiario, setModalBeneficiario] = useState('loja');
  const [modalValor, setModalValor] = useState('');
  const [modalObservacao, setModalObservacao] = useState(''); // 👈 Estado da observação
  const [modalArquivo, setModalArquivo] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  const abrirModal = () => {
    setModalBeneficiario('loja');
    setModalValor('');
    setModalObservacao(''); // 👈 Limpa a observação ao abrir
    setModalArquivo(null);
    setIsModalOpen(true);
  };

  const fecharModal = () => setIsModalOpen(false);

  const adicionarPagamentoDoModal = () => {
    if (!modalValor || !modalArquivo) {
      alert('Por favor, informe o valor e anexe o comprovante.');
      return;
    }
    setPagamentos([
      ...pagamentos, 
      { 
        id: crypto.randomUUID(), 
        beneficiario: modalBeneficiario, 
        valor: modalValor, 
        observacao: modalObservacao, // 👈 Salva na lista
        arquivo: modalArquivo 
      }
    ]);
    fecharModal();
  };

  const removerPagamento = (idToRemove: string) => {
    setPagamentos(pagamentos.filter(pag => pag.id !== idToRemove));
  };

  const valorTotal = pagamentos.reduce((acc, curr) => {
    const num = parseFloat(curr.valor.replace(',', '.')) || 0;
    return acc + num;
  }, 0);

  const handleEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pagamentos.length === 0) {
      return setMensagem({ tipo: 'erro', texto: 'Adicione pelo menos um comprovante antes de finalizar.' });
    }
    
    setLoading(true); 
    setMensagem({ tipo: '', texto: '' });
    
    try {
      const formData = new FormData();
      formData.append('nomeCliente', nomeCliente);
      formData.append('cpfCliente', cpfCliente);
      formData.append('numeroProcesso', numeroProcesso);
      formData.append('valorTotal', valorTotal.toString());

      pagamentos.forEach((pag, index) => {
        formData.append(`pagamentos[${index}][beneficiario]`, pag.beneficiario);
        formData.append(`pagamentos[${index}][valor]`, pag.valor);
        // 👇 Envia a observação para o backend
        if (pag.observacao) formData.append(`pagamentos[${index}][observacao]`, pag.observacao); 
        if (pag.arquivo) formData.append(`arquivos`, pag.arquivo); 
      });

      await api.post('/comprovantes', formData);
      
      setMensagem({ tipo: 'sucesso', texto: 'Lançamento protocolado com sucesso.' });
      setNomeCliente(''); setCpfCliente(''); setNumeroProcesso(''); setPagamentos([]);
      
    } catch (err) {
      setMensagem({ tipo: 'erro', texto: 'Falha de comunicação. Verifique sua rede.' });
    } finally {
      setLoading(false);
    }
  };

  const formatarBeneficiario = (valor: string) => {
    const mapa: Record<string, string> = {
      'loja': 'Conta da Loja',
      'sistema': 'Dono do Sistema',
      'despachante': 'Despachante',
      'outros': 'Outros'
    };
    return mapa[valor] || valor;
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-32">
      <div className="max-w-6xl mx-auto pt-6 px-4 sm:px-6 lg:px-8 relative">
        
        {mensagem.texto && (
          <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 border shadow-sm animate-in fade-in slide-in-from-top-4 ${mensagem.tipo === 'erro' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
            {mensagem.tipo === 'erro' ? <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" /> : <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />}
            <p className="text-sm font-medium">{mensagem.texto}</p>
          </div>
        )}

        <form onSubmit={handleEnvio} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* COLUNA ESQUERDA (DADOS DO CLIENTE) */}
          <div className="lg:col-span-5 lg:sticky lg:top-6">
            <div className="bg-white border border-slate-200/70 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden">
              
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <User size={18} className="text-blue-600" /> Dados do Processo
                </h2>
                <p className="text-xs text-slate-500 mt-1">Preencha as informações primárias que ficarão vinculadas aos comprovantes.</p>
              </div>
              
              <div className="p-6 space-y-5">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                    Nome do Cliente
                  </label>
                  <input type="text" placeholder="Ex: João da Silva" value={nomeCliente} onChange={(e) => setNomeCliente(e.target.value)} required 
                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
                </div>
                
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                    CPF / CNPJ
                  </label>
                  <input type="text" placeholder="000.000.000-00" value={cpfCliente} onChange={(e) => setCpfCliente(e.target.value)} required 
                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
                </div>
                
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
                    Nº do Processo
                  </label>
                  <input type="text" placeholder="Ex: 2026.001" value={numeroProcesso} onChange={(e) => setNumeroProcesso(e.target.value)} required 
                    className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
                </div>
              </div>

            </div>
          </div>

          {/* COLUNA DIREITA (ANEXOS ROLÁVEIS) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Receipt className="text-blue-500" /> Anexos e Valores
              </h2>
              {pagamentos.length > 0 && (
                <span className="text-xs font-bold px-3 py-1 bg-slate-200/70 text-slate-600 rounded-full">
                  {pagamentos.length} {pagamentos.length === 1 ? 'Item' : 'Itens'}
                </span>
              )}
            </div>

            {pagamentos.length === 0 ? (
              <button 
                type="button" 
                onClick={abrirModal}
                className="w-full group relative overflow-hidden bg-white border-2 border-dashed border-slate-300 hover:border-blue-400 hover:bg-blue-50/50 rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-4 transition-all duration-300 outline-none"
              >
                <div className="w-16 h-16 bg-slate-50 group-hover:bg-blue-100 rounded-full flex items-center justify-center border border-slate-200 group-hover:border-blue-200 transition-colors shadow-sm">
                  <FilePlus size={28} className="text-slate-400 group-hover:text-blue-600 transition-colors" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-700 group-hover:text-blue-700 transition-colors">
                    Adicionar Novo Comprovante
                  </p>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto group-hover:text-blue-600/70 transition-colors">
                    Clique para preencher os dados e anexar o arquivo.
                  </p>
                </div>
              </button>
            ) : (
              <div className="space-y-4">
                {pagamentos.map((pag) => (
                  <div key={pag.id} className="group bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-all hover:shadow-md hover:border-slate-300 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="flex items-start gap-4 overflow-hidden pl-2">
                      <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0 mt-1">
                        <Check size={20} />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-bold text-slate-900 truncate">{formatarBeneficiario(pag.beneficiario)}</p>
                        <p className="text-xs font-medium text-slate-500 truncate mt-1 flex items-center gap-1">
                          <FileText size={12}/> {pag.arquivo?.name}
                        </p>
                        {/* 👇 Observação aparecendo na listagem de forma elegante 👇 */}
                        {pag.observacao && (
                          <p className="text-[11px] text-slate-400 mt-1.5 flex items-start gap-1 leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <MessageSquare size={12} className="shrink-0 mt-0.5" /> 
                            <span className="line-clamp-2">{pag.observacao}</span>
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-0 pt-4 sm:pt-0 border-slate-100 mt-2 sm:mt-0 pl-2 sm:pl-0 shrink-0">
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Valor Declarado</p>
                        <span className="text-base font-black text-slate-900">R$ {pag.valor}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => removerPagamento(pag.id)}
                        className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))}
                <button 
                  type="button" 
                  onClick={abrirModal}
                  className="w-full mt-2 py-4 bg-transparent border-2 border-dashed border-slate-300 rounded-2xl text-sm font-bold text-slate-600 hover:bg-white hover:border-blue-400 hover:text-blue-600 flex items-center justify-center gap-2 transition-all"
                >
                  <Plus size={18} /> Inserir Outro Comprovante
                </button>
              </div>
            )}
          </div>
        </form>

        {/* RODAPÉ FLUTUANTE */}
        <div className="fixed bottom-6 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-[600px] z-30 pointer-events-none">
          <div className="bg-slate-900/95 backdrop-blur-xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] rounded-2xl p-4 pr-4 pl-6 border border-slate-700/50 flex items-center justify-between pointer-events-auto relative">
            <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400/80 uppercase tracking-widest mb-0.5">Total da Operação</span>
              <span className="text-xl font-black text-white tracking-tight">
                R$ {valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <button 
              type="submit" 
              onClick={handleEnvio}
              disabled={loading || pagamentos.length === 0}
              className="h-12 px-6 sm:px-8 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-500 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all flex items-center gap-2"
            >
              {loading ? 'Enviando...' : (<>Finalizar <ChevronRight size={16} className="hidden sm:block" /></>)}
            </button>
          </div>
        </div>

        {/* MODAL DE CAPTURA */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">Novo Comprovante</h3>
                <button onClick={fecharModal} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Destino</label>
                    <select value={modalBeneficiario} onChange={(e) => setModalBeneficiario(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none">
                      <option value="loja">Conta da Loja</option>
                      <option value="sistema">Dono do Sistema</option>
                      <option value="despachante">Despachante</option>
                      <option value="outros">Outros</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Valor (R$)</label>
                    <input type="text" placeholder="Ex: 150,00" value={modalValor} onChange={(e) => setModalValor(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-black text-slate-900 placeholder:text-slate-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all" />
                  </div>
                </div>

                {/* 👇 NOVO CAMPO DE OBSERVAÇÃO AQUI 👇 */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                    Observação <span className="text-slate-400 font-medium normal-case tracking-normal">(Opcional)</span>
                  </label>
                  <textarea 
                    placeholder="Detalhes ou justificativa deste valor..." 
                    value={modalObservacao} 
                    onChange={(e) => setModalObservacao(e.target.value)} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none h-20"
                  />
                </div>

                <div className="pt-2">
                  <input type="file" accept="image/*,application/pdf" capture="environment" id="modalArquivoInput" onChange={(e) => setModalArquivo(e.target.files?.[0] || null)} className="hidden" />
                  <label htmlFor="modalArquivoInput" className={`flex flex-col items-center justify-center w-full h-32 px-4 transition-all border-2 rounded-2xl cursor-pointer ${modalArquivo ? 'border-blue-500 bg-blue-50/50' : 'border-dashed border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400'}`}>
                    {modalArquivo ? (
                      <div className="flex flex-col items-center text-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30"><Check size={20} className="text-white" /></div>
                        <span className="block font-bold text-sm text-blue-900 truncate max-w-[250px]">{modalArquivo.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-500">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center"><Camera size={20} className="text-slate-400" /></div>
                        <div className="text-center">
                          <span className="block font-bold text-sm text-slate-700">Toque para anexar arquivo</span>
                        </div>
                      </div>
                    )}
                  </label>
                </div>
              </div>
              <div className="p-6 pt-0">
                <button type="button" onClick={adicionarPagamentoDoModal} className="w-full h-14 bg-slate-900 text-white rounded-xl text-sm font-bold tracking-wide hover:bg-slate-800 active:scale-[0.98] transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"><Plus size={18} /> Inserir no Processo</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}