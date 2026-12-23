// Taranacak dosyaları bulur ve okur. Hiçbir dosyayı değiştirmez, ağa çıkmaz.

import { readFileSync, statSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname } from 'node:path';

export const HARIC_DIZINLER = new Set(['node_modules', 'vendor', '.git', 'dist', 'build', '.next', 'coverage']);
export const HARIC_DOSYALAR = new Set(['package-lock.json', 'composer.lock', 'yarn.lock', 'pnpm-lock.yaml']);
const IKILI_UZANTILAR = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.webp', '.woff', '.woff2', '.ttf', '.eot',
  '.zip', '.gz', '.tar', '.pdf', '.mp4', '.mp3', '.wav', '.bin', '.exe', '.so', '.dylib',
]);
const AZAMI_BAYT = 1_000_000;

function gitIleListele(kok) {
  const ortakSecenekler = { cwd: kok, encoding: 'utf8' };
  const izlenen = execFileSync('git', ['ls-files'], ortakSecenekler);
  const izlenmeyen = execFileSync('git', ['ls-files', '--others', '--exclude-standard'], ortakSecenekler);
  return [...new Set([...izlenen.split('\n'), ...izlenmeyen.split('\n')])].filter(Boolean);
}

function elleListele(kok, altYol = '') {
  const sonuc = [];
  const tamDizin = join(kok, altYol);
  for (const isim of readdirSync(tamDizin)) {
    if (HARIC_DIZINLER.has(isim)) continue;
    const goreliYol = altYol ? `${altYol}/${isim}` : isim;
    const bilgi = statSync(join(tamDizin, isim));
    if (bilgi.isDirectory()) sonuc.push(...elleListele(kok, goreliYol));
    else sonuc.push(goreliYol);
  }
  return sonuc;
}

/** @returns {string[]} kök dizine göre göreli dosya yolları */
export function dosyalariListele(kok) {
  try {
    return gitIleListele(kok);
  } catch {
    return elleListele(kok);
  }
}

/** @returns {string|null} dosya atlanmışsa (ikili, çok büyük, hariç tutulan, okunamayan) null */
export function dosyaIcerigiOku(kok, goreliYol) {
  if (HARIC_DOSYALAR.has(goreliYol.split('/').pop())) return null;
  if (IKILI_UZANTILAR.has(extname(goreliYol).toLowerCase())) return null;

  const tamYol = join(kok, goreliYol);
  try {
    const bilgi = statSync(tamYol);
    if (!bilgi.isFile() || bilgi.size > AZAMI_BAYT) return null;
    return readFileSync(tamYol, 'utf8');
  } catch {
    return null;
  }
}
