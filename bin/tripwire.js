#!/usr/bin/env node
import { dosyalariListele, dosyaIcerigiOku } from '../src/topla.js';
import { dosyayiTara } from '../src/tarayici.js';
import { raporYaz } from '../src/format.js';

const KULLANIM = `Kullanım:
  tripwire [klasör]       Klasörü (varsayılan: mevcut klasör) tarar, okunabilir rapor yazar
  tripwire [klasör] --json
  tripwire -h             Bu yardım

Bilinen gizli anahtar biçimlerini (AWS, GitHub, Slack, Stripe, Google, özel anahtar
blokları) ve "key"/"token"/"secret"/"password" gibi adlara atanmış yüksek entropili
değerleri arar. Yalnızca yerel dosyaları okur, hiçbir şeyi değiştirmez, ağa çıkmaz.
Git deposuysa izlenen ve henüz commit'lenmemiş (ama .gitignore'da olmayan) dosyaları
da tarar — tam da bir "git add" öncesi bakmak istediğin yer.`;

const argv = process.argv.slice(2);
if (argv.includes('-h') || argv.includes('--help')) {
  process.stdout.write(KULLANIM + '\n');
  process.exit(0);
}

const json = argv.includes('--json');
const kok = argv.find((a) => !a.startsWith('-')) ?? '.';

const bulgular = [];
for (const goreliYol of dosyalariListele(kok)) {
  const icerik = dosyaIcerigiOku(kok, goreliYol);
  if (icerik === null) continue;
  bulgular.push(...dosyayiTara(goreliYol, icerik));
}

if (json) {
  console.log(JSON.stringify(bulgular, null, 2));
} else {
  console.log(raporYaz(bulgular));
  const kritikSayisi = bulgular.filter((b) => b.seviye === 'kritik').length;
  console.log(`\n${bulgular.length} bulgu (${kritikSayisi} kritik).`);
}

process.exit(bulgular.some((b) => b.seviye === 'kritik') ? 1 : 0);
