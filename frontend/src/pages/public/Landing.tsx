import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, ArrowRight, CheckCircle2, 
  Smartphone, Server, FileSearch, Lock, 
  XCircle, Activity, ChevronRight, Send
} from 'lucide-react';

export function Landing() {
  // 👇 Estados do Formulário de Contato
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [isWhatsapp, setIsWhatsapp] = useState(true); // Já vem marcado por padrão
  
  const [loadingContato, setLoadingContato] = useState(false);
  const [msgContato, setMsgContato] = useState({ tipo: '', texto: '' });

  // 👇 Função para lidar com o envio do formulário
  const handleContato = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingContato(true);
    setMsgContato({ tipo: '', texto: '' });

    // Aqui simulamos o tempo de envio. 
    // Em seguida, podemos conectar na sua API do backend para disparar o e-mail real!
    setTimeout(() => {
      setMsgContato({ 
        tipo: 'sucesso', 
        texto: 'Mensagem enviada com sucesso! Nossa equipe entrará em contato pelo WhatsApp ou e-mail muito em breve.' 
      });
      setNome('');
      setEmail('');
      setTelefone('');
      setIsWhatsapp(true);
      setLoadingContato(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-200">
      
      {/* NAVBAR */}
      <nav className="fixed w-full bg-white/80 backdrop-blur-md border-b border-slate-200 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={28} className="text-emerald-500" />
            <span className="text-2xl font-black tracking-tight text-slate-900">Comprova.AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 font-semibold text-sm text-slate-600">
            <a href="#solucao" className="hover:text-blue-600 transition-colors">Solução</a>
            <a href="#planos" className="hover:text-blue-600 transition-colors">Planos</a>
            <a href="#faq" className="hover:text-blue-600 transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-bold text-slate-700 hover:text-blue-600 transition-colors">
              Fazer Login
            </Link>
            <a href="#contato" className="hidden sm:flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm">
              Começar Grátis <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </nav>

      {/* 1. HERO SECTION */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 overflow-hidden relative">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-bold tracking-wide mb-6 animate-fade-in-up">
            <ShieldCheck size={16} /> A plataforma definitiva para gestão de filiais
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 mb-8 max-w-4xl mx-auto leading-tight">
            O Fim do Caos: <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500">Centralize e Audite</span> todos os comprovantes.
          </h1>
          <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Diga adeus aos comprovantes perdidos no WhatsApp. Suas filiais enviam recibos pelo celular direto para um painel de auditoria na nuvem, de forma segura e organizada.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#contato" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl text-lg font-bold transition-all shadow-lg shadow-blue-600/30 hover:-translate-y-1">
              Agendar Demonstração
            </a>
            <a href="#solucao" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 px-8 py-4 rounded-xl text-lg font-bold transition-all">
              Conhecer a Plataforma
            </a>
          </div>
          <p className="mt-6 text-sm font-medium text-slate-400">Confiado por +500 filiais em todo o Brasil.</p>
        </div>
      </section>

      {/* 2. SEÇÃO DE PROBLEMAS */}
      <section className="py-24 bg-white border-y border-slate-100" id="problemas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Seu fechamento mensal ainda é uma dor de cabeça?</h2>
            <p className="text-slate-500 text-lg">Caçar fotos borradas em grupos de mensagens e cruzar dados em planilhas faz sua equipe perder tempo e dinheiro.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { titulo: 'Desorganização Extrema', desc: 'Arquivos espalhados por e-mails, pastas locais e celulares pessoais dos funcionários.' },
              { titulo: 'Falta de Rastreabilidade', desc: 'Impossível saber instantaneamente qual recibo pertence a qual processo ou cliente.' },
              { titulo: 'Alto Risco Fiscal', desc: 'Perda de documentos originais e multas por falta de comprovação de despesas e pagamentos.' }
            ].map((item, i) => (
              <div key={i} className="p-8 rounded-3xl bg-red-50/50 border border-red-100 flex flex-col items-center text-center">
                <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
                  <XCircle size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{item.titulo}</h3>
                <p className="text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. A SOLUÇÃO */}
      <section className="py-24" id="solucao">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold tracking-wider uppercase text-sm">A Solução Comprova.AI</span>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2 mb-4">Tudo o que sua Matriz precisa, na palma da mão da Filial.</h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">Desenvolvemos um fluxo de trabalho perfeito entre quem executa na ponta e quem audita no escritório.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
            <div className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow">
              <Smartphone size={40} className="text-blue-500 mb-6" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Captura Ágil no Mobile</h3>
              <p className="text-slate-600 leading-relaxed">O funcionário acessa o sistema pelo celular, preenche o CPF ou Processo, tira a foto e envia. Sem complicação, sem necessidade de baixar apps.</p>
            </div>
            
            <div className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow">
              <Server size={40} className="text-indigo-500 mb-6" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Gestão Multi-Filiais</h3>
              <p className="text-slate-600 leading-relaxed">Acompanhe o volume de envios, as cotas de armazenamento (MB/GB) e o desempenho de cada unidade em tempo real em um único painel.</p>
            </div>

            <div className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow">
              <FileSearch size={40} className="text-emerald-500 mb-6" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Workflow de Auditoria</h3>
              <p className="text-slate-600 leading-relaxed">Painel inteligente para aprovar, rejeitar ou pedir correção de comprovantes com um clique. Saiba exatamente o status de cada lançamento.</p>
            </div>

            <div className="bg-white p-8 md:p-10 rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow">
              <Lock size={40} className="text-amber-500 mb-6" />
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Nuvem Segura e Escalável</h3>
              <p className="text-slate-600 leading-relaxed">Controle rigoroso de limites de disco, isolamento total de dados entre filiais e backup automático dos seus arquivos financeiros na AWS.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRECIFICAÇÃO */}
      <section className="py-24 bg-slate-900 text-white" id="planos">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Planos que crescem com você</h2>
            <p className="text-slate-400 text-lg">Sem taxas escondidas. Cancele quando quiser.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
            
            {/* PLANO STARTER */}
            <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700">
              <h3 className="text-xl font-bold text-slate-300 mb-2">Starter</h3>
              <p className="text-sm text-slate-400 mb-6">Ideal para pequenas redes e escritórios.</p>
              <div className="mb-8">
                <span className="text-4xl font-black">R$ 197</span><span className="text-slate-400">/mês</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['Até 3 Filiais', 'Usuários Ilimitados', '5 GB de Nuvem', 'Suporte por E-mail'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                    <CheckCircle2 size={18} className="text-emerald-400 shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <a href="#contato" className="block text-center w-full py-3.5 rounded-xl border-2 border-slate-600 font-bold hover:bg-slate-700 transition-colors">Assinar Starter</a>
            </div>

            {/* PLANO PRO (DESTAQUE) */}
            <div className="bg-gradient-to-b from-blue-600 to-blue-800 rounded-3xl p-8 border border-blue-500 shadow-2xl shadow-blue-900/50 transform md:-translate-y-4 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-emerald-400 to-emerald-500 text-slate-900 text-xs font-black uppercase tracking-widest py-1.5 px-4 rounded-full">
                Mais Popular
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Pro</h3>
              <p className="text-sm text-blue-200 mb-6">Para operações que exigem controle total.</p>
              <div className="mb-8">
                <span className="text-5xl font-black">R$ 497</span><span className="text-blue-200">/mês</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['Até 15 Filiais', 'Usuários Ilimitados', '20 GB de Nuvem', 'Painel de Auditoria Avançado', 'Suporte Prioritário (WhatsApp)'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-white">
                    <CheckCircle2 size={18} className="text-blue-300 shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <a href="#contato" className="block text-center w-full py-3.5 rounded-xl bg-white text-blue-700 font-bold hover:bg-slate-50 transition-colors shadow-lg shadow-white/10">Assinar Pro</a>
            </div>

            {/* PLANO ENTERPRISE */}
            <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700">
              <h3 className="text-xl font-bold text-slate-300 mb-2">Enterprise</h3>
              <p className="text-sm text-slate-400 mb-6">Infraestrutura dedicada para corporações.</p>
              <div className="mb-8">
                <span className="text-4xl font-black">Sob Medida</span>
              </div>
              <ul className="space-y-4 mb-8">
                {['Filiais Ilimitadas', 'Nuvem Personalizada (+100GB)', 'Logs de Auditoria LGPD', 'Acesso Painel Master'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                    <CheckCircle2 size={18} className="text-emerald-400 shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <a href="#contato" className="block text-center w-full py-3.5 rounded-xl border-2 border-slate-600 font-bold hover:bg-slate-700 transition-colors">Falar com Consultor</a>
            </div>

          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section className="py-24 bg-white" id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Perguntas Frequentes</h2>
          </div>
          <div className="space-y-6">
            {[
              { q: 'O operador da filial precisa instalar algum aplicativo?', a: 'Não! O Comprova.AI funciona direto no navegador do celular. Basta acessar o link, economizando memória e bateria do aparelho da sua equipe.' },
              { q: 'O que acontece se a minha cota de disco encher?', a: 'O sistema avisa o gestor da Matriz quando o espaço atingir 80%. Você pode fazer o upgrade de armazenamento a qualquer momento com um clique no painel.' },
              { q: 'Os dados de uma loja ficam visíveis para a outra?', a: 'De forma alguma. O sistema é Multi-Tenant. Operadores só veem a própria filial. Apenas o Gestor da Matriz tem acesso à visão global.' }
            ].map((faq, i) => (
              <div key={i} className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <ChevronRight size={18} className="text-blue-500" /> {faq.q}
                </h4>
                <p className="text-slate-600 pl-6 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER & FORMULÁRIO DE CONTATO (AQUI ESTÁ O QUE VOCÊ PEDIU) */}
      <footer className="bg-slate-50 border-t border-slate-200 py-20" id="contato">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Pronto para organizar seu financeiro?</h2>
            <p className="text-slate-500 text-lg">Preencha os dados abaixo e nossa equipe entrará em contato para liberar seu acesso.</p>
          </div>

          {/* CAIXA BRANCA DO FORMULÁRIO */}
          <div className="bg-white p-6 sm:p-10 rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-200 mb-16">
            
            {msgContato.texto ? (
              // MENSAGEM DE SUCESSO AO ENVIAR
              <div className="py-8 flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 size={40} className="text-emerald-500" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Tudo certo, {nome.split(' ')[0]}!</h3>
                <p className="text-slate-600 max-w-sm mb-8">{msgContato.texto}</p>
                <button 
                  onClick={() => setMsgContato({tipo: '', texto: ''})} 
                  className="text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  Enviar nova mensagem
                </button>
              </div>
            ) : (
              // OS CAMPOS DO FORMULÁRIO
              <form onSubmit={handleContato} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Nome Completo</label>
                    <input 
                      type="text" required
                      value={nome} onChange={e => setNome(e.target.value)}
                      placeholder="Ex: João da Silva" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">E-mail Corporativo</label>
                    <input 
                      type="email" required
                      value={email} onChange={e => setEmail(e.target.value)}
                      placeholder="joao@empresa.com.br" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Telefone / Celular</label>
                  <input 
                    type="tel" required
                    value={telefone} onChange={e => setTelefone(e.target.value)}
                    placeholder="(00) 00000-0000" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all" 
                  />
                </div>

                <div className="flex items-center gap-3 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <input 
                    type="checkbox" 
                    id="isWhatsapp" 
                    checked={isWhatsapp} 
                    onChange={e => setIsWhatsapp(e.target.checked)} 
                    className="w-5 h-5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500 cursor-pointer" 
                  />
                  <label htmlFor="isWhatsapp" className="text-sm font-semibold text-slate-700 cursor-pointer select-none">
                    Este número também é WhatsApp
                  </label>
                </div>

                <button 
                  type="submit" 
                  disabled={loadingContato} 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {loadingContato ? 'Processando envio...' : (<>Solicitar Contato e Acesso <Send size={18} /></>)}
                </button>

              </form>
            )}
          </div>

          <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Activity size={20} className="text-emerald-500" />
              <span className="text-lg font-black tracking-tight text-slate-900">Comprova.AI</span>
            </div>
            <p className="text-sm text-slate-400">© 2026 Comprova.AI - Todos os direitos reservados.</p>
            <div className="flex gap-4 text-sm font-semibold text-slate-500">
              <Link to="/login" className="hover:text-slate-900">Acesso Restrito</Link>
              <a href="#" className="hover:text-slate-900">Privacidade</a>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}