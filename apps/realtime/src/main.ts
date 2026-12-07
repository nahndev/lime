import { config } from 'dotenv';
import { createServer } from './server.js';

config();

const DEFAULT_PORT = 2567;

await createServer().listen(Number(process.env.PORT ?? DEFAULT_PORT));
