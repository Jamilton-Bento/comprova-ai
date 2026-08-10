import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando o seed do banco de dados...');

  // 1. Gera a senha criptografada (Senha padrão de teste: admin123)
  const passwordHash = await bcrypt.hash('admin123', 10);

  // 2. Cria a Empresa Matriz e a Filial (tudo junto usando Nested Writes)
  const matriz = await prisma.matriz.upsert({
    where: { cnpj: '11111111000199' },
    update: {},
    create: {
      nomeFantasia: 'Empresa Holding',
      cnpj: '11111111000199',
      filiais: {
        create: {
          nome: 'Filial Aracaju',
          cnpj: '11111111000200',
        },
      },
    },
    include: {
      filiais: true,
    },
  });

  // 3. Cria o usuário Super Admin vinculado à Matriz e Filial
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sistema.com' },
    update: {},
    create: {
      name: 'Jamílton Bento',
      email: 'admin@sistema.com',
      passwordHash,
      role: 'SUPER_ADMIN',
      matrizId: matriz.id,
      filialId: matriz.filiais[0].id,
    },
  });

  console.log('✅ Banco de dados populado com sucesso!');
  console.log(`👤 Usuário de teste: ${admin.email}`);
  console.log(`🔑 Senha de teste: admin123`);
  console.log(`🏢 Filial vinculada: ${matriz.filiais[0].nome}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });