import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    role: string;
    matrizId?: string | null;
    filialId?: string | null;
  };
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: 'Token de acesso não fornecido.' });
    return;
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res.status(401).json({ error: 'Formato de token inválido. Use o padrão Bearer.' });
    return;
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      userId: string;
      role: string;
      matrizId?: string | null;
      filialId?: string | null;
    };

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
      matrizId: decoded.matrizId,
      filialId: decoded.filialId,
    };

    return next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido ou expirado.' });
    return;
  }
};

// ==========================================
// 🛡️ MIDDLEWARE DE AUTORIZAÇÃO (APENAS GESTOR)
// ==========================================
export const apenasGestor = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  // Se o usuário tiver um filialId amarrado na sessão dele, ele é Operador.
  if (req.user?.filialId) {
    res.status(403).json({ 
      error: 'Acesso negado. Apenas gestores da matriz têm permissão para esta ação.' 
    });
    return;
  }
  
  // Se chegou até aqui, o filialId é null/undefined (ou seja, é um Gestor da Matriz)
  next();
};

// ==========================================
// 👑 MIDDLEWARE DE AUTORIZAÇÃO (APENAS SUPER ADMIN)
// ==========================================
export const apenasSuperAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.user?.role !== 'SUPER_ADMIN') {
    res.status(403).json({ 
      error: 'Acesso negado. Apenas o Administrador Geral do Sistema (Super Admin) tem permissão.' 
    });
    return;
  }

  next();
};