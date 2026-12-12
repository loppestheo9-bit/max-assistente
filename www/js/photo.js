/* Fotos no chat: leitura, redução para envio à IA e melhoria de qualidade SEM alterar o conteúdo
   (só ajustes globais: níveis automáticos, contraste suave, cor e nitidez; dobra a resolução de fotos pequenas). */
const Photo = {
  load(file) { return new Promise((ok, fail) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => ok(im); im.onerror = () => fail(new Error('Não consegui abrir a imagem.')); im.src = u; }); },
  /* Versão para a IA analisar: no máximo 1568 px, JPEG. Retorna base64 sem prefixo. */
  forAI(img) {
    const k = Math.min(1, 1568 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  },
  enhance(img) {
    const up = Math.max(img.width, img.height) < 1600 ? 2 : 1;
    const c = document.createElement('canvas'); c.width = img.width * up; c.height = img.height * up;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data, n = d.length;
    // 1) Níveis automáticos por canal (corta 0,5% de cada ponta) — corrige foto apagada/escura
    const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
    for (let i = 0; i < n; i += 4) { hist[0][d[i]]++; hist[1][d[i + 1]]++; hist[2][d[i + 2]]++; }
    const px = n / 4, cut = px * 0.005, lo = [], hi = [];
    for (let ch = 0; ch < 3; ch++) { let s = 0, a = 0; while (a < 255 && (s += hist[ch][a]) < cut) a++; s = 0; let b = 255; while (b > 0 && (s += hist[ch][b]) < cut) b--; lo[ch] = a; hi[ch] = Math.max(b, a + 1); }
    // usa a média dos canais para não mudar o equilíbrio de cor da foto
    const L = (lo[0] + lo[1] + lo[2]) / 3, H = (hi[0] + hi[1] + hi[2]) / 3, lut = new Uint8ClampedArray(256);
    for (let v = 0; v < 256; v++) { let t = (v - L) / (H - L); t = Math.min(1, Math.max(0, t)); lut[v] = t * 255; }
    for (let i = 0; i < n; i += 4) {
      let r = lut[d[i]], g = lut[d[i + 1]], b = lut[d[i + 2]];
      const m = (r + g + b) / 3; r = m + (r - m) * 1.08; g = m + (g - m) * 1.08; b = m + (b - m) * 1.08; // cor +8%
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    // 2) Nitidez (unsharp mask 3x3 leve)
    const w = c.width, h = c.height, base = new Uint8ClampedArray(d), amt = up > 1 ? 0.55 : 0.35;
    for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) {
      const i = (y * w + xx) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const blur = (base[i - 4 + ch] + base[i + 4 + ch] + base[i - w * 4 + ch] + base[i + w * 4 + ch] + base[i + ch] * 4) / 8;
        d[i + ch] = base[i + ch] + (base[i + ch] - blur) * amt * 2;
      }
    }
    x.putImageData(id, 0, 0);
    return c.toDataURL('image/jpeg', 0.95);
  }
};
