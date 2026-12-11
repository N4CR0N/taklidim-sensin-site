// Ses kaydı AudioWorklet'i: ham PCM'i 4096'lık tamponlarla ana iş parçacığına yollar
// (her 128 örnekte değil; çıtırtı ve çöp toplama duraklaması olmasın diye).
// Ana iş parçacığı kapatırken port üstünden 'dur' yollar; işçi process() içinden false döner ve serbest kalır.
class KayitIsci extends AudioWorkletProcessor {
  constructor() {
    super();
    this.tampon = new Float32Array(4096);
    this.n = 0;
    this.bitti = false;
    this.port.onmessage = (e) => {
      if (e.data === 'dur') {
        this.bitti = true;
        this.port.onmessage = null;
        this.port.close();
      }
    };
  }
  process(girdiler) {
    if (this.bitti) return false;
    const kanal = girdiler[0] && girdiler[0][0];
    if (!kanal) return true;
    for (let i = 0; i < kanal.length; i++) {
      this.tampon[this.n++] = kanal[i];
      if (this.n === this.tampon.length) {
        this.port.postMessage(this.tampon, [this.tampon.buffer]);
        this.tampon = new Float32Array(4096);
        this.n = 0;
      }
    }
    return true;
  }
}
registerProcessor('kayit-isci', KayitIsci);
