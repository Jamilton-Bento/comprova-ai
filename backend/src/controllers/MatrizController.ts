import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';

const prisma = new PrismaClient();

export const getEstatisticasMatriz = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Acesso negado. Matriz não identificada.' });
      return;
    }

    // Busca a matriz e conta automaticamente as relações (filiais e comprovantes)
    const matriz = await prisma.matriz.findUnique({
      where: { id: matrizId },
      include: {
        _count: {
          select: { 
            filiais: true, 
            comprovantes: true 
          }
        }
      }
    });

    if (!matriz) {
      res.status(404).json({ error: 'Matriz não encontrada no sistema.' });
      return;
    }

    // Devolve os dados formatados para o Frontend
    res.json({
      armazenamentoUsadoMB: matriz.armazenamentoUsadoMB,
      limiteArmazenamentoMB: matriz.limiteArmazenamentoMB,
      filiaisAtivas: matriz._count.filiais,
      totalComprovantes: matriz._count.comprovantes
    });

  } catch (error) {
    console.error('Erro ao buscar estatísticas da matriz:', error);
    res.status(500).json({ error: 'Erro interno ao processar dados do painel.' });
  }
};
// Adicione esta nova função no final do arquivo MatrizController.ts
export const getComprovantesMatriz = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const matrizId = req.user?.matrizId;

    if (!matrizId) {
      res.status(403).json({ error: 'Acesso negado. Matriz não identificada.' });
      return;
    }

    // Busca os comprovantes e já faz um "JOIN" para trazer os dados da filial que enviou
    const comprovantes = await prisma.comprovante.findMany({
      where: { matrizId },
      include: {
        filial: true // Traz os dados da filial junto com o comprovante
      },
      orderBy: {
        dataEnvio: 'desc' // Do mais novo para o mais velho
      },
      take: 10 // Limita aos 10 últimos para não pesar o painel inicial
    });

    res.json(comprovantes);
  } catch (error) {
    console.error('Erro ao buscar comprovantes da matriz:', error);
    res.status(500).json({ error: 'Erro interno ao processar listagem.' });
  }
};