import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Users, Search, Trash2, ShieldCheck, Lock, Unlock } from 'lucide-react';

export function UsuariosGlobais() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');

  const carregarUsuarios = async () => {
    try {
      const res = await api.get('/super-admin/usuarios');
      setUsuarios(res.data);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const handleDeletarUsuario = async (id: string, nome: string, role: string) => {
    if (role === 'SUPER_ADMIN') {
      alert('Você não pode deletar a conta de um Super Admin por aqui.');
      return;
    }

    const confirmar = window.confirm(
      `⚠️ ATENÇÃO EXTREMA:\n\nTem certeza que deseja DELETAR permanentemente o usuário "${nome}"?\nEsta ação apagará o acesso dele do banco de dados e não poderá ser desfeita.`
    );
    
    if (!confirmar) return;

    try {
      await api.delete(`/super-admin/usuarios/${id}`);
      alert('Usuário deletado permanentemente do sistema!');
      carregarUsuarios();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Erro ao deletar usuário. Verifique se ele possui dependências no sistema.');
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
            <Users className="text-blue-600" size={28} /> Gestão Global de Usuários
          </h3>
          <p className="text-slate-500 text-sm mt-1">Visão completa e controle absoluto de todos os acessos do sistema.</p>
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

      {/* TABELA DE USUÁRIOS */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 animate-pulse">Carregando base de dados...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">Usuário / Email</th>
                  <th className="px-6 py-4">Empresa (Matriz)</th>
                  <th className="px-6 py-4">Perfil</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Ação Perigosa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {usuariosFiltrados.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <p className={`font-bold ${u.status === 'INATIVO' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-700">{u.matriz?.nomeFantasia || 'Comprova.AI (Master)'}</p>
                      {u.filial?.nome && <p className="text-xs text-slate-500 mt-0.5">Filial: {u.filial.nome}</p>}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider">
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {u.role === 'SUPER_ADMIN' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                          <ShieldCheck size={12} /> Protegido
                        </span>
                      ) : u.status === 'INATIVO' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                          <Lock size={12} /> Inativo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                          <Unlock size={12} /> Ativo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.role !== 'SUPER_ADMIN' && (
                        <button
                          onClick={() => handleDeletarUsuario(u.id, u.name, u.role)}
                          className="p-2 text-slate-400 hover:text-white hover:bg-red-600 rounded-lg transition-colors outline-none inline-flex items-center gap-2"
                          title="Excluir Permanentemente"
                        >
                          <Trash2 size={18} />
                        </button>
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