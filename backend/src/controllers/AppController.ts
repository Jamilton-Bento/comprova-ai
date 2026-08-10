import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const getHealthCheck = async (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Controller Base Funcionando!' });
};
