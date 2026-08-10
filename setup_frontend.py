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
    print("Iniciando a configuração estrutural do Frontend (React)...")
    
    frontend_dir = Path("frontend")
    src_dir = frontend_dir / "src"
    
    if not frontend_dir.exists():
        print("Erro: A pasta 'frontend' não foi encontrada. Rode este script na raiz do projeto.")
        return

    # 1. Instalar dependências faltantes (Axios, React Router e Ícones)
    print("\n📦 Instalando bibliotecas no frontend...")
    run_cmd("npm install axios react-router-dom lucide-react", cwd=frontend_dir)

    # 2. Criar estrutura de pastas
    print("\n📂 Criando estrutura de pastas...")
    (src_dir / "pages").mkdir(exist_ok=True)
    (src_dir / "components").mkdir(exist_ok=True)
    (src_dir / "services").mkdir(exist_ok=True)

    # 3. Configurar a conexão com a API (Axios)
    api_ts_content = """import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3333/api', // Lembre-se de mudar a porta se seu backend estiver em outra
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@SaasAuth:token');
  
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});
"""
    write_file(src_dir / "services" / "api.ts", api_ts_content)

    # 4. Limpar o App.tsx e configurar as Rotas
    app_tsx_content = """import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Componentes falsos temporários para o React não quebrar
const Login = () => <h1 style={{ textAlign: 'center', marginTop: '50px' }}>Tela de Login</h1>;
const Dashboard = () => <h1 style={{ textAlign: 'center', marginTop: '50px' }}>Dashboard: Captura de Comprovantes</h1>;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Futuramente vamos proteger esta rota validando o Token */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Redireciona qualquer rota não encontrada para o Login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
"""
    write_file(src_dir / "App.tsx", app_tsx_content)

    # 5. Limpar os estilos do Vite (index.css)
    index_css_content = """* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f3f4f6;
  color: #1f2937;
  -webkit-font-smoothing: antialiased;
}

button {
  cursor: pointer;
}
"""
    write_file(src_dir / "index.css", index_css_content)

    # 6. Remover App.css (não precisaremos mais dele)
    app_css = src_dir / "App.css"
    if app_css.exists():
        app_css.unlink()
        print(f"🗑️ Removido: {app_css}")

    print("\n===================================================")
    print("✨ Frontend preparado com sucesso!")
    print("Agora você tem um roteador configurado e uma base limpa.")
    print("Para ver o resultado, abra um terminal, entre na pasta frontend e rode: npm run dev")
    print("===================================================")

if __name__ == "__main__":
    main()