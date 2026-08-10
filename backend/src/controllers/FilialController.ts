import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';

const prisma = new PrismaClient();

// ==========================================
// CADASTRAR NOVA FILIAL
// ==========================================
export const criarFilial = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    // 👇 Mudamos para 'nome' e removemos o 'endereco' para bater com seu schema
    const { nome, cnpj } = req.body;
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Acesso negado. Matriz não identificada.' });
      return;
    }

    if (!nome || !cnpj) {
      res.status(400).json({ error: 'Nome e CNPJ são obrigatórios.' });
      return;
    }

    // Verifica se já não existe outra filial com o mesmo CNPJ no sistema
    const filialExiste = await prisma.filial.findUnique({ where: { cnpj } });
    if (filialExiste) {
      res.status(409).json({ error: 'Já existe uma filial cadastrada com este CNPJ.' });
      return;
    }

    // Cria a filial já amarrada ao ID da Matriz do gestor logado
    const novaFilial = await prisma.filial.create({
      data: {
        nome, // <-- Passando apenas 'nome'
        cnpj,
        matrizId
      }
    });

    res.status(201).json(novaFilial);
  } catch (error) {
    console.error('Erro ao criar filial:', error);
    res.status(500).json({ error: 'Erro interno ao cadastrar filial.' });
  }
};
// ==========================================
// LISTAR AS FILIAIS DA MATRIZ
// ==========================================
export const listarFiliais = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Acesso negado. Matriz não identificada.' });
      return;
    }

    const filiais = await prisma.filial.findMany({
      where: { matrizId },
      orderBy: { createdAt: 'desc' } // Traz as mais novas primeiro
    });

    res.json(filiais);
  } catch (error) {
    console.error('Erro ao listar filiais:', error);
    res.status(500).json({ error: 'Erro interno ao buscar filiais.' });
  }
};