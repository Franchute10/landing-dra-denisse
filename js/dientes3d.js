// Motor 3D mínimo para dibujar dientes (WebGL, sin librerías) y las formas que usa.
// Medidas en milímetros. x: derecha, y: arriba, z: hacia quien mira.

/* ---------- Matrices 4x4, por columnas ---------- */
function mult(a, b) {
  const r = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++)
    r[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3];
  return r;
}
export const mover = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
export const escalar = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
export function girarX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
export function girarY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
export const unir = (...m) => m.reduce(mult);

function lente(fov, aspecto, cerca, lejos) {
  const f = 1 / Math.tan(fov / 2), d = 1 / (cerca - lejos);
  return new Float32Array([f / aspecto, 0, 0, 0, 0, f, 0, 0, 0, 0, (lejos + cerca) * d, -1, 0, 0, 2 * lejos * cerca * d, 0]);
}

/* ---------- Formas ---------- */
// Une una rejilla de puntos y calcula sus normales. vuelta: la última columna se une con la primera.
function malla(filas, columnas, vuelta, punto) {
  const pos = [], ind = [];
  for (let f = 0; f < filas; f++) for (let c = 0; c < columnas; c++)
    pos.push(...punto(f / (filas - 1), c / (vuelta ? columnas : columnas - 1)));
  const tope = vuelta ? columnas : columnas - 1;
  for (let f = 0; f < filas - 1; f++) for (let c = 0; c < tope; c++) {
    const a = f * columnas + c, b = f * columnas + (c + 1) % columnas, d = a + columnas, e = b + columnas;
    ind.push(a, d, b, b, d, e);
  }
  const nor = new Float32Array(pos.length);
  for (let i = 0; i < ind.length; i += 3) {
    const [a, b, c] = [ind[i] * 3, ind[i + 1] * 3, ind[i + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (const k of [a, b, c]) { nor[k] += n[0]; nor[k + 1] += n[1]; nor[k + 2] += n[2]; }
  }
  // En los polos los puntos coinciden: comparten la misma normal
  for (const f of [0, filas - 1]) {
    const i = f * columnas * 3;
    if (Math.abs(pos[i] - pos[i + 3]) + Math.abs(pos[i + 1] - pos[i + 4]) + Math.abs(pos[i + 2] - pos[i + 5]) > 1e-4) continue;
    const s = [0, 0, 0];
    for (let c = 0; c < columnas; c++) for (let k = 0; k < 3; k++) s[k] += nor[i + c * 3 + k];
    for (let c = 0; c < columnas; c++) for (let k = 0; k < 3; k++) nor[i + c * 3 + k] = s[k];
  }
  return { pos: new Float32Array(pos), nor, ind: new Uint16Array(ind) };
}

const pot = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

// Corona de 1 x 1 x 1, con el borde que muerde hacia +y. Luego se escala al tamaño real.
function corona(tipo) {
  const alto = tipo === 'muela' ? 0.42 : 0.6, ancho = tipo === 'muela' ? 0.62 : 0.72;
  return malla(25, 36, true, (v, u) => {
    const fi = (v - 0.5) * Math.PI, te = u * Math.PI * 2;
    const r = pot(Math.cos(fi), alto);
    let x = 0.5 * r * pot(Math.cos(te), ancho), z = 0.5 * r * pot(Math.sin(te), ancho), y = 0.5 * pot(Math.sin(fi), alto);
    const t = y + 0.5;
    if (tipo === 'muela') {
      // Cuatro puntas y los surcos entre ellas
      const arriba = Math.max(0, (t - 0.6) / 0.4);
      const surco = Math.exp(-((x / 0.1) ** 2)) + 0.8 * Math.exp(-((z / 0.09) ** 2));
      const orilla = Math.min(1, Math.hypot(x, z) / 0.42);
      y -= arriba * (0.13 * surco * (1 - 0.55 * orilla * orilla) + 0.05 * (1 - orilla));
      x *= 0.9 + 0.1 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2);
    } else if (tipo === 'premolar') {
      const arriba = Math.max(0, (t - 0.6) / 0.4);
      y -= arriba * 0.17 * Math.exp(-((z / 0.12) ** 2));
      x *= 0.88 + 0.12 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2);
    } else if (tipo === 'colmillo') {
      x *= 1 - 0.42 * t ** 4; z *= 1 - 0.6 * t * t;
      y += 0.1 * Math.max(0, t - 0.6) * (1 - Math.min(1, Math.abs(x) / 0.3));
    } else {
      // Incisivo: ancho en el borde y delgado como una pala
      x *= 0.84 + 0.16 * Math.min(1, t * 1.25); z *= 1 - 0.7 * t ** 1.4;
      z += 0.1 * (1 - (2 * x) ** 2) * t * (1 - t);
    }
    return [x, y, z];
  });
}

// Camino del arco: media elipse que sigue recta hacia atrás. s es la distancia desde el centro.
export function puntoArco(a, b, s) {
  let t = 0, l = 0, x = 0, z = 0;
  const dt = 0.006, media = Math.PI / 2;
  while (l < s && t < 2.4) {
    t += dt;
    const nx = t > media ? a + (t - media) * 0.6 : a * Math.sin(t), nz = b * (Math.cos(t) - 1);
    l += Math.hypot(nx - x, nz - z); x = nx; z = nz;
  }
  return { x, z, giro: Math.atan2(b * Math.sin(t), t > media ? 0.6 : a * Math.cos(t)) };
}

// Encía: un cordón sobre el arco de radio a x b, y el paladar o el piso que lo une.
function encia(a, b, largo) {
  const N = 72, camino = [];
  for (let i = 0; i <= N; i++) {
    const s = (i / N * 2 - 1) * largo, p = puntoArco(a, b, Math.abs(s)), lado = Math.sign(s) || 1;
    camino.push({ x: p.x * lado, z: p.z, g: p.giro * lado, f: Math.abs(s) / largo });
  }
  const cordon = malla(N + 1, 20, true, (v, u) => {
    const c = camino[Math.round(v * N)], te = u * Math.PI * 2;
    const punta = Math.sqrt(Math.max(0, 1 - Math.max(0, (c.f - 0.88) / 0.12) ** 2));
    const r = (4.3 + 2.9 * c.f) * punta, o = r * pot(Math.cos(te), 0.85), y = 5.4 * punta * pot(Math.sin(te), 0.8);
    return [c.x + Math.sin(c.g) * o, y, c.z + Math.cos(c.g) * o];
  });
  const paladar = malla(34, 25, false, (v, u) => {
    const p = puntoArco(a, b, 1 + v * largo * 0.92), w = u * 2 - 1, hondo = Math.sin(Math.min(1, v * 1.5) * Math.PI / 2);
    const pliegue = 0.45 * Math.sin(v * 58 + Math.abs(w) * 3) * Math.max(0, 1 - v * 2) * (1 - w * w) * Math.min(1, v * 9);
    return [p.x * w, 1.5 - 11 * hondo * (1 - w * w) + pliegue, p.z];
  });
  return { cordon, paladar };
}

export const FORMAS = { incisivo: () => corona('incisivo'), colmillo: () => corona('colmillo'), premolar: () => corona('premolar'), muela: () => corona('muela') };
export { encia };

/* ---------- Dibujo ---------- */
const VERTICE = `
attribute vec3 p; attribute vec3 n;
uniform mat4 camara, vista, modelo; uniform vec3 inversa;
varying vec3 vn, vp; varying float alto;
void main(){
  vec4 e = vista * modelo * vec4(p, 1.);
  vp = e.xyz; alto = p.y;
  vn = mat3(vista) * (mat3(modelo) * (n * inversa));
  gl_Position = camara * e;
}`;
// Luz pensada para esmalte: principal, relleno lila, brillo doble y borde claro
const PUNTO = `
precision mediump float;
varying vec3 vn, vp; varying float alto;
uniform vec3 color, base; uniform float diente, brillo, alfa;
void main(){
  vec3 v = normalize(-vp), n = normalize(vn);
  if (dot(n, v) < 0.) n = -n;
  vec3 l = normalize(vec3(-.45, .8, .62)), l2 = normalize(vec3(.8, .15, .5));
  float d = clamp(dot(n, l) * .62 + .38, 0., 1.), r = clamp(dot(n, l2), 0., 1.);
  vec3 c = mix(base, color, mix(1., smoothstep(-.5, -.02, alto), diente));
  vec3 sombra = c * mix(vec3(.84, .72, .80), vec3(.74, .69, .86), diente);
  vec3 t = mix(sombra, c, d * d * (3. - 2. * d)) + c * r * .1;
  float e = pow(max(dot(n, normalize(l + v)), 0.), 70.) * .85 + pow(max(dot(n, normalize(l2 + v)), 0.), 24.) * .16;
  float b = pow(1. - max(dot(n, v), 0.), 3.);
  t += e * brillo + b * .22 * mix(vec3(1.), c, .5);
  gl_FragColor = vec4(t * alfa, alfa);
}`;

export class Escena {
  constructor(lienzo) {
    const gl = lienzo.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('sin WebGL');
    this.gl = gl; this.lienzo = lienzo; this.mallas = {};
    const pieza = (tipo, texto) => {
      const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); return s;
    };
    const pr = this.pr = gl.createProgram();
    gl.attachShader(pr, pieza(gl.VERTEX_SHADER, VERTICE));
    gl.attachShader(pr, pieza(gl.FRAGMENT_SHADER, PUNTO));
    gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'n');
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('no compila: ' + gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    this.u = {};
    for (const k of ['camara', 'vista', 'modelo', 'inversa', 'color', 'base', 'diente', 'brillo', 'alfa']) this.u[k] = gl.getUniformLocation(pr, k);
    gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.medir();
  }
  cargar(nombre, m) {
    const gl = this.gl, buf = (tipo, datos) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, datos, gl.STATIC_DRAW); return b; };
    this.mallas[nombre] = { p: buf(gl.ARRAY_BUFFER, m.pos), n: buf(gl.ARRAY_BUFFER, m.nor), i: buf(gl.ELEMENT_ARRAY_BUFFER, m.ind), total: m.ind.length };
  }
  medir() {
    const c = this.lienzo, d = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d);
    if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
    this.aspecto = c.width / c.height;
  }
  // La cámara mira al punto "centro" desde "lejos" mm, con giro e inclinación
  empezar({ giro, inclina, lejos, centro, fov = 0.5 }) {
    const gl = this.gl;
    gl.viewport(0, 0, this.lienzo.width, this.lienzo.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.cam = lente(fov, this.aspecto, lejos * 0.3, lejos * 2.2);
    this.vis = unir(mover(0, 0, -lejos), girarX(inclina), girarY(giro), mover(-centro[0], -centro[1], -centro[2]));
    gl.uniformMatrix4fv(this.u.camara, false, this.cam); gl.uniformMatrix4fv(this.u.vista, false, this.vis);
    this.ultima = null;
  }
  dibujar(nombre, modelo, tam, color, { base = color, diente = 0, brillo = 1, alfa = 1 } = {}) {
    const gl = this.gl, m = this.mallas[nombre], u = this.u;
    if (this.ultima !== nombre) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
      this.ultima = nombre;
    }
    gl.uniformMatrix4fv(u.modelo, false, mult(modelo, escalar(...tam)));
    // La normal se divide dos veces por la escala, porque el modelo ya la multiplica una
    gl.uniform3f(u.inversa, 1 / tam[0] ** 2, 1 / tam[1] ** 2, 1 / tam[2] ** 2);
    gl.uniform3fv(u.color, color); gl.uniform3fv(u.base, base);
    gl.uniform1f(u.diente, diente); gl.uniform1f(u.brillo, brillo); gl.uniform1f(u.alfa, alfa);
    gl.drawElements(gl.TRIANGLES, m.total, gl.UNSIGNED_SHORT, 0);
  }
  // Dónde cae un punto 3D dentro del lienzo, de 0 a 1
  enPantalla(p) {
    const m = mult(this.cam, this.vis), v = [0, 1, 3].map((f) => m[f] * p[0] + m[4 + f] * p[1] + m[8 + f] * p[2] + m[12 + f]);
    return [(v[0] / v[2] + 1) / 2, (1 - v[1] / v[2]) / 2];
  }
}

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

// Resorte con amortiguación: sigue a su meta sin saltos
export class Resorte {
  constructor(v, fuerza = 90, freno = 17) { this.v = v; this.meta = v; this.vel = 0; this.k = fuerza; this.c = freno; }
  paso(dt) {
    for (let r = dt; r > 0; r -= 0.012) {
      const h = Math.min(r, 0.012);
      this.vel += ((this.meta - this.v) * this.k - this.vel * this.c) * h; this.v += this.vel * h;
    }
    if (Math.abs(this.meta - this.v) < 1e-4 && Math.abs(this.vel) < 1e-3) { this.v = this.meta; this.vel = 0; return false; }
    return true;
  }
  fijar(v) { this.v = this.meta = v; this.vel = 0; }
}

// Llama a pintar(dt) solo cuando el lienzo se ve y hay algo que mover. Devuelve una función para despertarlo.
export function ciclo(lienzo, pintar) {
  let visible = false, activo = false, antes = 0;
  function cuadro(t) {
    const sigue = visible && !document.hidden && pintar(Math.min(0.05, (t - antes) / 1000 || 0.016));
    antes = t;
    activo = !!sigue;
    if (activo) requestAnimationFrame(cuadro);
  }
  const despertar = () => { if (!activo && visible) { activo = true; antes = performance.now(); requestAnimationFrame(cuadro); } };
  new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; despertar(); }, { rootMargin: '80px' }).observe(lienzo);
  new ResizeObserver(despertar).observe(lienzo);
  document.addEventListener('visibilitychange', despertar);
  return despertar;
}
