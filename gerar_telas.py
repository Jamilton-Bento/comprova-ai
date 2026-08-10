import os
import subprocess
from pathlib import Path

def write_file(path: Path, content: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding='utf-8')
    print(f"✅ Criado/Atualizado: {path}")

def main():
    print("Gerando as telas do Frontend...")
    
    frontend_dir = Path("frontend")
    src_dir = frontend_dir / "src"
    pages_dir = src_dir / "pages"
    
    if not frontend_dir.exists():
        print("Erro: Pasta 'frontend' não encontrada.")
        return

    # 1. Tela de Login (Login.tsx)
    login_tsx = """import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Lock, Mail } from 'lucide-react';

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
      
      // Salva o token para as próximas requisições
      localStorage.setItem('@SaasAuth:token', response.data.accessToken);
      
      // Redireciona para a tela de captura
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao conectar com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-center">
      <div className="card login-card">
        <h1 className="title">Acesso ao Sistema</h1>
        <p className="subtitle">Faça login para enviar comprovantes</p>
        
        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <Mail className="input-icon" size={20} />
            <input 
              type="email" 
              placeholder="Seu e-mail" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <Lock className="input-icon" size={20} />
            <input 
              type="password" 
              placeholder="Sua senha" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
"""
    write_file(pages_dir / "Login.tsx", login_tsx)

    # 2. Tela de Dashboard (Dashboard.tsx)
    dashboard_tsx = """import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Camera, LogOut, UploadCloud } from 'lucide-react';

export function Dashboard() {
  const [nomeCliente, setNomeCliente] = useState('');
  const [numeroProcesso, setNumeroProcesso] = useState('');
  const [foto, setFoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('@SaasAuth:token');
    navigate('/login');
  };

  const handleEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foto) {
      setMensagem('Por favor, tire a foto do comprovante.');
      return;
    }

    setLoading(true);
    setMensagem('');

    try {
      // Aqui, futuramente enviaremos a foto física (FormData).
      // Por enquanto, enviamos a URL temporária para testar a rota do Prisma.
      await api.post('/comprovantes', {
        nomeCliente,
        numeroProcesso,
        urlComprovante: 'https://exemplo.com/foto_pendente_upload.jpg'
      });

      setMensagem('Comprovante enviado com sucesso!');
      setNomeCliente('');
      setNumeroProcesso('');
      setFoto(null);
    } catch (err) {
      setMensagem('Erro ao enviar comprovante. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="header">
        <h2>Envio de Comprovante</h2>
        <button onClick={handleLogout} className="btn-logout">
          <LogOut size={20} /> Sair
        </button>
      </header>

      <main className="main-content">
        <form onSubmit={handleEnvio} className="card form-card">
          
          {mensagem && (
            <div className={mensagem.includes('Erro') ? 'error-box' : 'success-box'}>
              {mensagem}
            </div>
          )}

          <div className="input-group">
            <label>Nome do Cliente</label>
            <input 
              type="text" 
              placeholder="Ex: João Silva" 
              value={nomeCliente}
              onChange={(e) => setNomeCliente(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <label>Número do Processo</label>
            <input 
              type="text" 
              placeholder="Ex: 2026-00123" 
              value={numeroProcesso}
              onChange={(e) => setNumeroProcesso(e.target.value)}
              required 
            />
          </div>

          <div className="upload-box">
            {/* O capture="environment" abre a câmera traseira do celular */}
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              id="cameraInput"
              onChange={(e) => setFoto(e.target.files?.[0] || null)}
              className="hidden-input"
            />
            <label htmlFor="cameraInput" className="btn-camera">
              <Camera size={24} />
              {foto ? 'Foto Capturada (Clique para trocar)' : 'Tirar Foto do Comprovante'}
            </label>
            {foto && <p className="file-name">{foto.name}</p>}
          </div>

          <button type="submit" className="btn-primary" disabled={loading || !foto}>
            <UploadCloud size={20} />
            {loading ? 'Enviando...' : 'Salvar e Anexar'}
          </button>
        </form>
      </main>
    </div>
  );
}
"""
    write_file(pages_dir / "Dashboard.tsx", dashboard_tsx)

    # 3. Atualizar o App.tsx para usar as rotas de verdade
    app_tsx = """import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
"""
    write_file(src_dir / "App.tsx", app_tsx)

    # 4. Adicionar CSS limpo e responsivo para as telas
    css = """* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: system-ui, sans-serif;
  background-color: #f3f4f6;
  color: #1f2937;
}
.container-center {
  display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px;
}
.card {
  background: white; border-radius: 12px; padding: 32px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); width: 100%; max-width: 400px;
}
.title { font-size: 24px; font-weight: bold; text-align: center; margin-bottom: 8px; }
.subtitle { color: #6b7280; text-align: center; margin-bottom: 24px; font-size: 14px; }
.input-group { position: relative; margin-bottom: 16px; display: flex; flex-direction: column; }
.input-group label { margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #374151; }
.input-icon { position: absolute; left: 12px; top: 12px; color: #9ca3af; }
.input-group input {
  width: 100%; padding: 12px 12px 12px 40px; border: 1px solid #d1d5db; border-radius: 8px;
  font-size: 16px; outline: none; transition: border-color 0.2s;
}
.input-group input:focus { border-color: #3b82f6; }
.form-card .input-group input { padding-left: 12px; } /* Dashboard inputs don't have icons */
.btn-primary {
  width: 100%; background: #3b82f6; color: white; border: none; padding: 12px; border-radius: 8px;
  font-size: 16px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px;
}
.btn-primary:hover { background: #2563eb; }
.btn-primary:disabled { background: #9ca3af; cursor: not-allowed; }
.error-box { background: #fee2e2; color: #dc2626; padding: 12px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; text-align: center;}
.success-box { background: #dcfce3; color: #16a34a; padding: 12px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; text-align: center;}
.dashboard-container { min-height: 100vh; display: flex; flex-direction: column; }
.header { background: white; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.btn-logout { background: none; border: none; color: #dc2626; display: flex; align-items: center; gap: 8px; font-weight: 600; }
.main-content { padding: 24px; display: flex; justify-content: center; }
.upload-box { margin-bottom: 24px; text-align: center; }
.hidden-input { display: none; }
.btn-camera {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  background: #f3f4f6; border: 2px dashed #9ca3af; padding: 32px 16px; border-radius: 12px;
  color: #4b5563; font-weight: 500; cursor: pointer; transition: background 0.2s;
}
.btn-camera:hover { background: #e5e7eb; }
.file-name { margin-top: 8px; font-size: 14px; color: #10b981; font-weight: 600; }
"""
    write_file(src_dir / "index.css", css)
    print("✨ Telas prontas!")

if __name__ == "__main__":
    main()