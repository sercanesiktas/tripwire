const SEVIYE_SIRASI = { kritik: 0, uyari: 1, bilgi: 2 };
const SEVIYE_ETIKETI = { kritik: '✗ kritik', uyari: '! uyari ', bilgi: 'i bilgi ' };

export function raporYaz(bulgular) {
  if (bulgular.length === 0) return 'Bulgu yok.';
  const sirali = [...bulgular].sort(
    (a, b) => SEVIYE_SIRASI[a.seviye] - SEVIYE_SIRASI[b.seviye] || a.dosya.localeCompare(b.dosya) || a.satir - b.satir,
  );

  return sirali.map((b) => `[${SEVIYE_ETIKETI[b.seviye]}] ${b.dosya}:${b.satir} ${b.kural}: ${b.mesaj}`).join('\n');
}
