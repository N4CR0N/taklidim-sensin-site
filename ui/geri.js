// Geri sayım atışı ve ekran geçiş yönü: saf mantık (DOM yok).
// Geri sayımda kalp atışı: sayı her değiştiğinde TEK atış (CSS animasyonu bir kez, sayı değişince yeniden başlar).
// Eskiden .cd-n animasyonu "infinite" idi: 1 sn'lik serbest döngü, 200 ms'lik yoklamayla değişen sayıyla
// aynı fazda değildi; ayrıca sayım bitiminde [20,40,20] çift titreşim vardı (lub-dub).

/** Sayı değişimlerinden atış üretir: aynı sayı tekrar gelirse atış yok. */
export function atisSayaci()                                                       {
  let son                = null;
  let say = 0;
  return {
    gir(n) {
      const s = String(n);
      if (s === son) return false;
      son = s;
      say++;
      return true;
    },
    sayi: () => say,
  };
}

/** Sayı elemanını günceller; değiştiyse animasyonu bir kez yeniden başlatır. Atış olduysa true. */
export function sayiGoster(el             , n                 )          {
  const s = String(n);
  if (el.textContent === s) return false;
  el.textContent = s;
  el.classList.remove('atis');
  void el.offsetWidth; // yeniden başlat
  el.classList.add('atis');
  return true;
}

/**
 * Ekran geçiş yönü. Gezinme yığını: yeni ekran yığındaki bir önceki ekransa 'geri' (yığın kısalır),
 * değilse 'ileri' (yığın uzar). Aynı ekran: null.
 */
export function gecisYonu(yigin          , yeni        , sinir = 24)                          {
  const son = yigin[yigin.length - 1];
  if (son === yeni) return null;
  if (yigin.length >= 2 && yigin[yigin.length - 2] === yeni) {
    yigin.pop();
    return 'geri';
  }
  yigin.push(yeni);
  if (yigin.length > sinir) yigin.shift();
  return 'ileri';
}
