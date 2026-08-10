import { Router } from 'express';
import { getHealthCheck } from '../controllers/AppController';
import {
  register,
  login,
  refreshToken,
  logout,
  forgotPassword,
  changePassword,
  aceitarTermos // 👈 1. NOVA IMPORTAÇÃO AQUI
} from '../controllers/AuthController';
import { 
  criarComprovante, 
  listarComprovantes,
  atualizarStatusComprovante,
  editarComprovante
} from '../controllers/ComprovanteController';
import { getEstatisticasMatriz, getComprovantesMatriz } from '../controllers/MatrizController';

// CONTROLLERS DE FILIAIS E EQUIPE
import { criarFilial, listarFiliais } from '../controllers/FilialController';
import { criarOperador, listarOperadores, atualizarOperador } from '../controllers/UsuarioController';

// CONTROLLER DO SUPER ADMIN
import { 
  criarMatrizComAdmin, 
  listarTodasMatrizes, 
  alterarStatusMatriz, 
  alterarLimiteArmazenamento,
  impersonarMatriz, listarAuditoriaTermos,deletarUsuario,listarTodosUsuariosGlobais
} from '../controllers/SuperAdminController';

// MIDDLEWARES DE SEGURANÇA
import { authMiddleware, apenasGestor, apenasSuperAdmin } from '../middlewares/auth';
import { uploadConfig } from '../config/upload';

const router = Router();

// ==========================================
// 🔓 ZONA PÚBLICA (Sem verificação de Token)
// ==========================================
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/refresh', refreshToken);
router.post('/auth/logout', logout);
router.post('/auth/forgot-password', forgotPassword);

// ==========================================
// 🛡️ CATRACA DE SEGURANÇA
// ==========================================
// Tudo abaixo desta linha exige token JWT válido
router.use(authMiddleware);

// ==========================================
// 🔒 ZONA PROTEGIDA COMUM
// ==========================================
router.get('/status', getHealthCheck);
router.put('/usuarios/senha', changePassword); 
router.post('/usuarios/termos', aceitarTermos); // 👈 2. ROTA DE ACEITE DOS TERMOS (LGPD)

// ==========================================
// 📄 ROTAS DE COMPROVANTES (Operador e Gestor)
// ==========================================
router.post('/comprovantes', uploadConfig.single('arquivo'), criarComprovante);
router.get('/comprovantes', listarComprovantes);
router.put('/comprovantes/:id', uploadConfig.single('arquivo'), editarComprovante);

// ==========================================
// 🏢 ROTAS DO GESTOR DA MATRIZ
// ==========================================
router.get('/matriz/estatisticas', apenasGestor, getEstatisticasMatriz);
router.get('/matriz/comprovantes', apenasGestor, getComprovantesMatriz);
router.patch('/comprovantes/:id/status', apenasGestor, atualizarStatusComprovante);

// Filiais
router.post('/filiais', apenasGestor, criarFilial);
router.get('/filiais', apenasGestor, listarFiliais);

// Equipe
router.post('/equipe', apenasGestor, criarOperador);
router.get('/equipe', apenasGestor, listarOperadores);
router.put('/equipe/:id', apenasGestor, atualizarOperador);

// ==========================================
// 👑 ZONA MASTER (APENAS SUPER ADMIN / SUPORTE GLOBAL)
// ==========================================
router.post('/super-admin/matrizes', apenasSuperAdmin, criarMatrizComAdmin);
router.get('/super-admin/matrizes', apenasSuperAdmin, listarTodasMatrizes);
router.patch('/super-admin/matrizes/:id/status', apenasSuperAdmin, alterarStatusMatriz);
router.patch('/super-admin/matrizes/:id/armazenamento', apenasSuperAdmin, alterarLimiteArmazenamento);
router.get('/super-admin/auditoria-termos', apenasSuperAdmin, listarAuditoriaTermos);
router.delete('/super-admin/usuarios/:id', apenasSuperAdmin, deletarUsuario);
router.get('/super-admin/usuarios', apenasSuperAdmin, listarTodosUsuariosGlobais);

// 🔑 ROTA DE MODO SUPORTE / IMPERSONATE
router.post('/super-admin/impersonate/:id', apenasSuperAdmin, impersonarMatriz);

export default router;