// Draws a photograph under a moving light.
//
// Each photograph has a small companion map (public/photos/*-light.webp): red marks the metal,
// green is depth. Its brightest facets are listed in facets.json; only those can flash.
// If WebGL is missing or too slow, the same camera moves the plain <img> instead.

const PHOTO_VS = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const PHOTO_FS = `
precision highp float;
uniform sampler2D uPhoto, uMap;
uniform vec2 uSize, uTilt, uLight, uTexel;
uniform vec3 uView, uMetal;
uniform float uRatio, uDpr, uAmbient, uRadius, uGold, uSweep, uShine;
float lum(vec2 uv) { return dot(texture2D(uPhoto, uv).rgb, vec3(0.3, 0.59, 0.11)); }
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 uv = (px - uView.xy) / vec2(uView.z, uView.z / uRatio);
  uv += (texture2D(uMap, uv).g - 0.4) * uTilt;
  float metal = texture2D(uMap, uv).r;
  vec3 photo = texture2D(uPhoto, uv).rgb * mix(vec3(1.0), uMetal, metal);

  vec2 toLight = (uLight - uv) * vec2(uRatio, 1.0);
  float spot = exp(-dot(toLight, toLight) / (uRadius * uRadius));

  // The photograph's own light and shade stands in for the relief of the metal.
  vec2 slope = vec2(lum(uv + vec2(uTexel.x, 0.0)) - lum(uv - vec2(uTexel.x, 0.0)),
                    lum(uv + vec2(0.0, uTexel.y)) - lum(uv - vec2(0.0, uTexel.y)));
  vec3 normal = normalize(vec3(-slope * 5.0, 1.0));
  float shine = pow(max(0.0, dot(normal, normalize(vec3(toLight, 0.32)))), 10.0);

  vec3 colour = photo * mix(uAmbient, 1.0, spot * smoothstep(0.0, 0.5, uAmbient));
  colour += photo * uMetal * metal * shine * spot * uShine;
  // Opening: the metal answers the lamp before anything else does.
  float reached = smoothstep(uSweep, uSweep - 0.28, uv.y);
  colour = max(colour, photo * vec3(1.1, 0.95, 0.75) * metal * reached * uGold);
  gl_FragColor = vec4(colour, 1.0);
}`;

const STAR_VS = `
attribute vec3 p;
attribute vec3 seed;
uniform vec2 uSize, uTilt, uLight;
uniform vec3 uView;
uniform float uRatio, uDpr, uTime, uRadius, uStars, uSweep, uStarSize;
varying float vPower;
varying vec3 vTint;
uniform float uPrism;
void main() {
  vec2 uv = p.xy - (p.z - 0.4) * uTilt;
  vec2 px = uView.xy + uv * vec2(uView.z, uView.z / uRatio);
  vec2 toLight = (uLight - p.xy) * vec2(uRatio, 1.0);
  float spot = exp(-dot(toLight, toLight) / (uRadius * uRadius * 1.6));
  // Every facet faces its own way, so it flashes only when the light crosses that angle.
  float facet = sin(dot(toLight, (seed.xy - 0.5) * 44.0) + seed.z * 6.2832 + uTime * (0.35 + seed.x * 0.5));
  vPower = smoothstep(0.74, 1.0, facet) * (0.22 + spot) * uStars * smoothstep(uSweep, uSweep - 0.15, p.y);
  vTint = mix(vec3(1.0, 0.9, 0.7), 0.72 + 0.28 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + seed.y + facet)), uPrism);
  gl_Position = vec4(px.x / uSize.x * 2.0 - 1.0, 1.0 - px.y / uSize.y * 2.0, 0.0, 1.0);
  gl_PointSize = vPower < 0.02 ? 0.0 : uStarSize * (0.45 + seed.z * 0.75) * (0.4 + 0.6 * min(vPower, 1.0)) * uDpr;
}`;

const STAR_FS = `
precision mediump float;
varying float vPower;
varying vec3 vTint;
void main() {
  vec2 q = abs(gl_PointCoord * 2.0 - 1.0);
  float edge = max(0.0, 1.0 - length(q));
  float arms = exp(-q.x * 26.0) * exp(-q.y * 2.6) + exp(-q.y * 26.0) * exp(-q.x * 2.6);
  float core = exp(-dot(q, q) * 55.0);
  gl_FragColor = vec4(vTint * (arms + core) * edge * min(vPower, 1.2), 1.0);
}`;

function program(gl, vs, fs) {
  const prog = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(prog, shader);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  const uniforms = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const { name } = gl.getActiveUniform(prog, i);
    uniforms[name] = gl.getUniformLocation(prog, name);
  }
  return { prog, uniforms };
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

function createRenderer(canvas, img, map, facets) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const photo = program(gl, PHOTO_VS, PHOTO_FS);
  const stars = program(gl, STAR_VS, STAR_FS);
  if (!photo || !stars) return null;

  const upload = (unit, source, filter) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  };
  upload(0, img, gl.LINEAR);
  upload(1, map, gl.LINEAR);
  if (gl.getError() !== gl.NO_ERROR) return null;

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const count = facets.length / 3;
  const data = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    data.set(facets.slice(i * 3, i * 3 + 3), i * 6);
    data.set([Math.random(), Math.random(), Math.random()], i * 6 + 3);
  }
  const points = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.blendFunc(gl.ONE, gl.ONE);

  const ratio = img.naturalWidth / img.naturalHeight;
  const set = ({ uniforms: u }, values) => {
    for (const [name, value] of Object.entries(values)) {
      if (!u[name]) continue;
      if (typeof value === "number") gl.uniform1f(u[name], value);
      else if (value.length === 2) gl.uniform2fv(u[name], value);
      else gl.uniform3fv(u[name], value);
    }
  };

  return {
    draw(W, H, dpr, s) {
      const w = Math.round(W * dpr);
      const h = Math.round(H * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const values = {
        uSize: [W, H], uDpr: dpr, uRatio: ratio, uTexel: [1.2 / 1920, (1.2 / 1920) * ratio],
        uView: [s.x, s.y, s.w], uTilt: s.tilt, uLight: s.light, uRadius: s.radius, uAmbient: s.ambient,
        uGold: s.gold, uSweep: s.sweep, uShine: s.shine, uStars: s.stars, uStarSize: s.starSize,
        uPrism: s.prism, uMetal: s.metal, uTime: s.time,
      };

      gl.disable(gl.BLEND);
      gl.useProgram(photo.prog);
      gl.uniform1i(photo.uniforms.uPhoto, 0);
      gl.uniform1i(photo.uniforms.uMap, 1);
      set(photo, values);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const corner = gl.getAttribLocation(photo.prog, "p");
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.useProgram(stars.prog);
      set(stars, values);
      gl.bindBuffer(gl.ARRAY_BUFFER, points);
      const p = gl.getAttribLocation(stars.prog, "p");
      const seed = gl.getAttribLocation(stars.prog, "seed");
      gl.enableVertexAttribArray(p);
      gl.enableVertexAttribArray(seed);
      gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(seed, 3, gl.FLOAT, false, 24, 12);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

// update({ W, H, dt, time, pointer }) returns where the photograph sits and how it is lit.
// onReady runs once the light takes over from the plain photograph.
export function startLightStage({ frame, img, mapSrc, facets, update, onReady }) {
  let renderer = null;
  let canvas = null;
  let raf = 0;
  let last = 0;
  let stopped = false;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let slow = 0;
  const pointer = { x: 0, y: 0, at: -Infinity };

  const onPointer = (event) => {
    const box = frame.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    pointer.at = performance.now();
  };

  const dropLight = () => {
    renderer = null;
    canvas?.remove();
    canvas = null;
    frame.classList.remove("is-lit");
  };

  const lightUp = async () => {
    try {
      const [map] = await Promise.all([loadImage(mapSrc), img.decode()]);
      if (stopped) return;
      canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      renderer = createRenderer(canvas, img, map, facets);
      if (!renderer) {
        canvas = null;
        frame.classList.add("is-plain");
        return;
      }
      canvas.addEventListener("webglcontextlost", dropLight);
      onReady?.();
      frame.append(canvas);
      frame.classList.add("is-lit");
    } catch {
      frame.classList.add("is-plain"); // the plain photograph stays
    }
  };

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const gap = last ? now - last : 16;
    last = now;
    // A device that cannot keep up gets fewer pixels first, then the plain photograph.
    if (renderer && gap < 250) {
      slow = gap > 30 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 40) {
        slow = 0;
        if (dpr > 1) dpr = 1;
        else dropLight();
      }
    }
    const W = frame.clientWidth;
    const H = frame.clientHeight;
    const s = update({ W, H, dt: Math.min(gap, 50) / 1000, time: now / 1000, now, pointer });
    if (renderer) renderer.draw(W, H, dpr, { ...s, time: now / 1000 });
    else {
      img.style.width = `${W}px`;
      img.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) scale(${s.w / W})`;
    }
  };

  // Nothing runs while the stage is off screen.
  const watcher = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    last = 0;
    if (entry.isIntersecting) raf = requestAnimationFrame(tick);
  });
  watcher.observe(frame);
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      img.loading = "eager";
      lightUp();
    },
    { rootMargin: "100% 0px" },
  );
  near.observe(frame);
  window.addEventListener("pointermove", onPointer, { passive: true });

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    watcher.disconnect();
    near.disconnect();
    window.removeEventListener("pointermove", onPointer);
    canvas?.removeEventListener("webglcontextlost", dropLight);
    renderer?.destroy();
    dropLight();
    frame.classList.remove("is-plain");
    img.removeAttribute("style");
  };
}

export const STACKED = "(max-width: 799px), (max-aspect-ratio: 6/5)"; // same as globals.css
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
// Frame-rate independent follow: closes the gap with a time constant in seconds.
export const follow = (from, to, dt, seconds) => from + (to - from) * (1 - Math.exp(-dt / seconds));
