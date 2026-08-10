import os
import subprocess
from pathlib import Path

def run_cmd(cmd, cwd=None):
    print(f"Executando: {cmd}")
    subprocess.run(cmd, shell=True, check=True, cwd=cwd)

def write_file(path: Path, content: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding='utf-8')
    print(f"✅ Atualizado: {path}")

def main():
    print("Iniciando a instalação do Tailwind CSS e refatoração visual...")
    
    frontend_dir = Path("frontend")
    src_dir = frontend_dir / "src"
    pages_dir = src_dir / "pages"
    
    if not frontend_dir.exists():
        print("Erro: A pasta 'frontend' não foi encontrada. Rode na raiz do projeto.")
        return

    # 1. Instalar Tailwind e suas dependências
    print("\n📦 Instalando Tailwind CSS...")
    run_cmd("npm install -D tailwindcss postcss autoprefixer", cwd=frontend_dir)
    run_cmd("npx tailwindcss init -p", cwd=frontend_dir)

    # 2. Configurar o tailwind.config.js
    tailwind_config = """/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
"""
    write_file(frontend_dir / "tailwind.config.js", tailwind_config)

    # 3. Atualizar o index.css com as diretivas do Tailwind
    index_css = """@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-gray-50 text-gray-900 antialiased;
  }
}
"""
    write_file(src_dir / "index.css", index_css)

    # 4. Refatorar Tela de Login (Design Responsivo Premium)
    login_tsx = """import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Lock, Mail, AlertCircle } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('@SaasAuth:token', response.data.accessToken);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-gray-100">
        
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Comprova.AI</h1>
          <p className="text-sm text-gray-500 mt-2">Acesse o portal do operador</p>
        </div>
        
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-center gap-3">
            <AlertCircle className="text-red-500 w-5 h-5" />
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">E-mail</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input 
                type="email" 
                placeholder="admin@sistema.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow text-gray-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Senha</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow text-gray-900"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Autenticando...' : 'Entrar no Sistema'}
          </button>
        </form>
      </div>
    </div>
  );
}
"""
    write_file(pages_dir / "Login.tsx", login_tsx)

    # 5. Refatorar Tela de Dashboard (Responsivo: Grid no Desktop, Lista no Mobile)
    dashboard_tsx = """import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Camera, FileUp, LogOut, UploadCloud, CheckCircle2, AlertCircle } from 'lucide-react';

export function Dashboard() {
  const [nomeCliente, setNomeCliente] = useState('');
  const [cpfCliente, setCpfCliente] = useState('');
  const [numeroProcesso, setNumeroProcesso] = useState('');
  const [valor, setValor] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('@SaasAuth:token');
    navigate('/login');
  };

  const handleEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!arquivo) {
      setMensagem({ tipo: 'erro', texto: 'Por favor, anexe ou tire a foto do comprovante.' });
      return;
    }

    setLoading(true);
    setMensagem({ tipo: '', texto: '' });

    try {
      await api.post('/comprovantes', {
        nomeCliente,
        cpfCliente,
        numeroProcesso,
        valor,
        urlComprovante: 'https://exemplo.com/foto_pendente_upload.jpg'
      });

      setMensagem({ tipo: 'sucesso', texto: 'Comprovante processado e anexado com sucesso!' });
      setNomeCliente(''); setCpfCliente(''); setNumeroProcesso(''); setValor(''); setArquivo(null);
    } catch (err) {
      setMensagem({ tipo: 'erro', texto: 'Falha na comunicação com o servidor. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      
      {/* Topbar Navbar */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">Comprova.AI <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded ml-2">Operador</span></h1>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-red-600 transition-colors">
            <LogOut size={18} /> <span className="hidden sm:inline">Sair do Sistema</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          
          <div className="px-6 py-5 border-b border-gray-200 bg-gray-50/50">
            <h2 className="text-lg font-semibold text-gray-800">Novo Lançamento</h2>
            <p className="text-sm text-gray-500 mt-1">Preencha os dados do cliente e anexe o comprovante fiscal.</p>
          </div>

          <div className="p-6">
            {mensagem.texto && (
              <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${mensagem.tipo === 'erro' ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
                {mensagem.tipo === 'erro' ? <AlertCircle className="text-red-600" /> : <CheckCircle2 className="text-green-600" />}
                <p className={`text-sm font-medium ${mensagem.tipo === 'erro' ? 'text-red-800' : 'text-green-800'}`}>{mensagem.texto}</p>
              </div>
            )}

            <form onSubmit={handleEnvio} className="space-y-6">
              
              {/* Grid Responsivo: 1 coluna no celular, 2 colunas no desktop */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-gray-700">Nome do Cliente</label>
                  <input type="text" placeholder="Ex: João da Silva" value={nomeCliente} onChange={(e) => setNomeCliente(e.target.value)} required 
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition" />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-gray-700">CPF do Cliente</label>
                  <input type="text" placeholder="000.000.000-00" value={cpfCliente} onChange={(e) => setCpfCliente(e.target.value)} required 
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition" />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-gray-700">Nº do Processo</label>
                  <input type="text" placeholder="2026-00123" value={numeroProcesso} onChange={(e) => setNumeroProcesso(e.target.value)} required 
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition" />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-gray-700">Valor (R$)</label>
                  <input type="text" placeholder="1.500,00" value={valor} onChange={(e) => setValor(e.target.value)} required 
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition" />
                </div>
              </div>

              {/* Área de Upload Ocupando a Largura Total */}
              <div className="pt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Anexar Documento</label>
                <div className="relative">
                  <input type="file" accept="image/*,application/pdf" id="arquivoInput" onChange={(e) => setArquivo(e.target.files?.[0] || null)} className="hidden" />
                  
                  <label htmlFor="arquivoInput" 
                    className={`flex flex-col items-center justify-center w-full h-40 px-4 transition bg-gray-50 border-2 border-dashed rounded-xl cursor-pointer hover:bg-gray-100 ${arquivo ? 'border-blue-400 bg-blue-50/30' : 'border-gray-300'}`}>
                    
                    {arquivo ? (
                      <div className="flex flex-col items-center text-blue-600">
                        <FileUp size={40} className="mb-2" />
                        <span className="font-semibold text-sm">Documento Selecionado</span>
                        <span className="text-xs text-blue-500 mt-1 truncate max-w-[200px] sm:max-w-xs">{arquivo.name}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-gray-500">
                        <Camera size={40} className="mb-2 text-gray-400" />
                        <span className="font-semibold text-sm">Tirar Foto ou Escolher Arquivo</span>
                        <span className="text-xs mt-1">Suporta JPG, PNG ou PDF</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button type="submit" disabled={loading || !arquivo}
                  className="w-full sm:w-auto sm:ml-auto flex items-center justify-center gap-2 py-3 px-8 text-sm font-bold text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-60 disabled:cursor-not-allowed transition-all">
                  <UploadCloud size={20} />
                  {loading ? 'Enviando ao servidor...' : 'Salvar Comprovante'}
                </button>
              </div>

            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
"""
    write_file(pages_dir / "Dashboard.tsx", dashboard_tsx)

    print("\n===================================================")
    print("✨ Layout Responsivo Premium aplicado com sucesso!")
    print("===================================================")

if __name__ == "__main__":
    main()