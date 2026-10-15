import { existsSync } from "node:fs";

// Uses the local .env when present; otherwise falls back to .env.example so the script always starts dev mode.
const envFile = existsSync(".env") ? ".env" : ".env.example";
const { exitCode } = Bun.spawnSync(["docker", "compose", "--env-file", envFile, "up", "-d"], {
  stdio: ["inherit", "inherit", "inherit"],
});
process.exit(exitCode);
