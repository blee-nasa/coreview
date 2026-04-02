import { spawn } from 'bun';
import { resolve } from 'path';

const PORT = 8081;
const coverageDir = resolve(import.meta.dir, '../coverage');

// Start the coverage server in the background
const server = spawn(['bun', resolve(import.meta.dir, 'serve-coverage.js')], {
  stdout: 'ignore',
  stderr: 'ignore',
});

process.on('exit', () => server.kill());
process.on('SIGINT', () => { server.kill(); process.exit(); });

// Hand off to vitest in watch mode with coverage
const vitest = spawn(['bunx', 'vitest', '--coverage', '--watch'], {
  stdout: 'inherit',
  stderr: 'inherit',
  stdin: 'inherit',
});

await vitest.exited;
server.kill();
