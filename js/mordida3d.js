// Las cuatro señales en 3D: una sola boca que cambia de mordida según lo que se está leyendo.
// js/movimiento.js avisa qué señal toca.
import { Escena, Resorte, ciclo, encia, FORMAS, girarX, girarY, mover, escalar, puntoArco, rgb, unir } from './dientes3d.js';

// [ancho, alto, fondo], del centro hacia atrás
const ARRIBA = [[8.5, 9.8, 7], [6.6, 8.8, 6.2], [7.6, 10, 8], [7, 8.4, 9.2], [6.8, 8, 9.2], [10.2, 7.4, 11], [9.8, 7, 11]];
const ABAJO = [[5.4, 8.8, 5.8], [5.9, 9, 6.2], [6.8, 10, 7.6], [7, 8.4, 7.8], [7.1, 8, 8.2], [11, 7.4, 10.4], [10.4, 7, 10]];
const FORMA = ['incisivo', 'incisivo', 'colmillo', 'premolar', 'premolar', 'muela', 'muela'];
const BLANCO = rgb('#F6F2EE'), CORAL = rgb('#FF9184'), ENCIA = rgb('#C9B8EC');

// Posición de la mandíbula y de los dientes de arriba en cada caso
const NORMAL = { x: 0, z: 0, abre: 0, ancho: 1, salen: 0, guia: 0, giro: 0.5, inclina: 0.12 };
const CASOS = [
  { z: 8.5, ancho: 1.07, giro: 1.02 },
  { z: -2.5, salen: 1, giro: 1.08 },
  { abre: 1, giro: 0.12, inclina: 0.03 },
  { x: 5.6, guia: 1, giro: 0, inclina: 0.03 }
].map((c) => Object.assign({}, NORMAL, c));

export function montar(caja, quieto) {
  const lienzo = document.createElement('canvas');
  lienzo.setAttribute('role', 'img');
  caja.append(lienzo);
  let escena;
  try { escena = new Escena(lienzo); } catch (e) { lienzo.remove(); throw e; }
  for (const k in FORMAS) escena.cargar(k, FORMAS[k]());
  const g1 = encia(28, 42, 60), g2 = encia(25.5, 39.5, 56);
  escena.cargar('arriba', g1.cordon); escena.cargar('cielo', g1.paladar); escena.cargar('abajo', g2.cordon);

  const e = {};
  for (const k in NORMAL) e[k] = new Resorte(NORMAL[k], 34, 10.5);
  let tiempo = 0, arrastre = null, extra = new Resorte(0, 60, 12);

  function fila(medidas, a, b, arriba, base) {
    let s = 0;
    medidas.forEach(([ancho, alto, fondo], i) => {
      const p = puntoArco(a, b, s + ancho / 2), frente = [1, 0.85, 0.35][i] || 0;
      s += ancho;
      for (const lado of [1, -1]) {
        const y = arriba ? alto / 2 - (i < 3 ? 1.6 : 0) : -alto / 2 + (i < 3 ? 1.2 : 0.4);
        const sale = arriba ? e.salen.v * frente : 0, color = arriba ? BLANCO : CORAL;
        const m = unir(base, mover(p.x * lado, y + sale * 0.8, p.z + sale * 5), girarY(p.giro * lado), girarX(arriba ? -sale * 0.5 : 0), escalar(1, arriba ? -1 : 1, 1));
        escena.dibujar(FORMA[i], m, [ancho * 0.98, alto, fondo], color, { base: color.map((v, k) => v * 0.45 + ENCIA[k] * 0.55), diente: 1 });
      }
    });
  }

  // El vaivén se apaga a los 15 segundos, para no gastar batería
  const calma = () => Math.max(0, Math.min(1, (15 - tiempo) / 4));

  function pintar(dt) {
    tiempo += dt;
    let mueve = extra.paso(dt);
    for (const k in e) mueve = e[k].paso(dt) || mueve;
    escena.medir();
    const lejos = (142 + 16 * Math.sin(e.giro.v)) * Math.max(1, 1.14 / escena.aspecto);
    escena.empezar({ giro: e.giro.v + extra.v + (quieto ? 0 : Math.sin(tiempo * 0.6) * 0.05 * calma()), inclina: e.inclina.v, lejos, centro: [0, 0, -15 - 7 * Math.sin(e.giro.v)] });
    const fijo = mover(0, 0, 0);
    escena.dibujar('cielo', mover(0, 11.5, 0), [1, -0.45, 1], ENCIA, { brillo: 0.2 });
    escena.dibujar('arriba', mover(0, 11.5, e.salen.v), [1, 1, 1], ENCIA, { brillo: 0.45 });
    fila(ARRIBA, 28, 42, true, fijo);
    // La mandíbula gira desde atrás, como la articulación
    const mandibula = unir(mover(e.x.v, 0, -40), girarX(e.abre.v * 0.25), mover(0, 0, 36.2 + e.z.v), escalar(e.ancho.v, 1, 1));
    escena.dibujar('abajo', unir(mandibula, mover(0, -11.5, 0)), [1, 1, 1], ENCIA, { brillo: 0.45 });
    fila(ABAJO, 25.5, 39.5, false, mandibula);
    if (e.guia.v > 0.02) {
      const morado = rgb('#46307F'), o = { brillo: 0, alfa: Math.min(1, e.guia.v) };
      escena.dibujar('muela', mover(0, 9, 8), [0.9, 19, 0.9], morado, o);
      escena.dibujar('muela', mover(e.x.v, -10, 8), [0.9, 19, 0.9], rgb('#B23A2F'), o);
    }
    return mueve || !!arrastre || (!quieto && calma() > 0);
  }
  const despertar = ciclo(lienzo, pintar);

  lienzo.addEventListener('pointerdown', (ev) => { arrastre = { x: ev.clientX, v: extra.meta }; lienzo.setPointerCapture(ev.pointerId); despertar(); });
  lienzo.addEventListener('pointermove', (ev) => { if (arrastre) extra.meta = Math.max(-1.4, Math.min(1.4, arrastre.v + (ev.clientX - arrastre.x) * 0.009)); });
  const soltar = () => { arrastre = null; tiempo = 0; extra.meta = 0; despertar(); };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);

  return function mostrar(i, texto) {
    const c = CASOS[i];
    tiempo = 0;
    for (const k in e) quieto ? e[k].fijar(c[k]) : (e[k].meta = c[k]);
    lienzo.setAttribute('aria-label', texto);
    despertar();
  };
}
