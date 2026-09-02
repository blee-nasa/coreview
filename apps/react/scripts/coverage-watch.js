import { spawn } from "bun";
import { resolve } from "path";

const server = spawn(["bun", resolve(import.meta.dir, "serve-coverage.js")], {
  stdout: "ignore",
  stderr: "ignore",
});

process.on("exit", () => server.kill());
process.on("SIGINT", () => {
  server.kill();
  process.exit();
});

const vitest = spawn(["bunx", "vitest", "--coverage", "--watch"], {
  stdout: "inherit",
  stderr: "inherit",
  stdin: "inherit",
});

await vitest.exited;
server.kill();
