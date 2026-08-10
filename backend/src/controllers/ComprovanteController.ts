import { Response } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../middlewares/auth';

export const criarComprovante = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { nomeCliente, cpfCliente, numeroProcesso, valorTotal, pagamentos } = req.body;
    
    // 👇 Agora recebemos um ARRAY de arquivos (req.files em vez de req.file)
    const files = req.files as Express.Multer.File[]; 

    if (!files || files.length === 0) {
      res.status(400).json({ error: 'Os arquivos dos comprovantes são obrigatórios.' });
      return;
    }

    const userId = req.user?.userId;
    const matrizId = req.user?.matrizId;
    const filialId = req.user?.filialId;

    if (!matrizId || !filialId) {
      res.status(403).json({ error: 'Usuário não está vinculado a uma filial ativa.' });
      return;
    }

    // 1. CALCULA O TAMANHO TOTAL DOS ARQUIVOS EM MB (Somando todas as fotos enviadas)
    const tamanhoTotalMB = files.reduce((acc, file) => acc + (file.size / (1024 * 1024)), 0);

    // 2. BUSCA A MATRIZ PARA CHECAR O LIMITE
    const matriz = await prisma.matriz.findUnique({
      where: { id: matrizId },
      select: { limiteArmazenamentoMB: true, armazenamentoUsadoMB: true }
    });

    if (!matriz) {
      res.status(404).json({ error: 'Empresa não encontrada.' });
      return;
    }

    // 3. A TRAVA DE SEGURANÇA: Bloqueia se o upload total estourar o limite
    if (matriz.armazenamentoUsadoMB + tamanhoTotalMB > matriz.limiteArmazenamentoMB) {
      res.status(403).json({ 
        error: 'Limite de armazenamento excedido. Faça um upgrade de plano.' 
      });
      return;
    }

    // 4. PREPARA O ARRAY DE PAGAMENTOS (Filhos) PARA O PRISMA
    // O Express via FormData converte isso para Objeto ou Array, então garantimos que seja Array
    const pagamentosArray = Array.isArray(pagamentos) ? pagamentos : Object.values(pagamentos || {});
    
    const pagamentosData = pagamentosArray.map((pag: any, index: number) => {
      const file = files[index];
      const tamanhoMB = file.size / (1024 * 1024);
      return {
        beneficiario: pag.beneficiario,
        valor: pag.valor,
        urlArquivo: `/uploads/${file.filename}`,
        tamanhoArquivoMB: parseFloat(tamanhoMB.toFixed(4))
      };
    });

    // 5. SALVA O PROCESSO (PAI), OS PAGAMENTOS (FILHOS) E ATUALIZA CONSUMO EM UMA TRANSAÇÃO
    const [comprovante] = await prisma.$transaction([
      prisma.comprovante.create({
        data: {
          nomeCliente,
          cpfCliente,
          numeroProcesso,
          valorTotal: valorTotal.toString(),
          matrizId,
          filialId,
          userId,
          pagamentos: {
            create: pagamentosData // 👈 Mágica do Prisma: Salva os itens filhos automaticamente!
          }
        }
      }),
      prisma.matriz.update({
        where: { id: matrizId },
        data: {
          armazenamentoUsadoMB: {
            increment: parseFloat(tamanhoTotalMB.toFixed(4))
          }
        }
      })
    ]);

    res.status(201).json(comprovante);
  } catch (error) {
    console.error('Erro ao criar comprovante:', error);
    res.status(500).json({ error: 'Erro interno ao salvar comprovantes.' });
  }
};

export const listarComprovantes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const role = req.user?.role;
    const matrizId = req.user?.matrizId;
    const filialId = req.user?.filialId;

    let filtros: any = {};

    if (role === 'SUPER_ADMIN') {
      // Super Admin vê tudo
    } else if (role === 'MATRIZ_ADMIN') {
      filtros.matrizId = matrizId;
    } else if (role === 'FILIAL_OPERADOR') {
      filtros.matrizId = matrizId;
      filtros.filialId = filialId;
    }

    const comprovantes = await prisma.comprovante.findMany({
      where: filtros,
      orderBy: { dataEnvio: 'desc' },
      include: {
        filial: { select: { nome: true } },
        user: { select: { name: true, email: true } },
        pagamentos: true // 👈 Garante que a lista de pagamentos e os arquivos venham junto!
      }
    });

    res.json(comprovantes);
  } catch (error) {
    console.error('Erro ao buscar comprovantes:', error);
    res.status(500).json({ error: 'Erro interno ao listar comprovantes.' });
  }
};

export const atualizarStatusComprovante = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params as { id: string }; 
    const { status } = req.body;
    const role = req.user?.role;
    const matrizId = req.user?.matrizId;

    const statusPermitidos = ['pendente', 'auditado', 'rejeitado'];
    if (!statusPermitidos.includes(status)) {
      res.status(400).json({ error: 'Status inválido. Use pendente, auditado ou rejeitado.' });
      return;
    }

    const comprovante = await prisma.comprovante.findUnique({
      where: { id }
    });

    if (!comprovante) {
      res.status(404).json({ error: 'Comprovante não encontrado.' });
      return;
    }

    if (role !== 'SUPER_ADMIN' && comprovante.matrizId !== matrizId) {
      res.status(403).json({ error: 'Você não tem permissão para auditar um comprovante de outra matriz.' });
      return;
    }

    const comprovanteAtualizado = await prisma.comprovante.update({
      where: { id },
      data: { status }
    });

    res.json(comprovanteAtualizado);
  } catch (error) {
    console.error('Erro ao atualizar status do comprovante:', error);
    res.status(500).json({ error: 'Erro interno ao atualizar status.' });
  }
};

// TODO: Como a estrutura agora é de Múltiplos Pagamentos, 
// deixamos essa rota estruturada para receber apenas os dados do Pai (Processo) no momento.
// A edição de múltiplos arquivos exige adaptações futuras na interface de edição.
export const editarComprovante = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params as { id: string };
    const { nomeCliente, cpfCliente, numeroProcesso, valorTotal } = req.body;
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Usuário não vinculado a uma matriz.' });
      return;
    }

    const comprovanteAtual = await prisma.comprovante.findUnique({
      where: { id }
    });

    if (!comprovanteAtual) {
      res.status(404).json({ error: 'Comprovante não encontrado.' });
      return;
    }

    if (comprovanteAtual.status !== 'rejeitado') {
      res.status(400).json({ error: 'Apenas comprovantes rejeitados podem ser corrigidos.' });
      return;
    }

    const comprovanteAtualizado = await prisma.comprovante.update({
      where: { id },
      data: {
        nomeCliente,
        cpfCliente,
        numeroProcesso,
        valorTotal,
        status: 'pendente' 
      }
    });

    res.json(comprovanteAtualizado);
  } catch (error) {
    console.error('Erro ao editar comprovante:', error);
    res.status(500).json({ error: 'Erro interno ao corrigir comprovante.' });
  }
};