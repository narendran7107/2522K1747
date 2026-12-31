import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const normalizedDir = __dirname.replace(/\\/g, '/');
const projectRoot = normalizedDir.includes('/dist-server/')
  ? path.resolve(__dirname, '../../..')
  : path.resolve(__dirname, '../..');

export const config = {
  port: Number(process.env.PORT ?? 3001),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  dbPath: process.env.DB_PATH
    ? path.resolve(process.cwd(), process.env.DB_PATH)
    : path.join(projectRoot, 'data', 'pestpatrol.db'),
  uploadDir: process.env.UPLOAD_DIR
    ? path.resolve(process.cwd(), process.env.UPLOAD_DIR)
    : path.join(projectRoot, 'data', 'uploads'),
  clientDistDir: path.join(projectRoot, 'dist'),
};
