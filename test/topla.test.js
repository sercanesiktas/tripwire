import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dosyalariListele, dosyaIcerigiOku } from '../src/topla.js';

function gecici() {
  return mkdtempSync(join(tmpdir(), 'tripwire-'));
}

function gitKur(kok) {
  execFileSync('git', ['init', '-q'], { cwd: kok });
  execFileSync('git', ['config', 'user.email', 't@t.t'], { cwd: kok });
  execFileSync('git', ['config', 'user.name', 't'], { cwd: kok });
}

test('git deposu olmayan klasörü elle, hariç tutulanlar atlanarak listeler', () => {
  const kok = gecici();
  writeFileSync(join(kok, 'a.txt'), 'x');
  mkdirSync(join(kok, 'node_modules'));
  writeFileSync(join(kok, 'node_modules', 'b.txt'), 'x');
  mkdirSync(join(kok, 'alt'));
  writeFileSync(join(kok, 'alt', 'c.txt'), 'x');

  const dosyalar = dosyalariListele(kok).sort();
  assert.deepEqual(dosyalar, ['a.txt', 'alt/c.txt']);
});

test('git deposunda hem izlenen hem henüz eklenmemiş (commit edilmemiş) dosyaları listeler', () => {
  const kok = gecici();
  gitKur(kok);
  writeFileSync(join(kok, 'izlenen.txt'), 'x');
  execFileSync('git', ['add', 'izlenen.txt'], { cwd: kok });
  execFileSync('git', ['commit', '-q', '-m', 'ilk'], { cwd: kok });
  writeFileSync(join(kok, 'yeni.txt'), 'x'); // henüz "git add" yapılmamış

  const dosyalar = dosyalariListele(kok).sort();
  assert.deepEqual(dosyalar, ['izlenen.txt', 'yeni.txt']);
});

test('git deposunda .gitignore\'daki dosyaları listelemez', () => {
  const kok = gecici();
  gitKur(kok);
  writeFileSync(join(kok, '.gitignore'), 'gizli.txt\n');
  writeFileSync(join(kok, 'gizli.txt'), 'x');
  writeFileSync(join(kok, 'acik.txt'), 'x');

  const dosyalar = dosyalariListele(kok);
  assert.ok(!dosyalar.includes('gizli.txt'));
  assert.ok(dosyalar.includes('acik.txt'));
});

test('dosyaIcerigiOku: var olan metin dosyasını okur', () => {
  const kok = gecici();
  writeFileSync(join(kok, 'a.txt'), 'merhaba');
  assert.equal(dosyaIcerigiOku(kok, 'a.txt'), 'merhaba');
});

test('dosyaIcerigiOku: ikili uzantılı dosyayı atlar (null döner)', () => {
  const kok = gecici();
  writeFileSync(join(kok, 'resim.png'), 'ikiliVerilerVarsayalim');
  assert.equal(dosyaIcerigiOku(kok, 'resim.png'), null);
});

test('dosyaIcerigiOku: kilit (lock) dosyasını atlar', () => {
  const kok = gecici();
  writeFileSync(join(kok, 'package-lock.json'), '{"a":"b"}');
  assert.equal(dosyaIcerigiOku(kok, 'package-lock.json'), null);
});

test('dosyaIcerigiOku: olmayan dosya için null döner, fırlatmaz', () => {
  assert.equal(dosyaIcerigiOku(gecici(), 'yok.txt'), null);
});
