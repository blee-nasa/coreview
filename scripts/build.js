const result = await Bun.build({
  entrypoints: ['./src/index.js'],
  format: 'iife',
  external: ['react'],
  jsx: { runtime: 'classic' },
  tsconfig: './tsconfig.json',
});

if (!result.success) {
  for (const log of result.logs) {
    console.error(log);
  }
  process.exit(1);
}

await Bun.write('./web/app/assets/javascripts/react-bundle.js', result.outputs[0]);
