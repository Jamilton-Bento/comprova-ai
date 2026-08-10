import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from './pages/public/Landing';
import { Login } from './pages/auth/Login';
import { TermosDeUso } from './pages/auth/TermosDeUso'; 
import { SuperAdminDashboard } from './pages/admin/SuperAdminDashboard';
import { AuditoriaTermos } from './pages/admin/AuditoriaTermos'; 
import { UsuariosGlobais } from './pages/admin/UsuariosGlobais'; // 👈 1. IMPORT DA TELA GLOBAL AQUI
import { Dashboard } from './pages/operador/Dashboard';
import { MeusComprovantes } from './pages/operador/MeusComprovantes';

// Componentes da Matriz / Gestor
import { MatrizLayout } from './components/layout/MatrizLayout';
import { PainelMatriz } from './pages/gestor/PainelMatriz';
import { FiliaisMatriz } from './pages/gestor/FiliaisMatriz';
import { EquipeMatriz } from './pages/gestor/EquipeMatriz';
import { AuditoriaGeral } from './pages/gestor/AuditoriaGeral';

// Componentes do Operador
import { OperadorLayout } from './components/layout/OperadorLayout';

// Componentes do Super Admin (Master)
import { MasterLayout } from './components/layout/MasterLayout';

// 🛡️ Import do Guardião de Rotas
import { RequireAuth } from './components/layout/RequireAuth';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ROTAS PÚBLICAS */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        
        {/* ROTA DA PÁGINA DE TERMOS (Livre da catraca) */}
        <Route path="/termos" element={<TermosDeUso />} />

        {/* 🔒 ROTAS DO OPERADOR ENCAPSULADAS PELO OPERADOR LAYOUT (Protegidas) */}
        <Route element={<RequireAuth allowedRoles={['OPERADOR', 'GESTOR']} />}>
          <Route element={<OperadorLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/comprovantes" element={<MeusComprovantes />} />
          </Route>
        </Route>

        {/* 👑 ROTAS DO SUPER ADMIN ENCAPSULADAS PELO MASTER LAYOUT (Protegidas) */}
        <Route element={<RequireAuth allowedRoles={['SUPER_ADMIN']} />}>
          <Route element={<MasterLayout />}>
            <Route path="/admin" element={<SuperAdminDashboard />} />
            <Route path="/admin/auditoria-termos" element={<AuditoriaTermos />} />
            {/* 👇 2. ROTA DE USUÁRIOS GLOBAIS ADICIONADA AQUI 👇 */}
            <Route path="/admin/usuarios" element={<UsuariosGlobais />} />
          </Route>
        </Route>

        {/* 🏢 ROTAS DO GESTOR ENCAPSULADAS PELO MATRIZ LAYOUT (Protegidas) */}
        <Route element={<RequireAuth allowedRoles={['GESTOR']} />}>
          <Route element={<MatrizLayout />}>
            <Route path="/matriz" element={<PainelMatriz />} /> 
            <Route path="/filiais" element={<FiliaisMatriz />} />
            <Route path="/equipe" element={<EquipeMatriz />} />
            <Route path="/auditoria" element={<AuditoriaGeral />} />
          </Route>
        </Route>

        {/* Rota padrão (Fallback) - Redireciona para a Landing Page caso digitem uma URL que não existe */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;