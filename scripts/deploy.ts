import { parseArgs } from "node:util";

const host = "datalab.larc.nasa.gov";
const instances: Record<string, string> = {
  production: "~/coreview/ddtrb",
  staging: "~/coreview/staging",
  smcb: "~/coreview/smcb",
};

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    instance: { type: "string", short: "i", default: "staging" },
    version: { type: "string", short: "v" },
    help: { type: "boolean", short: "h" },
  },
});

if (values.help) {
  console.log(`Usage:
  bun run deploy                              deploy the highest release/* branch to staging
  bun run deploy --instance <name>            deploy to ${Object.keys(instances).join(", ")}
  bun run deploy --version <2.0.x>            deploy release/<2.0.x>`);
  process.exit(0);
}

const instance = values.instance ?? "staging";
const remoteDir = instances[instance];
if (!remoteDir) {
  console.error(`Unknown instance "${instance}"; expected one of ${Object.keys(instances).join(", ")}.`);
  process.exit(1);
}

const releases = Bun.spawnSync(["git", "ls-remote", "--heads", "origin", "release/*"], { stderr: "inherit" });
if (releases.exitCode !== 0) process.exit(releases.exitCode ?? 1);

const versions = Array.from(
  releases.stdout.toString().matchAll(/refs\/heads\/release\/(\d+)\.(\d+)\.x$/gm),
  ([, major, minor]) => [Number(major), Number(minor)] as const,
).sort(([a1, a2], [b1, b2]) => b1 - a1 || b2 - a2);

let version: string;
if (values.version) {
  const match = values.version.match(/^v?(\d+)\.(\d+)(?:\.x)?$/);
  if (!match) {
    console.error(`Expected a version like 2.0.x, got "${values.version}".`);
    process.exit(1);
  }
  version = `${Number(match[1])}.${Number(match[2])}.x`;
} else {
  const [latest] = versions;
  if (!latest) {
    console.error("No release/* branches found on origin.");
    process.exit(1);
  }
  version = `${latest[0]}.${latest[1]}.x`;
}

const branch = `release/${version}`;
if (!versions.some(([major, minor]) => `${major}.${minor}.x` === version)) {
  console.error(`${branch} doesn't exist on origin.`);
  process.exit(1);
}

console.log(`Deploying ${branch} to ${instance} (${host}:${remoteDir})...`);

const remote = [
  "set -euo pipefail",
  `cd ${remoteDir} || { echo "No checkout at ${remoteDir}; clone the repo there and create its .env first." >&2; exit 1; }`,
  'if [ -n "$(git status --porcelain)" ]; then echo "Working tree on server is not clean; aborting." >&2; exit 1; fi',
  "git fetch --prune origin",
  `git checkout ${branch}`,
  "git pull --ff-only",
  "docker compose down",
  "docker compose up -d --build --wait",
  `echo "Deployed ${branch} to ${instance} at $(git log -1 --oneline)"`,
  "grep -m1 '\"version\"' package.json",
].join("\n");

const ssh = Bun.spawnSync(["ssh", host, remote], {
  stdin: "inherit",
  stdout: "inherit",
  stderr: "inherit",
});
process.exit(ssh.exitCode ?? 1);
