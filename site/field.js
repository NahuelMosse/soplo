import { picture } from './picture.js';
/* The lamps by day: hanging glass that can be pushed, and the stain the sun leaves on the wall. One canvas blended as hard light, where 0.5 leaves the wall as it is. */
import { SHAPE } from './lamps.js';
const VERT = 'attribute vec2 a;uniform vec2 view,at,src;uniform vec4 box,m;varying vec2 uv;void main(){vec2 t=mix(box.xy,box.zw,a);uv=t/1254.;vec2 d=t-src;vec2 p=at+vec2(m.x*d.x+m.y*d.y,m.z*d.x+m.w*d.y);gl_Position=vec4(p.x/view.x*2.-1.,1.-p.y/view.y*2.,0.,1.);}';
const FRAG = `precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform int mode;uniform float k;
void main(){vec4 t=texture2D(tex,mode==5?vec2(uv.x,k):uv);
  if(mode==5){gl_FragColor=vec4(t.rgb,1.);return;}
  gl_FragColor=vec4(mix(vec3(.5),t.rgb,k),1.);}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SUN = [.4, .8];

export class Lamp {
  constructor(type, place) { this.type = type; this.place = place; this.dx = 0; this.v = 0; this.held = null; this.seed = Math.random() * 9; }
  step(dt, now, calm) {
    const p = this.p = this.place(); this.R = Math.max(260, p.y - p.top + 200);
    const lim = Math.min(this.R * .5, 260);
    if (this.held != null) { this.v = (clamp(this.held, -lim, lim) - this.dx) * 13; this.dx += this.v * dt; }
    else { const w = 2100 / this.R; this.v += (-w * 1.5 * this.dx - .5 * this.v) * dt; this.dx = clamp(this.dx + this.v * dt, -lim, lim); }
    const d = this.dx + (calm ? 0 : Math.sin(now * .7 + this.seed) * .0045 * this.R);
    this.a = Math.asin(clamp(d / this.R, -.8, .8)); this.x = p.x + d; this.y = p.y - this.R * (1 - Math.cos(this.a)); this.k = p.d / SHAPE[this.type].unit;
  }
  push(v) { this.v += v; }
}
export function field(cv, onready) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: true }); if (!gl) return null;
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}, tex = {}; for (const n of ['view', 'at', 'src', 'box', 'm', 'mode', 'k']) U[n] = gl.getUniformLocation(p, n);
  gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR);
  let H = 1, ratio = 1;
  function need(name) {
    if (name in tex) return tex[name]; tex[name] = null;
    picture(name, i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex[name] = t; onready(); });
    return null;
  }
  function quad(mode, name, box, src, at, m, k) { const t = need(name); if (!t) return; gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U.mode, mode); gl.uniform4f(U.box, ...box); gl.uniform2f(U.src, ...src); gl.uniform2f(U.at, ...at); gl.uniform4f(U.m, ...m); gl.uniform1f(U.k, k); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  /* the lamp's own shadow, thrown by the afternoon sun on the wall 30 cm behind it: it swings with the lamp */
  function shade(l) {
    const s = SHAPE[l.type], d = 30 * s.unit / s.cm * l.k; hang(l, l.type + '-sun', [l.x + SUN[0] * d, l.y + SUN[1] * d], 34, .07);
  }
  function hang(l, name, at, cord, row) {
    const s = SHAPE[l.type], c = Math.cos(-l.a) * l.k, n = Math.sin(-l.a) * l.k, m = [c, -n, n, c], up = (at[1] - l.p.top) / l.k / Math.cos(l.a) - s.c[1];
    if (up > 0) quad(5, name, [s.cx - cord, -up, s.cx + cord, .5], s.c, at, m, row);
    quad(0, name, [0, Math.max(0, -up), 1254, 1254], s.c, at, m, 1);
  }
  return {
    need, size(w, h, r) { H = h; ratio = r; cv.width = Math.round(w * r); cv.height = Math.round(h * r); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.view, w, h); },
    draw(list, top, bottom) {
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(.5, .5, .5, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      const y0 = clamp(top, 0, H), y1 = clamp(bottom, 0, H); if (y1 <= y0) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.round((H - y1) * ratio), cv.width, Math.round((y1 - y0) * ratio));
      const seen = list.filter(l => l.p && l.y > -H && l.y < H * 1.8);
      for (const l of seen) shade(l); for (const l of seen) hang(l, l.type + '-day', [l.x, l.y], 13, .006);
    },
  };
}
