// Objetos 3D pre-renderizados (ferramenta sprites.py): sequencias WebP com transparencia.
const S = {};
/** Carrega todas as sequencias. Memoria: largura x altura x 4 x quadros; manter o projeto abaixo de uns 200 MB. */
export async function loadSprites() {
  const r = await fetch('sprites/index.json').catch(() => null); if (!r || !r.ok) return S;
  const I = await r.json();
  await Promise.all(Object.entries(I).map(async ([k, { n, w, h }]) => {
    const f = await Promise.all(Array.from({ length: n }, (_, i) => fetch(`sprites/${k}_${String(i).padStart(3, '0')}.webp`).then(r => r.blob()).then(createImageBitmap)));
    S[k] = { n, w, h, f };
  }));
  return S;
}
/** Desenha a sequencia k centrada em (x,y). p = posicao 0..1; loop=true da a volta (p qualquer). o: w (largura em px), sx, sy, rot, a (opacidade). */
export function sprite(g, k, p, x, y, { w, sx = 1, sy = 1, rot = 0, a = 1, loop = false } = {}) {
  const s = S[k]; if (!s) throw new Error('sprite ausente: ' + k);
  const i = loop ? Math.floor(((p % 1) + 1) % 1 * s.n) % s.n : Math.round(Math.max(0, Math.min(1, p)) * (s.n - 1));
  const W = w ?? s.w, H = W * s.h / s.w; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.globalAlpha *= a; g.drawImage(s.f[i], -W / 2, -H / 2, W, H); g.restore();
}
export const spriteInfo = k => S[k];
