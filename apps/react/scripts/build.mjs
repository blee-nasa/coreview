import * as esbuild from "esbuild";
import { spawnSync } from "child_process";
import { createRequire } from "module";
import { loadEnv } from "vite";

const watch = process.argv.includes("--watch");
const env = loadEnv("production", ".", "");
const _require = createRequire(import.meta.url);
const esbuildBin = _require.resolve("esbuild/bin/esbuild");

const config = {
  entryPoints: ["src/index.ts"],
  bundle: true,
  format: "iife",
  external: ["react", "react/jsx-runtime"],
  jsx: "transform",
  tsconfig: "tsconfig.json",
  banner: {
    js: 'var require=function(m){function jsx(t,p,k){if(k!==void 0){p=Object.assign({},p,{key:k});}return React.createElement(t,p);}return{react:React,"react/jsx-runtime":{jsx:jsx,jsxs:jsx,Fragment:React.Fragment}}[m];};',
  },
  loader: { ".md": "text" },
  alias: {
    "@changelog": "../rails/CHANGELOG.md",
    "@packageJson": "../../package.json",
  },
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
    "process.env.REACT_DEBUG": JSON.stringify(env.REACT_DEBUG ?? ""),
  },
  outfile: "../rails/app/assets/javascripts/react-bundle.js",
};

if (watch) {
  const toArgs = (cfg) => [
    cfg.entryPoints[0],
    `--bundle`,
    `--format=${cfg.format}`,
    ...cfg.external.map((e) => `--external:${e}`),
    `--jsx=${cfg.jsx}`,
    `--tsconfig=${cfg.tsconfig}`,
    `--banner:js=${cfg.banner.js}`,
    ...Object.entries(cfg.loader).map(([k, v]) => `--loader:${k}=${v}`),
    ...Object.entries(cfg.alias).map(([k, v]) => `--alias:${k}=${v}`),
    ...Object.entries(cfg.define).map(([k, v]) => `--define:${k}=${v}`),
    `--outfile=${cfg.outfile}`,
    "--watch",
  ];

  spawnSync(process.execPath, [esbuildBin, ...toArgs(config)], {
    stdio: "inherit",
  });
} else {
  await esbuild.build(config);
}
