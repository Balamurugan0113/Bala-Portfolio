import { MARK } from '../components/Loader';
import { mix } from './math';

export type ShapeName = 'emblem' | 'halo' | 'net' | 'floor' | 'helix' | 'cap' | 'link' | 'deck';
export type View = { s: number; al: number; ox: number; oy: number; rx: number; ry: number };
type P3 = number[];

const PI = Math.PI;
const R = Math.random;
const jit = (p: P3, s: number) => p.map((v) => v + (R() - 0.5) * s);

/** Pixels covered by the BA mark on a 200 x 200 canvas. */
function markPixels() {
  const c = document.createElement('canvas');
  c.width = c.height = 200;
  const x = c.getContext('2d')!;
  x.scale(2, 2);
  x.lineWidth = 9;
  x.lineCap = 'square';
  x.stroke(new Path2D(MARK));
  const d = x.getImageData(0, 0, 200, 200).data;
  return Array.from({ length: 40000 }, (_, i) => i).filter((i) => d[i * 4 + 3] > 128);
}

function shapes(n: number): Record<ShapeName, (u: number, i: number) => P3> {
  const lit = markPixels();
  const nodes = Array.from({ length: 70 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 70;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r];
  });
  const edges = nodes.flatMap((a, i) =>
    nodes.map((b, j) => ({ j, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }))
      .filter((e) => e.j !== i).sort((p, q) => p.d - q.d).slice(0, 3).map((e) => [a, nodes[e.j]]));
  const side = Math.floor(Math.sqrt(n));

  return {
    emblem: () => {
      const k = lit[Math.floor(R() * lit.length)];
      return [(k % 200) / 62 - 1.61, 1.61 - Math.floor(k / 200) / 62, (R() - 0.5) * 0.42];
    },
    halo: (u) => {
      const t = R() * PI * 2;
      const r = 0.75 + R() ** 0.6 * 2.1;
      return u < 0.72
        ? [Math.cos(t) * r, Math.sin(t) * r * 1.05 + 0.1, (R() - 0.5) * 1.1 - r * 0.25]
        : [(R() - 0.5) * 4.6, (R() - 0.5) * 5, (R() - 0.5) * 3.4];
    },
    net: (u) => {
      if (u < 0.34) return jit(nodes[Math.floor(R() * 70)], 0.085);
      const [a, b] = edges[Math.floor(R() * edges.length)];
      const t = R();
      return jit(a.map((v, k) => mix(v, b[k], t)), 0.012);
    },
    floor: (_u, i) => {
      const x = ((i % side) / side) * 6.4 - 3.2;
      const z = (Math.floor(i / side) / side) * 6 - 3.6;
      return [x, Math.sin(x * 1.7 + z) * 0.17 + Math.sin(z * 2.3 - x * 0.6) * 0.13 - 0.35, z];
    },
    helix: (u) => {
      const t = R() * 2 - 1;
      if (u < 0.7) {
        const a = t * PI * 2.2 + (u < 0.35 ? 0 : PI);
        return jit([Math.cos(a) * 0.52, t * 1.25, Math.sin(a) * 0.52], 0.07);
      }
      const k = Math.round(t * 13) / 13;
      const b = k * PI * 2.2;
      const w = R() * 2 - 1;
      return jit([Math.cos(b) * 0.52 * w, k * 1.25, Math.sin(b) * 0.52 * w], 0.018);
    },
    cap: (u) => {
      if (u < 0.5) {
        const a = R() * 2 - 1;
        const b = R() * 2 - 1;
        const [p, q] = u < 0.2 ? (R() < 0.5 ? [a, Math.sign(b)] : [Math.sign(b), a]) : [a, b];
        return [(p - q) * 0.72, 0.38 + (R() - 0.5) * 0.05, (p + q) * 0.72];
      }
      if (u < 0.84) {
        const t = R() * PI * 2;
        const y = R();
        const r = 0.56 + y * 0.05;
        return [Math.cos(t) * r, 0.34 - y * 0.52, Math.sin(t) * r];
      }
      const t = R();
      return t < 0.5 ? jit([2.66 * t, 0.42, 0], 0.02) : jit([1.34, 0.42 - (t - 0.5) * 1.5, 0], t > 0.86 ? 0.13 : 0.03);
    },
    // Five floating screens, one for each featured project.
    deck: (u) => {
      const k = Math.floor(R() * 5);
      const e = R() * 2 - 1;
      const side2 = R() < 0.5 ? 1 : -1;
      const [x, y] = u < 0.5 ? (R() < 0.6 ? [e, side2] : [side2, e]) : u < 0.62 ? [e, 0.72] : u < 0.86 ? [-0.8 + R() * (0.7 + (k % 3) * 0.3), 0.35 - Math.floor(R() * 4) * 0.32] : [e, R() * 2 - 1];
      const a = (k - 2) * -0.42;
      const px = x * 0.52;
      return jit([(k - 2) * 0.74 + px * Math.cos(a), y * 0.36 + (k % 2 ? 0.2 : -0.1), -Math.abs(k - 2) * 0.32 + 0.35 - px * Math.sin(a)], 0.014);
    },
    link: (u) => {
      const t = R() * PI * 2;
      const v = R() * PI * 2;
      const r = 0.62 + Math.cos(v) * 0.13;
      const z = Math.sin(v) * 0.13;
      return u < 0.5 ? [Math.cos(t) * r - 0.36, Math.sin(t) * r, z] : [Math.cos(t) * r + 0.36, z, Math.sin(t) * r];
    },
  };
}

const VERT = `attribute vec3 a,b;attribute float r;uniform float m,ry,rx,s,asp,px,al,lt;uniform vec2 o;varying vec4 c;
void main(){
  float k=clamp(m*1.6-r*.6,0.,1.);k=k*k*(3.-2.*k);
  vec3 p=mix(a,b,k);p+=sin(k*3.14159)*.75*vec3(sin(r*41.),cos(r*57.),sin(r*91.));
  float C=cos(ry),D=sin(ry);p=vec3(p.x*C+p.z*D,p.y,p.z*C-p.x*D);
  C=cos(rx);D=sin(rx);p=vec3(p.x,p.y*C-p.z*D,p.y*D+p.z*C);
  float z=3.6-p.z;vec2 q=p.xy*s*3.6/z;
  gl_Position=z<.35?vec4(9.):vec4(q.x/asp+o.x,q.y+o.y,0.,1.);
  gl_PointSize=clamp(px*(1.1+fract(r*17.)*1.9)*3.6/z,1.,px*9.);
  float n=clamp((p.z+1.3)/2.6,0.,1.);
  vec3 cool=mix(vec3(.16,.38,.41),vec3(.45,.76,.77),n),warm=mix(vec3(.5,.33,.24),vec3(.98,.74,.56),n);
  cool=mix(cool,mix(vec3(.6,.72,.72),vec3(.08,.33,.36),n),lt);warm=mix(warm,mix(vec3(.82,.68,.56),vec3(.6,.28,.1),n),lt);
  c=vec4(mix(cool,warm,step(.52,fract(r*7.3))),al*(.28+.72*n));
}`;
const FRAG = `precision mediump float;varying vec4 c;
void main(){float e=smoothstep(.5,.3,length(gl_PointCoord-.5))*c.a;gl_FragColor=vec4(c.rgb*e,e);}`;

/** One point cloud, drawn by the graphics chip, that reshapes between scenes. Null when WebGL is unavailable. */
export function createParticles(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!ctx) return null;
  const gl = ctx;
  const phone = innerWidth < 900;
  const n = phone ? 6500 : 12000;

  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const uni = Object.fromEntries(['m', 'ry', 'rx', 's', 'asp', 'px', 'al', 'lt', 'o'].map((k) => [k, gl.getUniformLocation(program, k)]));
  const attr = Object.fromEntries(['a', 'b', 'r'].map((k) => [k, gl.getAttribLocation(program, k)]));
  Object.values(attr).forEach((i) => gl.enableVertexAttribArray(i));

  const upload = (data: Float32Array) => {
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buf;
  };
  const buffers = Object.fromEntries(Object.entries(shapes(n)).map(([name, fn]) => {
    const data = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) data.set(fn(i / n, i), i * 3);
    return [name, upload(data)];
  })) as Record<ShapeName, WebGLBuffer>;
  upload(new Float32Array(n).map(R));
  gl.vertexAttribPointer(attr.r, 1, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let dpr = 1;
  let lost = false;
  const bound: { a?: ShapeName; b?: ShapeName } = {};
  const bind = (slot: 'a' | 'b', name: ShapeName) => {
    if (bound[slot] === name) return;
    bound[slot] = name;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.vertexAttribPointer(attr[slot], 3, gl.FLOAT, false, 0, 0);
  };
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    canvas.style.display = 'none';
  });

  return {
    light: false,
    width: 0,
    height: 0,
    resize() {
      dpr = Math.min(devicePixelRatio || 1, phone ? 1.75 : 1.5);
      this.width = canvas.clientWidth;
      this.height = canvas.clientHeight;
      const w = Math.round(this.width * dpr);
      const h = Math.round(this.height * dpr);
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    },
    draw(from: ShapeName, to: ShapeName, m: number, v: View) {
      if (lost) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      bind('a', from);
      bind('b', to);
      gl.uniform1f(uni.m, m);
      gl.uniform1f(uni.ry, v.ry);
      gl.uniform1f(uni.rx, v.rx);
      gl.uniform1f(uni.s, v.s);
      gl.uniform1f(uni.asp, this.width / this.height);
      gl.uniform1f(uni.px, dpr);
      gl.uniform1f(uni.al, v.al);
      gl.uniform1f(uni.lt, this.light ? 1 : 0);
      gl.uniform2f(uni.o, v.ox, v.oy);
      gl.drawArrays(gl.POINTS, 0, n);
    },
    destroy() {
      Object.values(buffers).forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
    },
  };
}
