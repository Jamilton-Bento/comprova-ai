import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../prisma';
import nodemailer from 'nodemailer';
import { createTestAccountAndTransporter } from '../utils/mailer';

// 👇 Importando a sua interface tipada do middleware
import { AuthenticatedRequest } from '../middlewares/auth';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios.' });
      return;
    }

    const userExists = await prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      res.status(409).json({ error: 'Este e-mail já está cadastrado.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    res.status(201).json({
      message: 'Usuário criado com sucesso!',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    res
      .status(500)
      .json({ error: 'Erro interno no servidor ao criar usuário.' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Segurança extra: se o e-mail não existir, retornamos a mesma mensagem genérica
      // para que o atacante não saiba quais e-mails existem ou não no sistema.
      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    // --- 1. VERIFICAÇÃO DE BLOQUEIO (TRAVA ATIVA) ---
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const tempoRestante = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000
      );
      res.status(423).json({
        error: `Conta temporariamente bloqueada devido a múltiplos erros de senha. Tente novamente em ${tempoRestante} minutos.`,
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    // --- 2. TRATAMENTO DE ERRO DE SENHA (INCREMENTO DO CONTADOR) ---
    if (!isPasswordValid) {
      const novasTentativasFalhas = user.failedLoginCount + 1;
      let dataBloqueio: Date | null = null;

      // Se atingir 5 erros consecutivos, define o bloqueio para 15 minutos no futuro
      if (novasTentativasFalhas >= 5) {
        dataBloqueio = new Date();
        dataBloqueio.setMinutes(dataBloqueio.getMinutes() + 15);
      }

      // Atualiza o banco com o novo número de erros e a possível data de bloqueio
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: novasTentativasFalhas,
          lockedUntil: dataBloqueio,
        },
      });

      if (novasTentativasFalhas >= 5) {
        res.status(423).json({
          error:
            'Muitas tentativas incorretas. Esta conta foi bloqueada por 15 minutos.',
        });
        return;
      }

      res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      return;
    }

    // --- 3. SUCESSO NO LOGIN (RESETA O CONTADOR) ---
    // Se o usuário acertar a senha, limpamos o histórico de erros passados dele
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
      },
    });

    // 4. GERAÇÃO DOS TOKENS (Agora incluindo o Multi-tenant: matrizId e filialId)
    const accessToken = jwt.sign(
      { 
        userId: user.id, 
        role: user.role,
        matrizId: user.matrizId,
        filialId: user.filialId 
      },
      process.env.JWT_SECRET as string,
      { expiresIn: '15m' }
    );

    const refreshToken = crypto.randomBytes(40).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.session.create({
      data: {
        refreshToken,
        userId: user.id,
        expiresAt,
        ipAddress: req.ip || req.socket.remoteAddress,
        userAgent: req.headers['user-agent'],
      },
    });

    res.json({
      message: 'Login realizado com sucesso!',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        matrizId: user.matrizId,
        filialId: user.filialId,
        // 👇 ADICIONADO: Agora o frontend vai saber se ele já aceitou o contrato!
        termosAceitos: user.termosAceitos 
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
};

export const refreshToken = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(401).json({ error: 'Refresh Token não fornecido.' });
      return;
    }

    // 1. Busca a sessão no banco e traz os dados do usuário junto (include)
    const session = await prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true }, // Traz o usuário para podermos gerar o novo JWT
    });

    if (!session) {
      res.status(401).json({ error: 'Sessão inválida ou já revogada.' });
      return;
    }

    // 2. Verifica se a sessão expirou no banco de dados (passou dos 7 dias)
    if (new Date() > session.expiresAt) {
      // Deleta a sessão velha para manter o banco limpo
      await prisma.session.delete({ where: { id: session.id } });
      res
        .status(401)
        .json({ error: 'Sessão expirada. Por favor, faça login novamente.' });
      return;
    }

    // 3. O usuário está validado! Vamos gerar chaves novinhas (Token Rotation) com Multi-tenant
    const newAccessToken = jwt.sign(
      { 
        userId: session.user.id, 
        role: session.user.role,
        matrizId: session.user.matrizId,
        filialId: session.user.filialId 
      },
      process.env.JWT_SECRET as string,
      { expiresIn: '15m' }
    );

    const newRefreshToken = crypto.randomBytes(40).toString('hex');
    const newExpiresAt = new Date();
    newExpiresAt.setDate(newExpiresAt.getDate() + 7);

    // 4. Atualiza a sessão antiga com a nova chave e atualiza o IP (caso o cliente tenha mudado do Wi-Fi pro 4G)
    await prisma.session.update({
      where: { id: session.id },
      data: {
        refreshToken: newRefreshToken,
        expiresAt: newExpiresAt,
        ipAddress: req.ip || req.socket.remoteAddress,
      },
    });

    // 5. Devolve as chaves novas para o React guardar
    res.json({
      message: 'Tokens renovados com sucesso!',
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('Erro na renovação de token:', error);
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh Token não fornecido.' });
      return;
    }

    // 1. Vai no banco de dados e deleta todas as sessões que tenham esse token.
    // Usamos deleteMany porque, mesmo que o token não exista mais, ele não dá erro.
    await prisma.session.deleteMany({
      where: { refreshToken },
    });

    // 2. Retorna sucesso para o frontend limpar a tela
    res.json({ message: 'Logout realizado com sucesso. Sessão encerrada.' });
  } catch (error) {
    console.error('Erro no logout:', error);
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ error: 'O e-mail é obrigatório.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });

    // Regra de Ouro de Segurança: Se o e-mail não existir, devolvemos SUCESSO.
    // Isso evita que hackers usem essa rota para descobrir quem é cliente do seu sistema.
    if (!user) {
      res.json({
        message: 'Se o e-mail existir, um link de recuperação será enviado.',
      });
      return;
    }

    // 1. Gera um Token seguro de 64 caracteres
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 30); // O link expira em 30 min

    // 2. Salva o Token no banco de dados (na tabela ResetToken)
    await prisma.resetToken.create({
      data: {
        token: resetToken,
        userId: user.id,
        expiresAt,
      },
    });

    // 3. Prepara o envio do e-mail
    const { transporter } = await createTestAccountAndTransporter();

    // Na vida real, seria um link para o seu front-end em React
    const resetLink = `http://localhost:5173/recuperar-senha?token=${resetToken}`;

    const info = await transporter.sendMail({
      from: '"Suporte SaaS" <suporte@seusaas.com>',
      to: user.email,
      subject: 'Recuperação de Senha 🔒',
      text: `Você solicitou a redefinição de senha. Clique no link para cadastrar uma nova: ${resetLink} \n\nSe não foi você, ignore este e-mail.`,
      html: `<p>Você solicitou a redefinição de senha.</p>
             <p><a href="${resetLink}">Clique aqui para criar uma nova senha</a></p>
             <p>Se não foi você, ignore este e-mail.</p>`,
    });

    // 4. Mágica do Ethereal: Ele gera uma URL para vermos como o e-mail ficou visualmente!
    console.log(
      'E-mail falso enviado! Veja como ficou: %s',
      nodemailer.getTestMessageUrl(info)
    );

    res.json({
      message: 'Se o e-mail existir, um link de recuperação será enviado.',
    });
  } catch (error) {
    console.error('Erro no forgotPassword:', error);
    res.status(500).json({ error: 'Erro interno no servidor.' });
  }
};

// ==========================================
// 🔐 ROTA DE SEGURANÇA (Trocar Senha Logado)
// ==========================================
export const changePassword = async (
  req: AuthenticatedRequest, // 👈 Utilizando a sua interface tipada!
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { senhaAtual, novaSenha } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Sessão inválida. Faça login novamente.' });
      return;
    }

    if (!senhaAtual || !novaSenha) {
      res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias.' });
      return;
    }

    // 1. Busca o usuário no banco
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }

    // 2. Compara a senha atual digitada com o hash salvo no banco
    const isPasswordValid = await bcrypt.compare(senhaAtual, user.passwordHash);

    if (!isPasswordValid) {
      res.status(400).json({ error: 'A senha atual está incorreta.' });
      return;
    }

    // 3. Gera o novo hash para a nova senha (usando o mesmo padrão do seu register)
    const newPasswordHash = await bcrypt.hash(novaSenha, 10);

    // 4. Atualiza no banco de dados
    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    res.json({ message: 'Senha atualizada com sucesso!' });
  } catch (error) {
    console.error('Erro ao trocar senha:', error);
    res.status(500).json({ error: 'Erro interno ao tentar atualizar a senha.' });
  }
};

// ==========================================
// 📄 ROTA DE ACEITE DOS TERMOS (LGPD) - ADICIONADA!
// ==========================================
export const aceitarTermos = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    
    // Captura o IP de onde o usuário está acessando
    const ipAddress = req.ip || req.socket.remoteAddress || 'IP_Desconhecido';
    
    if (!userId) {
      res.status(401).json({ error: 'Usuário não autenticado.' });
      return;
    }

    // Atualiza o banco com o carimbo jurídico
    const userAtualizado = await prisma.user.update({
      where: { id: userId },
      data: {
        termosAceitos: true,
        termosAceitosEm: new Date(),
        termosIp: ipAddress,
        termosVersao: 'v1.0' // Versão atual do seu contrato
      }
    });

    res.json({ 
      message: 'Termos aceitos com sucesso.',
      termosAceitos: userAtualizado.termosAceitos
    });
  } catch (error) {
    console.error('Erro ao aceitar os termos:', error);
    res.status(500).json({ error: 'Erro interno ao registrar o aceite.' });
  }
};