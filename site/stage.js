import { picture } from './picture.js';
/* The stage: one full-screen picture at a time, and the glass of the lamp through which the next one is reached. */
const VERT = 'attribute vec2 a;varying vec2 p;uniform vec2 view;void main(){p=vec2(a.x,1.-a.y)*view;gl_Position=vec4(a*2.-1.,0.,1.);}';
const FRAG = `precision highp float;varying vec2 p;uniform vec2 view;
uniform sampler2D A,B,off,mid,near,lamp,lampb;
uniform vec4 rm,rn,rl,rlb;            // the closer shots of the facade: x, y, w, h on its picture; w 0 until they load
uniform vec4 ra,rb;            // where each picture is on screen: x, y, w, h
uniform vec4 wa,wb,ea,eb;      // wave ellipse; e: lamp x, lamp y
uniform float la,lb,asp;       // lamp radius
uniform int ka,kb,fade;        // k: 0 photograph, 1 facade, 2 plain daylight; fade: 0 one picture, 1 a dissolve, 2 through the glass
uniform float on[6];uniform vec3 tint,tintb;uniform float melt;uniform float t,mixk;
float n1(vec2 q){return sin(q.x*1.7+t*.9+sin(q.y*2.3-t*.6)*1.3)*sin(q.y*2.1-t*.7+sin(q.x*1.9+t*.5)*1.2);}
/* a closer shot laid over the wide one, with soft edges */
vec3 closer(vec3 c,sampler2D s,vec4 r,vec2 x,float k){
  if(r.z<=0.)return c;vec2 u=(x-r.xy)/r.zw,m=smoothstep(vec2(0.),vec2(.09),u)*smoothstep(vec2(0.),vec2(.09),1.-u);
  return mix(c,texture2D(s,u).rgb,m.x*m.y*k);
}
vec4 photo(sampler2D s,sampler2D lens,vec4 rl,vec4 r,vec4 w,vec4 e,float lr,vec2 q){
  vec2 u=(q-r.xy)/r.zw;float m=0.;
  if(w.z>0.){vec2 d=(u-w.xy)/w.zw;m=1.-smoothstep(.55,1.,length(d));
    vec2 l=(u-e.xy)*vec2(1.5,1.);m*=smoothstep(lr*1.55,lr*2.1,length(l));
    vec2 a=vec2(n1(u*9.),n1(u.yx*9.+4.));u+=a*m*.0045;}
  vec3 c=closer(texture2D(s,u).rgb,lens,rl,u*vec2(1536.,1024.),1.);
  float l=max(c.r,max(c.g,c.b));
  if(w.z>0.)c*=1.+m*.2*n1(u*7.+2.)*smoothstep(.2,.7,l);
  return vec4(c,1.);
}
vec4 facade(vec4 r,vec2 q){
  vec2 u=(q-r.xy)/r.zw;if(u.y<0.||u.x<0.||u.x>1.||u.y>1.)return vec4(0.);
  vec2 x=u*vec2(1536.,2048.);vec4 a=texture2D(A,u),b=texture2D(off,u);
  float c1=smoothstep(615.,690.,x.x),c2=smoothstep(890.,980.,x.x),r1=smoothstep(1195.,1250.,x.y-.075*(x.x-485.));
  float k0=mix(mix(on[0],on[1],c1),on[2],c2),k1=mix(mix(on[3],on[4],c1),on[5],c2);
  float k=mix(k0,k1,r1);
  vec4 c=mix(b,a,min(k,1.));float f=c.a*min(k,1.);c.rgb=closer(closer(closer(c.rgb,mid,rm,x,f),near,rn,x,f),lamp,rl,x,f);c.rgb*=1.+max(k-1.,0.);c.rgb*=c.a;return c;
}
vec4 at(int k,sampler2D s,sampler2D lens,vec4 rl,vec4 r,vec4 w,vec4 e,float l,vec2 q){if(k==2)return vec4(.957,.925,.867,1.);if(k==1)return facade(r,q);return photo(s,lens,rl,r,w,e,l,q);}
void main(){
  /* inside the glass everything bends a little */
  vec2 s=p+melt*view.y*.026*vec2(n1(p/view.y*3.1),n1(p.yx/view.y*2.7+3.));
  if(fade==2){vec4 a=at(ka,A,lamp,rl,ra,wa,ea,la,s),b=at(kb,B,lampb,rlb,rb,wb,eb,lb,s);vec3 c=mix(a.rgb,b.rgb,mixk),g=mix(tint,tintb,mixk);
    float y=dot(c,vec3(.35,.45,.2));c=mix(c,mix(c*(.62+.62*g)+g*.03,c*1.06,smoothstep(.5,.85,y)),melt);gl_FragColor=vec4(c,1.)*mix(a.a,1.,max(mixk,melt));return;}
  vec4 a=at(ka,A,lamp,rl,ra,wa,ea,la,p);
  gl_FragColor=fade==1?mix(a,at(kb,B,lampb,rlb,rb,wb,eb,lb,p),mixk):a;
}`;
export function stage(cv, onready) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } gl.attachShader(pr, o); }
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), u = {};
  for (const n of ['view', 'A', 'B', 'off', 'ra', 'rb', 'wa', 'wb', 'ea', 'eb', 'la', 'lb', 'ka', 'kb', 'fade', 'on', 'tint', 't', 'mixk', 'tintb', 'melt', 'mid', 'near', 'lamp', 'lampb', 'rm', 'rn', 'rl', 'rlb']) u[n] = U(n);
  gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.off, 2); gl.uniform1i(u.mid, 4); gl.uniform1i(u.near, 5); gl.uniform1i(u.lamp, 6); gl.uniform1i(u.lampb, 7);
  const tex = {};
  const load = name => tex[name] ??= picture(name, i => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    tex[name].t = t; onready(name);
  });
  const bind = (unit, name) => { const t = tex[name]?.t; if (!t) return false; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); return true; };
  const ZERO = [0, 0, 0, 0], CLOSE = [['casa-mid', 4, 'rm', [0, 772, 1024, 683]], ['casa-near', 5, 'rn', [229, 905, 510, 340]], ['casa-lamp', 6, 'rl', [409, 1024, 150, 100]]];
  function side(k, s) {
    const e = s.p;
    gl.uniform1i(u['k' + k], s.plain ? 2 : s.id === 'casa' ? 1 : 0); gl.uniform4fv(u['r' + k], s.r || [0, 0, 1, 1]);
    gl.uniform4fv(u['w' + k], e && !s.calm ? e.wave : ZERO); gl.uniform4fv(u['e' + k], e ? [e.lamp[0], e.lamp[1], 0, 0] : ZERO); gl.uniform1f(u['l' + k], e ? e.lamp[2] : 0);
  }
  const lens = (unit, at, s) => gl.uniform4fv(u[at], s.p?.close && bind(unit, s.id + '-lamp') ? s.p.close : ZERO);
  return {
    load, ready: n => !!tex[n]?.t,
    size(W, H, r) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.view, W, H); },
    draw({ a, b, tint, on, t, mix, glass }) {
      if (!a.plain && !bind(0, a.id)) return false;
      if (a.id === 'casa' && !bind(2, 'casa-off')) return false;
      if (a.id === 'casa') for (const [n, unit, at, r] of CLOSE) gl.uniform4fv(u[at], bind(unit, n) ? r : ZERO); else lens(6, 'rl', a);
      if (b) lens(7, 'rlb', b);
      const two = b && (b.plain || bind(1, b.id));
      side('a', a); side('b', two ? b : a);
      gl.uniform1fv(u.on, on); gl.uniform1f(u.t, t); gl.uniform1i(u.fade, !two || mix == null ? 0 : glass ? 2 : 1); gl.uniform1f(u.mixk, mix ?? 0);
      gl.uniform1f(u.melt, glass ? glass.melt : 0); gl.uniform3fv(u.tintb, glass ? glass.tint : tint);
      gl.uniform3fv(u.tint, tint);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
    },
  };
}
