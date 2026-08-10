import os
import subprocess
import json

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# Ajusta para a pasta backend se o script for executado da raiz do projeto
BACKEND_DIR = BASE_DIR if os.path.basename(BASE_DIR) == 'backend' else os.path.join(BASE_DIR, 'backend')

CONTROLLERS_DIR = os.path.join(BACKEND_DIR, 'src', 'controllers')
SUPER_ADMIN_CONTROLLER_PATH = os.path.join(CONTROLLERS_DIR, 'SuperAdminController.ts')

# ------------------------------------------------------------------
# 1. CÓDIGO DO SUPER_ADMIN_CONTROLLER.TS
# ------------------------------------------------------------------
SUPER_ADMIN_CONTROLLER_CODE = """import { Response } from 'express';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';

const prisma = new PrismaClient();

// ==========================================
// 1. CRIAR NOVA MATRIZ + USUÁRIO ADMIN DA MATRIZ
# (Para quando você fechar negócio com um novo cliente)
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
    const { id } = req.params;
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
    const { id } = req.params;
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
"""

# ------------------------------------------------------------------
# 2. CÓDIGO JS TEMPORÁRIO PARA SEED DO SUPER_ADMIN NO BANCO
# ------------------------------------------------------------------
SEED_JS_CODE = """
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@comprova.ai';
  const password = 'AdminSuperSegura123!';
  const name = 'Suporte Técnico Master';

  const userExists = await prisma.user.findUnique({ where: { email } });

  if (userExists) {
    console.log('ℹ️ Usuário Super Admin já existe no banco.');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const superAdmin = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: 'SUPER_ADMIN'
    }
  });

  console.log('----------------------------------------------------');
  console.log('👑 USUÁRIO SUPER_ADMIN CRIADO COM SUCESSO!');
  console.log(`E-mail: ${superAdmin.email}`);
  console.log(`Senha:  ${password}`);
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
"""

def executar_setup():
    print("🚀 Gerando módulo completo do Super Admin...")

    # 1. Garante que a pasta controllers existe
    if not os.path.exists(CONTROLLERS_DIR):
        os.makedirs(CONTROLLERS_DIR)

    # 2. Escreve o SuperAdminController.ts
    with open(SUPER_ADMIN_CONTROLLER_PATH, 'w', encoding='utf-8') as f:
        f.write(SUPER_ADMIN_CONTROLLER_CODE)
    print("✅ File criado: backend/src/controllers/SuperAdminController.ts")

    # 3. Cria e executa o script de seed
    seed_temp_path = os.path.join(BACKEND_DIR, 'seed_super_admin_temp.js')
    with open(seed_temp_path, 'w', encoding='utf-8') as f:
        f.write(SEED_JS_CODE)

    print("🔑 Inserindo Super Admin no banco de dados através do Prisma...")
    try:
        resultado = subprocess.run(
            ['node', seed_temp_path],
            cwd=BACKEND_DIR,
            text=True,
            capture_output=True,
            check=True
        )
        print(resultado.stdout)
    except subprocess.CalledProcessError as err:
        print("❌ Erro ao executar o seed no banco:")
        print(err.stderr)
    finally:
        # Apaga o script temporário de seed
        if os.path.exists(seed_temp_path):
            os.remove(seed_temp_path)

    print("\n✨ Configuração concluída com sucesso!")

if __name__ == '__main__':
    executar_setup()