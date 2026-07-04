import { spawn } from 'child_process';
import electron from 'electron';
import * as vite from 'vite';

async function startDev() {
  const server = await vite.createServer({
    configFile: './vite.config.ts',
    mode: 'development'
  });
  await server.listen();
  const address = server.httpServer?.address();
  const url = typeof address === 'object' && address ? `http://localhost:${address.port}` : 'http://localhost:5173';

  console.log(`[Vite Server] running at ${url}`);

  const electronProcess = spawn(electron, ['.'], {
    env: { ...process.env, VITE_DEV_SERVER_URL: url },
    stdio: 'inherit'
  });

  electronProcess.on('close', () => {
    server.close();
    process.exit();
  });
}

startDev();
