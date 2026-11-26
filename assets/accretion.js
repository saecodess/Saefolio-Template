/* Crisp HD Anime Singularity & Crimson Accretion Horizon Shader:
   - Smooth volumetric spiral disk + curved gravitational lensing halo (zero wireframe slop, zero noisy 1px static grain)
   - Lean single-pass math capped at 1.35x DPR; pauses automatically when scrolled below the hero fold for 60-120fps scroll */

const VERT = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uSpin;
uniform float uClock;
uniform float uFeed;
uniform vec2 uParallax;

uniform vec3 uDisk;
uniform vec3 uStreak;
uniform vec3 uGlow;
uniform vec3 uBg;

uniform vec2 uCenter;
uniform float uHole;
uniform float uAngle;
uniform float uIncl;
uniform float uDiskRadius;
uniform float uDoppler;
uniform float uLensing;
uniform float uStars;
uniform float uVignette;
uniform float uExposure;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Smooth value noise for organic crimson plasma swirls (low-frequency, zero static sparkle)
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Crisp calm backdrop stars (zero jitter)
float starLayer(vec2 w, float scale, float dens, float t) {
  vec2 g = w * scale;
  vec2 id = floor(g);
  float h = hash12(id);
  if (h < 1.0 - dens) return 0.0;
  vec2 o = (vec2(hash12(id + 7.1), hash12(id + 3.7)) - 0.5) * 0.66;
  float dpx = length(fract(g) - 0.5 - o) / scale * uRes.y;
  float tw = 0.80 + 0.20 * sin(t * (0.7 + h) + h * 48.0);
  return exp(-dpx * dpx * 1.1) * tw * (0.42 + 0.58 * hash12(id + 2.3));
}

// Smooth multi-band cel-shaded spiral plasma intensity at polar disk coords
vec3 evalDisk(vec2 q, float r, float rin, float rMax, float time, float spin, vec3 cDisk, vec3 cStreak, vec3 cGlow, float doppler) {
  if (r < rin * 0.88 || r > rMax) return vec3(0.0);

  float theta = atan(q.y, q.x);
  float omega = 0.28 * pow(max(r, rin) / 0.28, -0.85);
  float phi = theta + time * omega + spin;
  float lr = log(max(r, 1e-4));

  // Broad flowing anime plasma arms + soft secondary stream (no dense 1px moire)
  float s1 = 0.5 + 0.5 * sin(phi * 2.0 - lr * 9.5 + noise2(vec2(cos(phi), sin(phi)) * 1.6 + lr * 2.2) * 2.4);
  float s2 = 0.5 + 0.5 * sin(phi * 5.0 - lr * 16.0 - s1 * 1.4);
  float fine = 0.5 + 0.5 * cos(phi * 3.0 - lr * 24.0 + s2 * 1.1);

  float sw = smoothstep(0.18, 0.88, mix(s1, s2, 0.45));
  float ribbon = smoothstep(0.58, 0.94, fine) * sw;

  // Radial envelope: soft bright inner collar gliding smoothly into space
  float inner = smoothstep(rin * 0.92, rin * 1.16, r);
  float outer = 1.0 - smoothstep(rMax * 0.36, rMax, r);
  float hotRim = exp(-(max(r - rin, 0.0)) / (rin * 1.15));

  float radialPower = inner * outer * (0.28 + 1.15 * hotRim);
  float relDoppler = 1.0 - doppler * (q.x / max(r, 1e-4));

  vec3 baseBody = mix(cDisk * 0.55, cDisk * 1.35, sw) * radialPower;
  vec3 hotCore = mix(cDisk * 1.2, cStreak * 1.12 + cGlow * 0.22, hotRim) * ribbon * radialPower * 1.18;
  return (baseBody * 0.55 + hotCore) * relDoppler;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float px = 1.0 / uRes.y;
  float aspect = uRes.x / uRes.y;
  vec2 uv = (frag - 0.5 * uRes) * px;

  vec2 c = vec2((uCenter.x - 0.5) * aspect, 0.5 - uCenter.y);
  vec2 p = uv - c - uParallax * 0.009;
  float d = length(p);
  vec2 dir = p / max(d, 1e-5);

  float Rh = uHole * (1.0 + 0.05 * uFeed);
  float RE = Rh * 1.78 * uLensing;
  vec2 pl = p * (1.0 - min(RE * RE / max(d * d, 1e-6), 1.42));
  vec2 uvL = pl + c;

  // Velvet obsidian sky + calm atmospheric gradient
  vec3 col = uBg + vec3(0.012, 0.006, 0.018) * smoothstep(-0.4, 0.65, uv.y + 0.25 * uv.x);
  col += uDisk * (0.042 * exp(-d / (Rh * 3.8)));

  float stars = starLayer(uvL + uParallax * 0.002, 40.0, 0.072 * uStars, uClock)
              + 0.55 * starLayer(uvL + uParallax * 0.001 + 3.7, 82.0, 0.05 * uStars, uClock);
  col += vec3(0.95, 0.90, 0.96) * stars;

  // Tilted accretion plane
  float ang = radians(uAngle) + uParallax.x * 0.022;
  float ca = cos(ang), sa = sin(ang);
  vec2 pr = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
  float incl = clamp(uIncl + uParallax.y * 0.020, 0.14, 0.85);
  vec2 q = vec2(pr.x, pr.y / incl);
  float r = length(q);
  float rin = Rh * 1.38;

  // Flat tilted equatorial disk
  vec3 diskCol = evalDisk(q, r, rin, uDiskRadius * 1.12, uTime, uSpin, uDisk, uStreak, uGlow, uDoppler);

  // Sculpted Einstein gravitational lensing halo arching softly above & below event horizon (pure chromatic tint, zero milky gray fog)
  float archMask = smoothstep(0.12, 0.88, abs(pr.y) / max(d, 1e-4));
  float archWidth = exp(-pow((d - Rh * 1.38) / (Rh * 0.58), 2.0));
  float lensedSwirl = 0.5 + 0.5 * sin(atan(abs(pr.y), pr.x) * 3.0 - log(max(d, Rh)) * 11.0 + uTime * 0.45);
  vec3 archCol = mix(uDisk * 0.72, uDisk * 1.35 + uGlow * 0.25, smoothstep(0.35, 0.92, lensedSwirl))
               * archWidth * archMask * smoothstep(Rh * 0.96, Rh * 1.24, d) * 0.48;

  // Black obsidian void sphere occluding only rear half of the equatorial disk
  float inside = 1.0 - smoothstep(Rh - px * 1.1, Rh + px * 1.1, d);
  float rearMask = smoothstep(-0.3 * px, 1.4 * px, pr.y);
  vec3 holeFill = uBg * 0.16;

  col += archCol * (1.0 - inside);
  col = mix(col, holeFill, inside);
  col += diskCol * (1.0 - inside * rearMask) * (1.0 + 0.45 * uFeed);

  // Silky razor-clean photon ring & crescent limb glow around sphere edge
  float dPx = (d - Rh) / max(px, 1e-6);
  float photonRing = exp(-pow((dPx - 0.5) / 1.55, 2.0));
  float leftCrescent = 0.48 + 0.68 * smoothstep(-0.35, 0.95, dot(dir, normalize(vec2(-0.35, 0.88))));
  float horizonBloom = exp(-max(d - Rh, 0.0) / (Rh * 0.42)) * (1.0 - inside);

  float boost = 1.0 + 0.55 * uFeed;
  col += uGlow * (photonRing * 0.98 * leftCrescent + horizonBloom * 0.22) * boost;
  col += uDisk * horizonBloom * 0.36 * boost;

  // Clean eye-comfortable tone mapping & soft text-area vignette
  col = 1.0 - exp(-col * uExposure);
  vec2 vq = uv / vec2(aspect, 1.0);
  col *= mix(1.0, smoothstep(1.06, 0.22, length(vq * vec2(1.14, 1.02))), uVignette);

  outColor = vec4(max(col, 0.0), 1.0);
}`;

const horizon = document.querySelector('.horizon');
const canvas = horizon?.querySelector('canvas');

if (horizon && canvas) {
  const palette = {
    uDisk: [0.92, 0.09, 0.21],
    uStreak: [1.0, 0.84, 0.89],
    uGlow: [1.0, 0.86, 0.90],
    uBg: [0.008, 0.006, 0.013],
  };

  const settings = {
    uHole: 0.068,
    uAngle: 13,
    uIncl: 0.29,
    uDiskRadius: 1.40,
    uDoppler: 0.30,
    uLensing: 1.0,
    uStars: 0.72,
    uVignette: 0.34,
    uExposure: 1.28,
  };

  const compact = matchMedia('(max-width: 640px)');
  const tablet = matchMedia('(max-width: 900px)');
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
  const interactive = 'a, button, input, textarea, select, label, summary, .minimal-card, .demo-shell, .capability-list, .about-grid, .community-ledger, .contact-form, dialog';

  function compileShader(gl, kind, source) {
    const sh = gl.createShader(kind);
    if (!sh) return null;
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh;
    gl.deleteShader(sh);
    return null;
  }

  let isSoftwareGl = false;

  function initHorizon() {
    let gl = null;
    try {
      gl = canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return null;
    }
    if (!gl) return null;

    const vertex = compileShader(gl, gl.VERTEX_SHADER, VERT);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = vertex && fragment ? gl.createProgram() : null;
    if (program) {
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
    }
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (program) gl.deleteProgram(program);
      return null;
    }

    const vao = gl.createVertexArray();
    gl.useProgram(program);
    gl.bindVertexArray(vao);

    for (const [name, color] of Object.entries(palette)) {
      gl.uniform3fv(gl.getUniformLocation(program, name), color);
    }
    for (const [name, value] of Object.entries(settings)) {
      gl.uniform1f(gl.getUniformLocation(program, name), value);
    }

    const [diskLoc, streakLoc, glowLoc, resolution, center, angleLoc, timeLoc, spinLoc, clockLoc, feedLoc, parallaxLoc] =
      ['uDisk', 'uStreak', 'uGlow', 'uRes', 'uCenter', 'uAngle', 'uTime', 'uSpin', 'uClock', 'uFeed', 'uParallax']
        .map((n) => gl.getUniformLocation(program, n));
    try {
      isSoftwareGl = /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(gl.RENDERER) || ''));
    } catch {}

    return (state) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;

      // Crisp native HD capped safely at 1.35x to prevent 4K fragment bloat and laptop lag
      const dpr = Math.min(devicePixelRatio || 1, 1.35);
      const pixelBudget = Math.sqrt(1500000 / Math.max(1, width * height));
      const scale = Math.max(0.35, Math.min(dpr * state.quality, pixelBudget));
      const bw = Math.max(1, Math.round(width * scale));
      const bh = Math.max(1, Math.round(height * scale));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }

      const cx = compact.matches ? 0.72 : (tablet.matches ? 0.72 : 0.56);
      const cy = compact.matches ? 0.18 : (tablet.matches ? 0.25 : 0.42);
      const od = state.overdrive || 0;

      gl.viewport(0, 0, bw, bh);
      // Smooth shift from Crimson Singularity -> Moonlight Silver-Platinum Singularity when html.is-eclipse activates
      gl.uniform3f(diskLoc, 0.92 - od * 0.16, 0.09 + od * 0.66, 0.21 + od * 0.57);
      gl.uniform3f(streakLoc, 1.0, 0.84 + od * 0.15, 0.89 + od * 0.11);
      gl.uniform3f(glowLoc, 1.0 - od * 0.02, 0.86 + od * 0.10, 0.90 + od * 0.08);
      gl.uniform2f(resolution, bw, bh);
      gl.uniform2f(center, cx, cy);
      gl.uniform1f(angleLoc, settings.uAngle);
      gl.uniform1f(timeLoc, state.time);
      gl.uniform1f(spinLoc, state.spin);
      gl.uniform1f(clockLoc, state.clock);
      gl.uniform1f(feedLoc, state.feed);
      gl.uniform2f(parallaxLoc, state.x, state.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      horizon.classList.add('is-rendered');
    };
  }

  const state = { time: 4.8, spin: 0, spinVel: 0, clock: 0, feed: 0, overdrive: 0, overdriveTarget: 0, x: 0, y: 0, quality: 1.0, progress: 0, scrollY: 0 };
  let draw = compact.matches ? null : initHorizon();
  let frame = 0;
  let last = 0;
  let slowFrames = 0;
  let held = false;
  let pointer = null;

  function heroInView() {
    return state.scrollY < Math.max(700, window.innerHeight * 0.96);
  }

  function tick(now) {
    if (compact.matches || document.hidden || document.querySelector('dialog[open]') || !heroInView()) {
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
    const elapsed = now - last;
    if (elapsed < (isSoftwareGl ? 95 : 33)) return;
    last = now;

    const step = Math.min(elapsed, 64) / 1000;
    state.clock += step;
    const ease = 1 - Math.exp(-step * 3.2);
    state.feed += ((held ? 1 : 0) - state.feed) * ease;
    state.overdrive += (state.overdriveTarget - state.overdrive) * (1 - Math.exp(-step * 5.2));
    state.time += step * (0.45 + state.feed * 1.25 + state.overdrive * 0.35);

    const targetSpin = state.progress * 0.9;
    state.spin += (targetSpin - state.spin) * (1 - Math.exp(-step * 4.5)) + state.spinVel * step;
    state.spinVel *= Math.exp(-step * 5.2);

    const x = pointer?.[0] ?? Math.sin(state.clock * 0.28) * 0.18;
    const y = pointer?.[1] ?? Math.cos(state.clock * 0.22) * 0.10;
    state.x += (x - state.x) * ease;
    state.y += (y - state.y) * ease;

    slowFrames = elapsed > 55 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames >= 12 && state.quality > 0.45) {
      state.quality = Math.max(0.45, state.quality * 0.8);
      slowFrames = 0;
    }
    draw(state);
  }

  function syncMotion() {
    const canAnimate = Boolean(draw) && !compact.matches && !prefersStill.matches && heroInView();
    if (!canAnimate || document.hidden || document.querySelector('dialog[open]')) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function trackPointer(event) {
    if (prefersStill.matches || event.pointerType === 'touch' || !heroInView()) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    pointer = [
      Math.max(-1, Math.min(1, (event.clientX / w) * 2 - 1)),
      Math.max(-1, Math.min(1, 1 - (event.clientY / h) * 2)),
    ];
  }

  window.addEventListener('pointermove', trackPointer, { passive: true });
  window.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest(interactive) || prefersStill.matches || !heroInView()) return;
    held = true;
    trackPointer(event);
  });
  document.addEventListener('pointerleave', () => {
    pointer = null;
    held = false;
  });
  for (const name of ['pointerup', 'pointercancel', 'blur']) {
    window.addEventListener(name, () => { held = false; });
  }

  window.addEventListener('portfolio:scroll', (event) => {
    state.progress = event.detail?.progress ?? state.progress;
    state.scrollY = event.detail?.y ?? window.scrollY;
    const vel = event.detail?.velocity || 0;
    if (!prefersStill.matches) {
      state.spinVel = Math.max(-0.32, Math.min(0.32, vel * 0.00016));
    }
    syncMotion();
  });

  compact.addEventListener('change', () => {
    if (!compact.matches) {
      draw ??= initHorizon();
      draw?.(state);
    }
    syncMotion();
  });
  prefersStill.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  new ResizeObserver(() => { if (!compact.matches) draw?.(state); }).observe(horizon);
  window.addEventListener('portfolio:dialog', syncMotion);
  window.addEventListener('portfolio:hero-mode', (event) => {
    const active = Boolean(event.detail?.active);
    state.overdriveTarget = active ? 1 : 0;
    state.feed = 1.0;
    state.spinVel += active ? 1.85 : -1.55;
    if (event.detail?.instant || (prefersStill.matches && !compact.matches)) {
      state.overdrive = state.overdriveTarget;
      draw?.(state);
    }
    if (!prefersStill.matches) syncMotion();
  });

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    draw = null;
    horizon.classList.remove('is-rendered');
    syncMotion();
  });

  canvas.addEventListener('webglcontextrestored', () => {
    draw = compact.matches ? null : initHorizon();
    draw?.(state);
    syncMotion();
  });

  draw?.(state);
  syncMotion();
}
