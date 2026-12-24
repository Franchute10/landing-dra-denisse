// Portada en 3D: los dientes de arriba salen, se caen y cambian según la edad elegida.
// js/arco.js decide qué dientes hay a cada edad; aquí solo se dibujan.
import { Escena, Resorte, ciclo, encia, FORMAS, girarX, girarY, mover, puntoArco, rgb, unir } from './dientes3d.js';

const COLOR = { leche: rgb('#F6F2EE'), permanente: rgb('#AE98E4'), nuevo: rgb('#FF8A7C'), encia: rgb('#F6B3AE'), paladar: rgb('#F9C6BF') };
const ALTO = [9.5, 8.6, 10, 8, 7.8, 7, 6.6], ALTO_LECHE = [6.4, 6, 7, 6, 6];
const FORMA = ['incisivo', 'incisivo', 'colmillo', 'premolar', 'premolar', 'muela', 'muela'];

export function montar(figura, { piezas, quieto, alPintar }) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  figura.prepend(lienzo);
  let escena;
  try { escena = new Escena(lienzo); } catch (e) { lienzo.remove(); throw e; }
  for (const k in FORMAS) escena.cargar(k, FORMAS[k]());
  const g = encia(28, 42, 64);
  escena.cargar('cordon', g.cordon); escena.cargar('paladar', g.paladar);

  const dientes = new Map();
  const a = new Resorte(27, 40, 13), b = new Resorte(38, 40, 13);
  const giro = new Resorte(0, 60, 12), inclina = new Resorte(0.86, 60, 12);
  let edad = 8, tiempo = 0, arrastre = null, primera = true;

  function poner(nueva) {
    edad = nueva; tiempo = 0;
    const av = Math.min(1, (edad - 4) / 9);
    a.meta = 23 + 5 * av; b.meta = 33 + 9 * av;
    let s = 0;
    const vistos = new Set();
    piezas.forEach((d, i) => {
      const perm = edad >= d.edad;
      if (!perm && !d.l) return;
      const m = perm ? d.p : d.l;
      for (const lado of [1, -1]) {
        const clave = (perm ? 'p' : 'l') + i + lado;
        vistos.add(clave);
        let t = dientes.get(clave);
        if (!t) {
          t = { lado, perm, forma: perm ? FORMA[i] : i > 2 ? 'muela' : FORMA[i], ancho: m[0], fondo: m[1], alto: perm ? ALTO[i] : ALTO_LECHE[i], s: new Resorte(s + m[0] / 2, 55, 15), sale: new Resorte(0, 60, 11), nuevo: new Resorte(0, 40, 13), espera: primera ? 0.05 * i : perm ? 0.12 : 0 };
          dientes.set(clave, t);
        }
        t.s.meta = s + m[0] / 2; t.sale.meta = 1; t.nuevo.meta = perm && edad === d.edad ? 1 : 0;
      }
      s += m[0];
    });
    dientes.forEach((t, k) => { if (!vistos.has(k)) t.sale.meta = 0; });
    primera = false;
    if (quieto) { a.fijar(a.meta); b.fijar(b.meta); dientes.forEach((t) => { t.s.fijar(t.s.meta); t.sale.fijar(t.sale.meta); t.nuevo.fijar(t.nuevo.meta); t.espera = 0; }); }
    despertar();
  }

  const mezcla = (x, y, t) => x.map((v, i) => v + (y[i] - v) * t);

  // El vaivén se apaga a los 15 segundos sin tocar nada, para no gastar batería
  const calma = () => Math.max(0, Math.min(1, (15 - tiempo) / 4));

  function pintar(dt) {
    tiempo += dt;
    let mueve = [a, b, giro, inclina].map((r) => r.paso(dt)).some(Boolean);
    escena.medir();
    const vaiven = quieto || arrastre ? 0 : Math.sin(tiempo * 0.55) * 0.13 * calma();
    const angosto = escena.aspecto < 1.2 ? 1.2 / escena.aspecto : 1;
    escena.empezar({ giro: giro.v + vaiven, inclina: inclina.v, lejos: 122 * angosto, centro: [0, -3, -20] });
    const sx = a.v / 28, sz = b.v / 42;
    escena.dibujar('paladar', mover(0, 0, 0), [sx, 1, sz], COLOR.paladar, { brillo: 0.35 });
    escena.dibujar('cordon', mover(0, 0, 0), [sx, 1, sz], COLOR.encia, { brillo: 0.5 });
    dientes.forEach((t, k) => {
      if (t.espera > 0) { t.espera -= dt; mueve = true; return; }
      const m1 = t.sale.paso(dt), m2 = t.s.paso(dt), m3 = t.nuevo.paso(dt);
      mueve = mueve || m1 || m2 || m3;
      if (t.sale.meta === 0 && t.sale.v < 0.03) { dientes.delete(k); return; }
      const p = puntoArco(a.v, b.v, t.s.v), v = t.sale.v, cae = t.sale.meta === 0;
      // El que sale sube desde la encía; el de leche se suelta hacia arriba y se achica
      const y = cae ? 4 + (1 - v) * 16 : 4 - (1 - v) * t.alto * 0.95, tam = cae ? Math.max(0.01, v) : 1;
      const modelo = unir(mover(p.x * t.lado, y + t.alto * 0.32, p.z), girarY(p.giro * t.lado), girarX(cae ? (1 - v) * 0.9 : t.forma === 'incisivo' ? 0.1 : 0));
      const color = t.perm ? mezcla(COLOR.permanente, COLOR.nuevo, t.nuevo.v) : COLOR.leche;
      escena.dibujar(t.forma, modelo, [t.ancho * 0.98 * tam, t.alto * tam, t.fondo * tam], color, { base: mezcla(color, COLOR.encia, 0.55), diente: 1 });
    });
    alPintar(escena.enPantalla([0, 0, -31 * sz]));
    return mueve || !!arrastre || (!quieto && calma() > 0);
  }
  const despertar = ciclo(lienzo, pintar);

  // Se gira con el dedo o el ratón. En vertical, el dedo sigue bajando por la página.
  lienzo.addEventListener('pointerdown', (e) => { arrastre = { x: e.clientX, y: e.clientY, g: giro.meta, i: inclina.meta }; lienzo.setPointerCapture(e.pointerId); despertar(); });
  lienzo.addEventListener('pointermove', (e) => {
    if (!arrastre) return;
    giro.meta = Math.max(-1.2, Math.min(1.2, arrastre.g + (e.clientX - arrastre.x) * 0.008));
    if (e.pointerType === 'mouse') inclina.meta = Math.max(0.35, Math.min(1.35, arrastre.i + (e.clientY - arrastre.y) * 0.006));
  });
  const soltar = () => { arrastre = null; tiempo = 0; giro.meta = 0; inclina.meta = 0.86; despertar(); };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); figura.classList.remove('con-3d'); });
  return { poner };
}
