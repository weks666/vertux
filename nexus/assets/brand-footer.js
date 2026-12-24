// Interactive wordmark and pinched light inspired by UI HUB Footer, Jainil
// https://21st.dev/@Jainil/components/ui-hub-footer
(() => {
  'use strict';

  // Match body[data-page] or footer[data-brand]. A product also owns its "-…" pages.
  const settings = {
    words: { studio: 'STUDIO', invest: 'INVEST', plans: 'INVEST', confectionery: 'PASTRY' },
    nexus: 'NEXUS',
    fallback: 'VERTUX',
    ink: { top: '#f4eeff', middle: '#c6afff', base: '#8862ed', glyph: '#9169ed', lit: '#e6d3ff' },
    warmInk: { top: '#fff1db', middle: '#ffb468', base: '#f27523', glyph: '#ff8e36', lit: '#ffe0ad' },
    motion: { revealMs: 2400, sweepMs: 5600, fps: 36, columns: 202 },
    beam: { enabled: true, color: '#9573ff', intensity: .62, warmColor: '#ff852e', warmIntensity: .54, speed: .26, fps: 20 }
  };

  const footer = document.querySelector('footer.site-footer, footer.footer');
  if (!footer) return;
  const product = footer.dataset.brand || document.body.dataset.page || '';
  const key = Object.keys(settings.words).find(id => product === id || product.startsWith(id + '-'));
  const nexus = footer.classList.contains('site-footer');
  const word = settings.words[key] || (nexus ? settings.nexus : settings.fallback);
  const warm = word === 'PASTRY';
  const colors = warm ? settings.warmInk : settings.ink;
  const { motion, beam } = settings;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
  const save = navigator.connection?.saveData || navigator.hardwareConcurrency <= 2;
  const stage = document.createElement('div');
  const light = document.createElement('div');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  stage.className = 'vx-mark';
  stage.setAttribute('aria-hidden', 'true');
  stage.dataset.word = word;
  canvas.className = 'vx-letters';
  light.className = 'vx-beam is-still';
  const rayColor = warm ? beam.warmColor : beam.color;
  stage.style.setProperty('--ray', rayColor);
  light.style.opacity = warm ? beam.warmIntensity : beam.intensity;
  light.hidden = !beam.enabled;
  stage.append(light, canvas);
  footer.classList.add('vx-footer');
  footer.insertBefore(stage, footer.querySelector('.footer-bottom'));

  // Narrow transparent field, drawn at a lower cadence than the letters. The
  // horizontal coordinate follows the fibres through a gently moving waist.
  function lightField() {
    const surface = document.createElement('canvas');
    const gl = surface.getContext('webgl', {
      antialias: false, depth: false, stencil: false, powerPreference: 'low-power'
    });
    if (!gl) return null;
    // The 2D letters can keep moving without compiling a disabled beam.
    if (!beam.enabled) return { resize() {}, draw() {} };
    function shader(type, source) {
      const handle = gl.createShader(type);
      gl.shaderSource(handle, source);
      gl.compileShader(handle);
      gl.attachShader(program, handle);
      gl.deleteShader(handle);
    }
    const program = gl.createProgram();
    shader(gl.VERTEX_SHADER, `
      attribute vec2 vertex;
      varying vec2 uv;
      void main(){
        uv = vertex * vec2(.5,-.5) + .5;
        gl_Position = vec4(vertex,0.,1.);
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform float t;
      uniform vec3 ink;
      uniform sampler2D grain;
      void main(){
        float y = uv.y;
        float waist = y - .62 + .025 * sin(t);
        float axis = .5 + .24*waist - .18*waist*waist + .022*sin(3.5*y+t);
        float width = .155 + .82*waist*waist;
        float x = (uv.x-axis)/width;
        float u = x + .054*sin(x*4.0 + y*4.0 - t) + .035*sin(y*5. + t*.4);
        float v = .15*y - t*.075;
        vec3 fine = texture2D(grain, vec2(u*.32, v)).rgb;
        vec3 band = texture2D(grain, vec2(u*.022 + .5, v*.4)).rgb;
        float threads = pow(fine.r, 4.) * .7 + fine.g * .22 + .08;
        float fold = .26 + 1.4*band.r*band.r;
        float light = exp(-2.1*x*x)*(.155 + threads*fold);
        light += exp(-5.*(x+.22)*(x+.22))*.11;
        light *= .86 + .14*sin(y*7.-t*1.7);
        vec3 tint = mix(ink,vec3(1.), min(1., light*.84 + .22*fine.b));
        float a = min(.85, light);
        gl_FragColor = vec4(tint*a, a);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const index = gl.getAttribLocation(program, 'vertex');
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 2, gl.FLOAT, false, 0, 0);
    const noise = new Uint8Array(512 * 32 * 4);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 256;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 32, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const rgb = rayColor.slice(1).match(/../g).map(hex => parseInt(hex,16) / 255);
    gl.uniform3fv(gl.getUniformLocation(program, 'ink'), rgb);
    const clock = gl.getUniformLocation(program, 't');
    surface.addEventListener('webglcontextlost', () => {
      light.classList.add('is-still');
      surface.remove();
      field = null;
      refresh();
    });
    light.append(surface);
    light.classList.remove('is-still');
    return {
      resize() {
        const scale = Math.min(1, (small ? 480 : 860) / light.clientWidth);
        surface.width = Math.round(light.clientWidth * scale);
        surface.height = Math.round(light.clientHeight * scale);
        gl.viewport(0, 0, surface.width, surface.height);
      },
      draw(ms) {
        gl.uniform1f(clock, ms * beam.speed / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  const glyphs = '+*=#%-:.';
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => n * n * (3 - 2 * n);
  const layer = () => document.createElement('canvas');
  const face = layer(), atlas = layer(), resting = layer();
  const sparks = [];
  const ptr = { active: false, x: 0, y: 0, sx: 0, sy: 0, strength: 0 };
  const font = 'Rubik';
  let field, visible = false, dirty = true, animation = false;
  let width, height, cell, tile, particles, dust;
  let raf = 0, last = 0, elapsed = 0, lastRay = -Infinity;
  let quality = small ? .77 : 1, late = 0;

  function build() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    light.style.setProperty('--headroom', stage.offsetTop + 'px');
    const scale = Math.min(devicePixelRatio, small ? 1.5 : 2, Math.sqrt(2300000 / (width * height)));
    canvas.width = face.width = Math.round(width * scale);
    canvas.height = face.height = Math.round(height * scale);
    const solid = face.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    solid.setTransform(scale, 0, 0, scale, 0, 0);

    // Measure the ink bounds, including the round overshoot of S and O.
    const mask = layer();
    mask.width = width;
    mask.height = height;
    const sample = mask.getContext('2d', { willReadFrequently: true });
    sample.font = '600 200px ' + font + ', sans-serif';
    const m = sample.measureText(word);
    const weight = Math.min(.917 * width / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft),
      height * .79 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    const left = (width + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * weight) / 2;
    const baseline = (height + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * weight) / 2;
    sample.font = solid.font = '600 ' + (200 * weight) + 'px ' + font + ', sans-serif';
    sample.fillText(word, left, baseline);
    const fill = solid.createLinearGradient(0, height * .10, 0, height * .75);
    fill.addColorStop(0, colors.top);
    fill.addColorStop(.29, colors.middle);
    fill.addColorStop(.49, colors.middle + 'c2');
    fill.addColorStop(.68, colors.base + '66');
    fill.addColorStop(.86, colors.base + '22');
    fill.addColorStop(1, colors.base + '00');
    solid.fillStyle = fill;
    solid.fillText(word, left, baseline);

    // Color only the opaque part of the mask where it meets the ray.
    const tint = solid.createRadialGradient(width / 2, 0, 0, width / 2, 0, width * .38);
    tint.addColorStop(0, colors.middle + '94');
    tint.addColorStop(1, colors.middle + '00');
    solid.globalCompositeOperation = 'source-atop';
    solid.fillStyle = tint;
    solid.fillRect(0, 0, width, height);
    sparks.length = 0;

    const data = sample.getImageData(0, 0, width, height).data;
    cell = Math.max(3.3, width / motion.columns) / quality;
    particles = [];
    for (let y = cell / 2; y < height; y += cell) {
      const depth = y / height;
      const alpha = smooth(clamp((depth - .32) / .36)) * (.91 - clamp((depth - .56) * 1.85));
      for (let x = cell / 2; x < width; x += cell * .64) {
        if (data[((y | 0) * width + (x | 0)) * 4 + 3] < 110) continue;
        particles.push({ x, y, alpha, ox: 0, oy: 0, phase: Math.random() * .17 + .54 * x / width,
          glyph: Math.floor(Math.random() * glyphs.length) });
      }
    }
    // Rasterize eight characters once, in five shades. No text layout per particle per frame.
    tile = Math.ceil(cell * scale * 1.45);
    atlas.width = tile * glyphs.length;
    atlas.height = tile * 5;
    const stamp = atlas.getContext('2d');
    stamp.font = '600 ' + (cell * scale * 1.12) + 'px monospace';
    stamp.textAlign = 'center';
    stamp.textBaseline = 'middle';
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < glyphs.length; i++) {
        stamp.fillStyle = colors.glyph;
        stamp.fillText(glyphs[i], (i + .5) * tile, (row + .53) * tile);
        stamp.globalCompositeOperation = 'source-atop';
        stamp.globalAlpha = row / 4;
        stamp.fillStyle = colors.lit;
        stamp.fillRect(i * tile, row * tile, tile, tile);
        stamp.globalAlpha = 1;
        stamp.globalCompositeOperation = 'source-over';
      }
    }
    dust = Array.from({ length: Math.round(width / 51) }, () => ({
      x: width * (.28 + Math.random() * .43), y: height * (.03 + Math.random() * .64), phase: Math.random() * 6
    }));
    if (field === undefined && !save && !reduced.matches) field = lightField();
    if (!light.hidden) field?.resize();
    // Keep a flat copy of the settled letters. At rest only the sweep and
    // the cursor can disturb the grid, so thousands of glyphs need no redraw.
    resting.width = canvas.width;
    resting.height = canvas.height;
    const cache = resting.getContext('2d');
    cache.drawImage(face, 0, 0);
    cache.setTransform(scale, 0, 0, scale, 0, 0);
    const size = cell * 1.45;
    for (const p of particles) {
      if (!p.alpha) continue;
      cache.globalAlpha = p.alpha;
      cache.drawImage(atlas, p.glyph * tile, 0, tile, tile, p.x - size / 2, p.y - size / 2, size, size);
    }
    dirty = false;
    lastRay = -Infinity;
  }

  function draw(dt) {
    const progress = animation ? clamp(elapsed / motion.revealMs) : 1;
    const wipe = 1 - (1 - clamp((progress - .26) / .74)) ** 3;
    const front = width * (wipe * 1.32 - .14);
    const sweep = width * ((elapsed / motion.sweepMs % 1) * 1.6 - .3);
    const follow = 1 - Math.exp(-dt / 70);
    ptr.sx += (ptr.x - ptr.sx) * follow;
    ptr.sy += (ptr.y - ptr.sy) * follow;
    ptr.strength += (Number(ptr.active && progress === 1) - ptr.strength) * (1 - Math.exp(-dt / 156));
    if (!animation) ptr.strength = 0;
    const hover = ptr.strength > .01;
    const radius = Math.max(56, width * .14) * (.4 + .6 * ptr.strength);

    const settled = progress === 1;
    const band = width * .16;
    ctx.clearRect(0, 0, width, height);
    if (settled) ctx.drawImage(resting, 0, 0, width, height);
    if (!settled || hover || (animation && sweep + band > 0 && sweep - band < width)) {
      ctx.save();
      if (settled) {
        // Clear and repaint on the same physical pixel edges, even on fractional DPR.
        const scale = ctx.getTransform().a;
        const strip = (center, half) => {
          const x = Math.floor((center - half) * scale);
          ctx.rect(x, 0, Math.ceil((center + half) * scale) - x, canvas.height);
        };
        ctx.resetTransform();
        ctx.beginPath();
        strip(sweep, band);
        if (hover) strip(ptr.sx, radius);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.clip();
        ctx.clearRect(0, 0, width, height);
      }
      drawActive(progress, front, sweep, band, hover, radius, follow, dt);
      ctx.restore();
    }
    drawAccents(progress, dt);
  }

  function drawActive(progress, front, sweep, band, hover, radius, follow, dt) {
    ctx.drawImage(face, 0, 0, width, height);
    if (progress < 1) {
      const mask = ctx.createLinearGradient(front - width * .12, 0, front, 0);
      mask.addColorStop(0, '#000');
      mask.addColorStop(1, '#0000');
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = mask;
      ctx.fillRect(0, 0, width, height);
    }
    if (hover) {
      const hole = ctx.createRadialGradient(ptr.sx, ptr.sy, 0, ptr.sx, ptr.sy, radius);
      hole.addColorStop(0, '#000');
      hole.addColorStop(.5, '#0008');
      hole.addColorStop(1, '#0000');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = ptr.strength * .97;
      ctx.fillStyle = hole;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.globalCompositeOperation = 'source-over';
    const size = cell * 1.45;
    for (const p of particles) {
      if (progress === 1 && Math.abs(p.x - sweep) > band + size &&
          (!hover || Math.abs(p.x - ptr.sx) > radius + size)) continue;
      const age = progress - p.phase;
      if (age < 0) continue;
      const fresh = 1 - clamp(age / .14);
      let near = 0;
      if (hover) {
        const dx = p.x - ptr.sx, dy = p.y - ptr.sy;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        near = smooth(clamp(1 - d / radius)) * ptr.strength;
        const push = near * near * cell * 1.95 / d;
        p.ox += (dx * push - p.ox) * follow;
        p.oy += (dy * push - p.oy) * follow;
      } else if (p.ox || p.oy) {
        p.ox = p.oy = 0;
      }
      const edge = progress < 1 ? clamp(1 - Math.abs(p.x - front) / (width * .13)) : 0;
      if (!p.alpha && !near && !edge && !fresh) continue;
      const lit = progress === 1 && animation ? clamp(1 - Math.abs(p.x - sweep) / band) : 0;
      const glow = Math.max(near, edge, fresh, lit * .72);
      if (glow < .08) p.variant = p.glyph;
      else if (Math.random() < glow * dt * .006) p.variant = Math.floor(Math.random() * glyphs.length);
      ctx.globalAlpha = clamp((p.alpha * (1 + .46 * lit) + near + edge * .7) * (1 - fresh) + fresh * .68);
      ctx.drawImage(atlas, (p.variant ?? p.glyph) * tile, Math.round(glow * 4) * tile, tile, tile,
        p.x + p.ox - size / 2, p.y + p.oy - size / 2, size, size);
    }
  }

  function drawAccents(progress, dt) {
    const size = cell * 1.45;
    ctx.fillStyle = colors.lit;
    for (const p of dust) {
      ctx.globalAlpha = progress * (.17 + .12 * Math.sin(p.phase + elapsed / 820));
      ctx.fillRect(p.x, p.y, 1.5, 1.5);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt / 780;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.x += s.vx * dt;
      s.y -= (.014 + .04 * (1 - s.life)) * dt;
      ctx.globalAlpha = s.life * .73;
      ctx.drawImage(atlas, s.glyph * tile, 4 * tile, tile, tile, s.x, s.y, size * 1.24, size * 1.24);
    }
    ctx.globalAlpha = 1;
    if (!light.hidden && field && elapsed - lastRay >= 1000 / beam.fps - 2) {
      if (lastRay < motion.revealMs) light.style.opacity = (warm ? beam.warmIntensity : beam.intensity) * clamp(progress * 1.7);
      field.draw(elapsed);
      lastRay = elapsed;
    }
  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (dirty) build();
    animation = !!field && !reduced.matches && !save;
    const interval = 1000 / (ptr.active ? 60 : small ? 24 : motion.fps);
    const dt = last ? now - last : interval;
    if (dt >= interval - 2 || !animation) {
      if (animation) {
        elapsed += Math.min(64, dt);
        late = dt > Math.max(50, interval * 1.7) ? late + 1 : Math.max(0, late - 1);
        if (late > 10 && quality > .65) { quality *= .8; late = 0; dirty = true; }
      } else elapsed = motion.revealMs;
      draw(Math.min(64, dt));
      last = now;
    }
    if (animation) raf = requestAnimationFrame(frame);
  }

  function refresh() {
    cancelAnimationFrame(raf);
    last = raf = 0;
    if (visible && !document.hidden && stage.clientWidth) raf = requestAnimationFrame(frame);
  }
  function rebuild() { dirty = true; refresh(); }
  function move(event) {
    if (!animation) return;
    const box = canvas.getBoundingClientRect();
    if (ptr.active && sparks.length < 32 && Math.hypot(event.movementX, event.movementY) > 3) {
      sparks.push({ x: ptr.x + (Math.random() - .5) * width * .064,
        y: ptr.y + (Math.random() - .5) * height * .22, vx: (Math.random() - .5) * .05,
        glyph: Math.floor(Math.random() * glyphs.length), life: 1 });
    }
    ptr.x = event.clientX - box.left;
    ptr.y = event.clientY - box.top;
    if (!ptr.active) { ptr.sx = ptr.x; ptr.sy = ptr.y; }
    ptr.active = true;
  }
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerdown', move);
  for (const type of ['pointerleave', 'pointercancel', 'pointerup']) {
    canvas.addEventListener(type, event => {
      if (event.type !== 'pointerup' || event.pointerType === 'touch') ptr.active = false;
    });
  }
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', rebuild);
  document.fonts?.ready.then(rebuild);
  const layout = new ResizeObserver(rebuild);
  layout.observe(footer);
  layout.observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) ptr.active = false;
    refresh();
  }).observe(stage);
})();
