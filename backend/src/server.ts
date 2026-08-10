import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path'; // <-- 1. Importação nova para lidar com caminhos de pastas
import routes from './routes';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// 👇 2. ESSA É A LINHA MÁGICA QUE LIBERA O ACESSO AOS ARQUIVOS 👇
app.use('/uploads', express.static(path.resolve(__dirname, '..', 'uploads')));

// Registrando Rotas
app.use('/api', routes);

const PORT = process.env.PORT || 3333;
app.listen(PORT, ()=> console.log(`Servidor na porta ${PORT}`));