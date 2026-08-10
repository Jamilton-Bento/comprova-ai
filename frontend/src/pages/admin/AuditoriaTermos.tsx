import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { ShieldCheck, Search, Clock, FileSignature, XCircle } from 'lucide-react';

export function AuditoriaTermos() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');

  useEffect(() => {
    carregarAuditoria();
  }, []);

  const carregarAuditoria = async () => {
    try {
      const res = await api.get('/super-admin/auditoria-termos');
      setUsuarios(res.data);
    } catch (error) {
      console.error('Erro ao carregar auditoria:', error);
    } finally {
      setLoading(false);
    }
  };

  const usuariosFiltrados = usuarios.filter(u => 
    u.name?.toLowerCase().includes(busca.toLowerCase()) ||
    u.email?.toLowerCase().includes(busca.toLowerCase()) ||
    u.matriz?.nomeFantasia?.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto space-y-6">
      
      {/* CABEÇALHO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileSignature className="text-blue-600" size={28} /> Auditoria de Contratos (LGPD)
          </h3>
          <p className="text-slate-500 text-sm mt-1">Registro de aceite dos Termos de Uso e Políticas de Privacidade.</p>
        </div>
      </div>

      {/* BARRA DE PESQUISA */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-3.5 text-slate-400" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, e-mail ou empresa..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 shadow-sm text-sm"
        />
      </div>

      {/* TABELA DE AUDITORIA */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        {loading ? (
          <div className="p-12 text-center text-slate-500 animate-pulse">Carregando registros...</div>
        ) : usuariosFiltrados.length === 0 ? (
          <div className="p-12 text-center text-slate-500">Nenhum registro encontrado.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">Usuário / Empresa</th>
                  <th className="px-6 py-4">Perfil</th>
                  <th className="px-6 py-4">Status do Contrato</th>
                  <th className="px-6 py-4">Data e Hora (Timestamp)</th>
                  <th className="px-6 py-4">Endereço IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {usuariosFiltrados.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                      {u.matriz?.nomeFantasia && (
                        <p className="text-xs font-semibold text-blue-600 mt-0.5">{u.matriz.nomeFantasia}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-bold">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {u.termosAceitos ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                          <ShieldCheck size={14} /> Assinado (v{u.termosVersao})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                          <XCircle size={14} /> Pendente
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {u.termosAceitosEm ? (
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className="text-slate-400" />
                          {new Date(u.termosAceitosEm).toLocaleString('pt-BR')}
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {u.termosIp || '-'}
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