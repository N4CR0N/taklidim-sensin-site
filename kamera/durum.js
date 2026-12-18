// Kamera katmanı açık mı? (Node'da güvenli: DOM, Capacitor ya da motor içe aktarmaz.) Ses Doğruluğu'nun mikrofon
// kaydı ile kamera katmanı aynı anda mikrofon istemesin diye ortak bayrak.
let acik = false;
export const kameraAcikMi = ()          => acik;
export const kameraAcikAyarla = (v         )       => {
  acik = v;
};
