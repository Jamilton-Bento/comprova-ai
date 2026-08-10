import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Scale, CheckCircle2, ArrowRight } from 'lucide-react';

export function TermosDeUso() {
  const [aceito, setAceito] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAceitar = async () => {
    if (!aceito) return;
    setLoading(true);

    try {
      await api.post('/usuarios/termos');
      
      // Atualiza o local storage para refletir que ele aceitou
      const userStr = localStorage.getItem('@SaasAuth:user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.termosAceitos = true;
        localStorage.setItem('@SaasAuth:user', JSON.stringify(user));
        
        // Redireciona para o painel correto
        if (user.role === 'SUPER_ADMIN') navigate('/admin');
        else if (!user.filialId) navigate('/matriz');
        else navigate('/dashboard');
      }
    } catch (error) {
      alert('Ocorreu um erro ao registrar seu aceite. Tente novamente.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-12 px-4 sm:px-6 flex justify-center">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col h-[85vh]">
        
        {/* CABEÇALHO */}
        <div className="p-6 bg-slate-900 text-white flex items-center gap-4 shrink-0">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
            <Scale size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Termos de Uso e Licença SaaS</h1>
            <p className="text-sm text-slate-400">Atualizado em 24 de Julho de 2026</p>
          </div>
        </div>

        {/* TEXTO DO CONTRATO COM SCROLL */}
        <div className="p-8 flex-1 overflow-y-auto text-sm text-slate-600 space-y-6 leading-relaxed bg-slate-50/50">
          <p><strong>BEM-VINDO AO COMPROVA.AI.</strong> Leia atentamente o contrato abaixo antes de prosseguir.</p>
          
          <h3 className="font-bold text-slate-900 text-base">CLÁUSULA 1ª – DO OBJETO</h3>
          <p>1.1. O presente contrato tem como objeto a concessão de licença de uso, em caráter não exclusivo, intransferível e temporário, do software Comprova.AI.</p>
          
          <h3 className="font-bold text-slate-900 text-base">CLÁUSULA 2ª – DA RESPONSABILIDADE</h3>
          <p>2.1. A CONTRATANTE atua como administradora principal e tem total autonomia para gerenciar seus funcionários.<br/>
          2.2. A CONTRATANTE declara expressamente que é a única e exclusiva responsável por todas as ações, inserção de dados e captura de imagens realizados pelos usuários cadastrados sob o seu CNPJ.</p>

          <h3 className="font-bold text-slate-900 text-base">CLÁUSULA 3ª – DA PRIVACIDADE E DADOS (LGPD)</h3>
          <p>3.1. As partes comprometem-se a cumprir rigorosamente as diretrizes da Lei nº 13.709/2018 (LGPD).<br/>
          3.2. A CONTRATADA não compartilhará, venderá ou utilizará os dados, recibos ou documentos inseridos no sistema para qualquer outra finalidade que não seja a prestação do serviço contratado.</p>
          
          <h3 className="font-bold text-slate-900 text-base">CLÁUSULA 4ª – DA INADIMPLÊNCIA E SUSPENSÃO</h3>
          <p>4.1. Em caso de atraso no pagamento, a CONTRATADA reserva-se o direito de suspender temporariamente o acesso ao sistema para todas as filiais e matriz da CONTRATANTE.</p>

          <p className="text-xs text-slate-400 mt-8 pt-4 border-t border-slate-200">
            * Seu Endereço de IP e horário de aceite serão registrados em nossos servidores como forma de assinatura digital válida e amparada legalmente.
          </p>
        </div>

        {/* ÁREA DE ACEITE */}
        <div className="p-6 bg-white border-t border-slate-200 shrink-0">
          <label className="flex items-start gap-3 cursor-pointer p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-colors">
            <input 
              type="checkbox" 
              checked={aceito}
              onChange={(e) => setAceito(e.target.checked)}
              className="mt-1 w-5 h-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-sm font-semibold text-slate-700 select-none">
              Declaro que li, compreendi e concordo integralmente com os Termos de Uso, as Políticas de Privacidade e o Contrato de Licença (SaaS) do Comprova.AI.
            </span>
          </label>

          <button 
            onClick={handleAceitar}
            disabled={!aceito || loading}
            className="mt-4 w-full h-14 bg-blue-600 text-white rounded-xl font-bold text-base hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Registrando Assinatura...' : (<><CheckCircle2 size={20}/> Concordar e Acessar Sistema</>)}
          </button>
        </div>

      </div>
    </div>
  );
}