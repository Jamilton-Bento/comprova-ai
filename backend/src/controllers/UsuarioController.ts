import { Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';

const prisma = new PrismaClient();

// ==========================================
// CADASTRAR NOVO OPERADOR
// ==========================================
export const criarOperador = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, filialId } = req.body;
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Acesso negado. Matriz não identificada.' });
      return;
    }

    if (!name || !email || !password || !filialId) {
      res.status(400).json({ error: 'Nome, e-mail, senha e a filial são obrigatórios.' });
      return;
    }

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      res.status(409).json({ error: 'Este e-mail já está cadastrado no sistema.' });
      return;
    }

    const filialValida = await prisma.filial.findFirst({
      where: { id: filialId, matrizId }
    });

    if (!filialValida) {
      res.status(404).json({ error: 'Filial não encontrada ou não pertence a esta matriz.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const novoOperador = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'FILIAL_OPERADOR',
        status: 'ATIVO', // 👈 Nasce ativo por padrão
        matrizId,
        filialId
      }
    });

    res.status(201).json({
      id: novoOperador.id,
      name: novoOperador.name,
      email: novoOperador.email,
      status: novoOperador.status,
      filialId: novoOperador.filialId
    });
  } catch (error) {
    console.error('Erro ao criar operador:', error);
    res.status(500).json({ error: 'Erro interno ao cadastrar funcionário.' });
  }
};

// ==========================================
// LISTAR TODOS OS OPERADORES
// ==========================================
export const listarOperadores = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Acesso negado. Matriz não identificada.' });
      return;
    }

    const operadores = await prisma.user.findMany({
      where: { 
        matrizId,
        filialId: { not: null } 
      },
      orderBy: { createdAt: 'desc' },
      include: {
        filial: { select: { nome: true } }
      }
    });

    res.json(operadores);
  } catch (error) {
    console.error('Erro ao listar operadores:', error);
    res.status(500).json({ error: 'Erro interno ao buscar equipe.' });
  }
};

// ==========================================
// ATUALIZAR / BLOQUEAR OPERADOR
// ==========================================
export const atualizarOperador = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { name, email, password, filialId, status } = req.body; // 👈 Status recebido do frontend
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Acesso negado. Matriz não identificada.' });
      return;
    }

    const operadorExistente = await prisma.user.findFirst({
      where: { id, matrizId }
    });

    if (!operadorExistente) {
      res.status(404).json({ error: 'Operador não encontrado ou acesso negado.' });
      return;
    }

    let passwordHash = operadorExistente.passwordHash;
    if (password && password.trim() !== '') {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const operadorAtualizado = await prisma.user.update({
      where: { id },
      data: {
        name: name || operadorExistente.name,
        email: email || operadorExistente.email,
        filialId: filialId || operadorExistente.filialId,
        status: status || operadorExistente.status, // 👈 Atualiza o status
        passwordHash
      }
    });

    res.json({
      id: operadorAtualizado.id,
      name: operadorAtualizado.name,
      email: operadorAtualizado.email,
      status: operadorAtualizado.status,
      filialId: operadorAtualizado.filialId
    });
  } catch (error) {
    console.error('Erro ao atualizar operador:', error);
    res.status(500).json({ error: 'Erro interno ao atualizar operador.' });
  }
};