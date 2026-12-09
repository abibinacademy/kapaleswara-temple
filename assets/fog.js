/* Drifting mist: a full-screen fragment shader of layered noise.
   window.Fog.set(density) lets the page thicken or thin it per section. */
(function () {
  var cv = document.getElementById('fog');
  if (!cv) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gl = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false });
  if (!gl) { cv.style.background = 'radial-gradient(60% 40% at 50% 70%,#c9d1d814,transparent)'; return; }

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision mediump float;',
    'uniform vec2 r;uniform float t;uniform vec2 m;uniform float d;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*2.2;',
    ' p+=m*.15;',
    ' float q=fbm(p+vec2(t*.018,t*.006));',
    ' float w=fbm(p*1.3+q*1.6+vec2(-t*.024,t*.01));',
    ' float f=smoothstep(.35,.95,w);',
    ' float low=smoothstep(1.,.05,uv.y);',
    ' float a=f*(.18+.55*low)*d;',
    ' vec3 c=mix(vec3(.62,.68,.75),vec3(1.,.82,.6),smoothstep(.55,0.,distance(uv,vec2(.5,.42)))*.35);',
    ' gl_FragColor=vec4(c,a*.85);',
    '}'
  ].join('\n');

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'),
      uM = gl.getUniformLocation(pr, 'm'), uD = gl.getUniformLocation(pr, 'd');

  var scale = 0.5, mx = 0, my = 0, tx = 0, ty = 0, dens = 1, target = 1, t0 = performance.now();
  function size() {
    cv.width = Math.round(innerWidth * scale);
    cv.height = Math.round(innerHeight * scale);
    gl.viewport(0, 0, cv.width, cv.height);
  }
  size();
  addEventListener('resize', size);
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });

  var visible = true;
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; });

  function frame(now) {
    mx += (tx - mx) * .02; my += (ty - my) * .02; dens += (target - dens) * .03;
    if (visible) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, still ? 20 : (now - t0) / 1000);
      gl.uniform2f(uM, mx, -my);
      gl.uniform1f(uD, dens);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (!still) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.Fog = { set: function (v) { target = v; if (still) requestAnimationFrame(frame); } };
})();
