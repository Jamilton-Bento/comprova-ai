import { Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest } from '../middlewares/auth';

const prisma = new PrismaClient();

// ==========================================
// 1. CRIAR NOVA MATRIZ + USUÁRIO ADMIN DA MATRIZ
// ==========================================
export const criarMatrizComAdmin = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { nomeFantasia, cnpj, nameAdmin, emailAdmin, passwordAdmin, limiteArmazenamentoMB } = req.body;

    if (!nomeFantasia || !cnpj || !nameAdmin || !emailAdmin || !passwordAdmin) {
      res.status(400).json({ error: 'Todos os campos obrigatórios devem ser preenchidos.' });
      return;
    }

    // Verifica se CNPJ ou E-mail já existem
    const matrizExiste = await prisma.matriz.findUnique({ where: { cnpj } });
    if (matrizExiste) {
      res.status(409).json({ error: 'Já existe uma Matriz cadastrada com este CNPJ.' });
      return;
    }

    const emailExiste = await prisma.user.findUnique({ where: { email: emailAdmin } });
    if (emailExiste) {
      res.status(409).json({ error: 'Este e-mail já está em uso por outro usuário.' });
      return;
    }

    const passwordHash = await bcrypt.hash(passwordAdmin, 10);

    // Transação do Prisma: Cria a Matriz e o Administrador na mesma operação
    const resultado = await prisma.$transaction(async (tx) => {
      const novaMatriz = await tx.matriz.create({
        data: {
          nomeFantasia,
          cnpj,
          limiteArmazenamentoMB: limiteArmazenamentoMB || 1024 // 1GB por padrão
        }
      });

      const novoAdmin = await tx.user.create({
        data: {
          name: nameAdmin,
          email: emailAdmin,
          passwordHash,
          role: 'MATRIZ_ADMIN',
          matrizId: novaMatriz.id
        }
      });

      return { matriz: novaMatriz, admin: { id: novoAdmin.id, email: novoAdmin.email } };
    });

    res.status(201).json(resultado);
  } catch (error) {
    console.error('Erro ao criar Matriz:', error);
    res.status(500).json({ error: 'Erro interno ao criar empresa cliente.' });
  }
};

// ==========================================
// 2. LISTAR TODAS AS MATRIZES E CONSUMO
// ==========================================
export const listarTodasMatrizes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const matrizes = await prisma.matriz.findMany({
      include: {
        _count: {
          select: { filiais: true, usuarios: true, comprovantes: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(matrizes);
  } catch (error) {
    console.error('Erro ao listar Matrizes:', error);
    res.status(500).json({ error: 'Erro ao buscar empresas do sistema.' });
  }
};

// ==========================================
// 3. ALTERAR STATUS (SUSPENDER / ATIVAR CLIENTE)
// ==========================================
export const alterarStatusMatriz = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status } = req.body; // 'ATIVO' ou 'SUSPENSO'

    if (!['ATIVO', 'SUSPENSO'].includes(status)) {
      res.status(400).json({ error: 'Status inválido.' });
      return;
    }

    const matrizAtualizada = await prisma.matriz.update({
      where: { id },
      data: { status }
    });

    res.json(matrizAtualizada);
  } catch (error) {
    console.error('Erro ao alterar status da matriz:', error);
    res.status(500).json({ error: 'Erro ao atualizar status da empresa.' });
  }
};

// ==========================================
// 4. ALTERAR LIMITE DE ARMAZENAMENTO (UPGRADE DE PLANO)
// ==========================================
export const alterarLimiteArmazenamento = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { limiteArmazenamentoMB } = req.body;

    if (!limiteArmazenamentoMB || limiteArmazenamentoMB <= 0) {
      res.status(400).json({ error: 'Informe um limite válido em MB.' });
      return;
    }

    const matrizAtualizada = await prisma.matriz.update({
      where: { id },
      data: { limiteArmazenamentoMB }
    });

    res.json(matrizAtualizada);
  } catch (error) {
    console.error('Erro ao alterar limite de armazenamento:', error);
    res.status(500).json({ error: 'Erro ao atualizar cota de disco.' });
  }
};
// ==========================================
// 5. MODO IMPERSONATION (ACESSAR COMO CLIENTE)
// ==========================================
export const impersonarMatriz = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const matrizId = String(req.params.id);

    // 1. Busca a matriz no banco
    const matriz = await prisma.matriz.findUnique({
      where: { id: matrizId },
      include: { usuarios: true }
    });

    if (!matriz) {
      res.status(404).json({ error: 'Matriz não encontrada.' });
      return;
    }

    // 2. Busca o admin da matriz para gerar o token no contexto dele
    const adminMatriz = matriz.usuarios.find(u => u.role === 'MATRIZ_ADMIN') || matriz.usuarios[0];

    if (!adminMatriz) {
      res.status(400).json({ error: 'Esta matriz não possui usuários cadastrados para acesso.' });
      return;
    }

    // 3. Gera um Token JWT com o contexto da Matriz
    const token = jwt.sign(
      {
        userId: adminMatriz.id,
        role: adminMatriz.role,
        matrizId: matriz.id,
        filialId: null,
        isImpersonating: true, // Flag para indicar suporte técnico
        superAdminId: req.user?.userId
      },
      process.env.JWT_SECRET as string,
      { expiresIn: '2h' } // Token temporário de 2 horas
    );

    res.json({
      token,
      user: {
        id: adminMatriz.id,
        name: adminMatriz.name,
        email: adminMatriz.email,
        role: adminMatriz.role,
        matrizId: matriz.id
      },
      matrizNome: matriz.nomeFantasia
    });

  } catch (error) {
    console.error('Erro ao impersonar matriz:', error);
    res.status(500).json({ error: 'Erro ao acessar ambiente do cliente.' });
  }
};
// ==========================================
// ⚖️ AUDITORIA JURÍDICA DOS TERMOS (LGPD)
// ==========================================
export const listarAuditoriaTermos = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const usuarios = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        termosAceitos: true,
        termosAceitosEm: true,
        termosIp: true,
        termosVersao: true,
        matriz: {
          select: { nomeFantasia: true } // Puxa o nome da empresa para ficar fácil de identificar
        }
      },
      orderBy: { termosAceitosEm: 'desc' } // Mostra os aceites mais recentes primeiro
    });

    res.json(usuarios);
  } catch (error) {
    console.error('Erro ao buscar auditoria de termos:', error);
    res.status(500).json({ error: 'Erro interno ao buscar relatórios de termos.' });
  }
};
// ==========================================
// 🚨 ZONA DE PERIGO: DELETAR USUÁRIO FISICAMENTE
// ==========================================
export const deletarUsuario = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    // 🛡️ Proteção 1: Impede que o Super Admin delete a si mesmo acidentalmente
    if (req.user?.userId === id) {
      res.status(403).json({ error: 'Ação negada. Você não pode excluir sua própria conta Master.' });
      return;
    }

    // 🛡️ Proteção 2: Verifica se o usuário existe antes de tentar deletar
    const usuarioExiste = await prisma.user.findUnique({ where: { id } });
    if (!usuarioExiste) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }

    // Executa a exclusão física no banco
    await prisma.user.delete({
      where: { id }
    });

    res.json({ message: 'Usuário deletado permanentemente do sistema.' });
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    // Se o usuário tiver comprovantes atrelados a ele, o Prisma vai bloquear a exclusão para não quebrar o banco.
    res.status(500).json({ error: 'Não foi possível deletar. Verifique se este usuário possui comprovantes ou dependências no sistema.' });
  }
};
// ==========================================
// LISTAR TODOS OS USUÁRIOS GLOBAIS (PAINEL MASTER)
// ==========================================
export const listarTodosUsuariosGlobais = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const usuarios = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        matriz: { select: { nomeFantasia: true } },
        filial: { select: { nome: true } }
      }
    });

    res.json(usuarios);
  } catch (error) {
    console.error('Erro ao listar usuários globais:', error);
    res.status(500).json({ error: 'Erro interno ao buscar usuários do sistema.' });
  }
};