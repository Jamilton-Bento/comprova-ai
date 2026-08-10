import multer from 'multer';
import path from 'path';
import fs from 'fs';
import multerS3 from 'multer-s3';
import { S3Client } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import { Request } from 'express';

dotenv.config();

// 1. CONFIGURAÇÃO LOCAL (A que já usamos)
const uploadPath = path.resolve(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storageLocal = multer.diskStorage({
  destination: uploadPath,
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const fileName = `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`;
    cb(null, fileName);
  },
});

// 2. CONFIGURAÇÃO NUVEM (AWS S3, Cloudflare R2, etc)
// Só é ativada se você preencher os dados no arquivo .env
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

const storageS3 = multerS3({
  s3: s3Client,
  bucket: process.env.AWS_BUCKET_NAME || 'meu-bucket',
  contentType: multerS3.AUTO_CONTENT_TYPE,
  acl: 'public-read',
  key: (req: Request, file: Express.Multer.File, cb: (error: any, key?: string) => void) => {
    const fileName = `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`;
    cb(null, fileName); 
  },
});

// 3. O "CÉREBRO" QUE DECIDE QUAL USAR
export const uploadConfig = multer({
  storage: process.env.STORAGE_TYPE === 's3' ? storageS3 : storageLocal,
  limits: {
    fileSize: 5 * 1024 * 1024, // Limite de 5MB
  },
});