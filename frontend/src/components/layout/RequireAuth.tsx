import { Navigate, Outlet, useLocation } from 'react-router-dom';

interface RequireAuthProps {
  allowedRoles: ('SUPER_ADMIN' | 'GESTOR' | 'OPERADOR')[];
}

export function RequireAuth({ allowedRoles }: RequireAuthProps) {
  const location = useLocation(); // 👈 1. Hook para saber em qual URL o usuário está
  const token = localStorage.getItem('@SaasAuth:token');
  const userStr = localStorage.getItem('@SaasAuth:user');
  
  // ⚠️ Verifica se a flag do Modo Suporte está ativada no navegador
  const isImpersonating = localStorage.getItem('@SaasAuth:isImpersonating') === 'true';

  // 1. Se não estiver logado, chuta para o Login
  if (!token || !userStr) {
    return <Navigate to="/login" replace />;
  }

  const user = JSON.parse(userStr);
  
  // 👇 2. VERIFICAÇÃO JURÍDICA CORRIGIDA: Se NÃO for true, obriga a aceitar! 👇
  if (user.termosAceitos !== true && location.pathname !== '/termos' && !isImpersonating) {
    return <Navigate to="/termos" replace />;
  }
  // 👆 ---------------------------------------------------------------------- 👆

  // Define qual é o papel do usuário logado
  let userRole = 'OPERADOR';
  if (user.role === 'SUPER_ADMIN') {
    userRole = 'SUPER_ADMIN';
  } else if (!user.filialId) {
    userRole = 'GESTOR';
  }

  // 3. Se a rota NÃO permite o papel deste usuário...
  if (!allowedRoles.includes(userRole as any)) {
    
    // 🛡️ A CHAVE MESTRA: Se for Super Admin em Modo Suporte, ignora o bloqueio e deixa passar!
    if (userRole === 'SUPER_ADMIN' && isImpersonating) {
      return <Outlet />;
    }

    // Se não for a exceção acima, aplica a regra rígida de redirecionamento:
    if (userRole === 'SUPER_ADMIN') return <Navigate to="/admin" replace />;
    if (userRole === 'GESTOR') return <Navigate to="/matriz" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  // 4. Se o cargo bater certinho, libera a renderização da tela!
  return <Outlet />;
}