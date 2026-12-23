// Membuat vendor/three.js (pustaka three.js sebagai satu skrip biasa) dan js/angka3d.js (bentuk angka untuk diekstrusi).
// Cuma perlu dijalankan kalau versi three.js atau hurufnya diganti:
//   mkdir /tmp/v && cd /tmp/v && npm init -y && npm i three@0.187.0 esbuild opentype.js@1.3.4 @fontsource/saira-semi-condensed
//   node <folder ini>/buat-vendor.mjs /tmp/v
import { createRequire } from 'node:module';
import { writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dari = process.argv[2], tujuan = join(dirname(fileURLToPath(import.meta.url)), '..'), perlu = createRequire(join(dari, 'x.js'));
const isi = `export * from 'three';
export { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
export { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
export { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
export { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';`;
await perlu('esbuild').build({ stdin: { contents: isi, resolveDir: dari }, bundle: true, minify: true, format: 'iife', globalName: 'THREE', target: 'es2020', legalComments: 'inline', outfile: join(tujuan, 'vendor/three.js') });
copyFileSync(join(dari, 'node_modules/three/LICENSE'), join(tujuan, 'vendor/three-LICENSE.txt'));

const F = perlu('opentype.js').loadSync(join(dari, 'node_modules/@fontsource/saira-semi-condensed/files/saira-semi-condensed-latin-800-normal.woff')), b = n => Math.round(n * 1000) / 1000, G = {};
for (const h of '0123456789+-×:.') { const g = F.charToGlyph(h), p = g.getPath(0, 0, 1); G[h] = [b(g.advanceWidth / F.unitsPerEm), p.commands.map(c => [c.type, ...['x1', 'y1', 'x2', 'y2', 'x', 'y'].filter(k => k in c).map(k => b(c[k]) * (k[0] === 'y' ? -1 : 1))])]; }
writeFileSync(join(tujuan, 'js/angka3d.js'), `// Bentuk angka Saira Semi Condensed ExtraBold (lisensi OFL). Dibuat oleh tools/buat-vendor.mjs.\nself.ANGKA3D = ${JSON.stringify(G)};\n`);
