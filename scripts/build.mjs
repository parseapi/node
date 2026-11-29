import { execFileSync } from 'node:child_process';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { rolldown } from 'rolldown';
import { dts } from 'rolldown-plugin-dts';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const entries = ['index', 'offline'];
const types = await mkdtemp(join(tmpdir(), 'parseapi-sdk-types-'));
try {
  const tsc = fileURLToPath(new URL('./bin/tsc', import.meta.resolve('typescript/package.json')));
  execFileSync(process.execPath, [
    tsc, '-p', 'tsconfig.production.json',
    '--emitDeclarationOnly', '--rootDir', 'src', '--outDir', types,
  ], { stdio: 'inherit' });

  await rm('dist', { recursive: true, force: true });
  for (const format of ['esm', 'cjs']) {
    await build({
      entryPoints: entries.map(name => `src/${name}.ts`),
      outdir: 'dist',
      outExtension: { '.js': format === 'esm' ? '.js' : '.cjs' },
      format,
      platform: 'node',
      target: 'node18',
      bundle: true,
    });
  }

  // Bundle the compiler's finished declarations. Both module formats expose the same named exports.
  for (const name of entries) {
    const bundle = await rolldown({
      input: join(types, name + '.d.ts'),
      plugins: [dts({ dtsOnly: true, generator: 'oxc' })],
    });
    try {
      await bundle.write({ file: `dist/${name}.d.ts`, format: 'es' });
    } finally {
      await bundle.close();
    }
    await copyFile(`dist/${name}.d.ts`, `dist/${name}.d.cts`);
  }
} finally {
  await rm(types, { recursive: true, force: true });
}
