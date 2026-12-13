// JARVIS look for the sidekick: no face and no body, the way the films show Stark's AI. A globe of LED points
// with a lit heart (the Wave Sphere study), rippled by the voice. The cursor form is a HUD reticle, and the
// moments the goo blob acts out (heart, bolt, alarm, anger, flame) become HUD read-outs here.
// Everything else (following, bubbles, tools, sizes) is the same sidekick; 10-dither.js calls into this when
// the look is 'jarvis'. Pure drawing: it only writes LED cells through the kit it's given.
(() => {
  const R = window.Jarvis;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

  // Points spread evenly over a sphere (golden spiral). Enough to read as a globe at the default size.
  const sphere = (n) => Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const DOTS = { default: sphere(520), small: sphere(260) };

  // HUD glyphs for the blob's moments, drawn as read-outs beside the globe: heart, bolt, alarm, anger, flame.
  const GLYPH = {
    heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
    bolt: ['...##', '..##.', '.##..', '#####', '..##.', '.##..', '##...'],
    excl: ['##', '##', '##', '##', '..', '##'],
    clock: ['..###..', '.#...#.', '#..#..#', '#..##.#', '#.....#', '.#...#.', '..###..'],
    anger: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
    flame: ['..#...', '..##..', '.###.#', '.#####', '######', '##.###', '#...##', '.####.'],
  };

  R.jarvis = {
    // Voice level: rises while it talks or hears you, settles to a slow breath otherwise.
    level(st) {
      const t = st.t;
      if (st.mode === 'talk' && st.voice != null) return clamp(0.3 + st.voice * 0.9, 0, 1); // the real voice
      if (st.mode === 'talk') return clamp(0.45 + 0.35 * Math.abs(Math.sin(t * 11.3)) * Math.abs(Math.sin(t * 2.9 + 1)) + 0.2 * Math.sin(t * 23), 0, 1);
      if (st.mode === 'listen') return clamp(st.heard ?? 0.35 + 0.3 * Math.abs(Math.sin(t * 4.1)), 0, 1);
      if (st.mode === 'think') return 0.25;
      return 0.12 + 0.05 * Math.sin(t * 1.4);
    },

    // Dense Orbital Reactor (thinking-mode motion by default) with all of Jarvis's existing pulses,
    // blinks, voice reactivity, look tracking, squash/stretch, and energy particles preserved.
    // st: { t, mode, act, actA, open, look:[x,y], speed, sq, wide, dizzy, sleepy }
    // cx, cy are cells; rad the radius in cells. put(x, y, level) writes a cell, the brightest write wins.
    body(k, cx, cy, rad, st) {
      const { put, L, th } = k, t = st.t;
      const small = rad < 9;
      const v = this.level(st);
      const mode = st.mode, A = st.act;
      const sleepy = st.sleepy > 0.5;
      // Thinking-mode spin speed by default; faster on 'hype' or 'think', calm when asleep.
      const spinRate = sleepy ? 0.25 : A === 'hype' ? 2.4 : mode === 'think' ? 1.8 : 1.5;
      st.spin = (st.spin ?? 0) + spinRate * (st.dt ?? 0.016);
      // Squash from the body's bounces, tremor when upset/angry, breath & voice pulse.
      const sx = 1 + st.sq * 0.05, sy = 1 - st.sq * 0.04;
      const shake = A === 'upset' && st.actA % 0.9 < 0.32 ? Math.sin(t * 48) * 0.6 : st.feel === 'angry' || st.feel === 'shout' ? Math.sin(t * 48) * 0.35 : 0;
      const breath = 1 + (sleepy ? 0.03 : 0.015) * Math.sin(t * 1.4);
      const pulse = mode === 'talk' || mode === 'listen' ? 1 + v * 0.06 : A === 'hype' ? 1 + 0.06 * Math.abs(Math.sin(t * 6.5)) : 1;
      const R0 = rad * breath * pulse;
      const lx = st.look[0] * 0.35, ly = st.look[1] * 0.25 + (st.dizzy > 0.5 ? Math.sin(t * 9) * 0.28 : 0);

      // Perspective projection matching the Dense Orbital preview (fov = 3.2).
      const project = (x, y, z, rx, ry, rz) => {
        let c = Math.cos(rz), s = Math.sin(rz);
        const X = x * c - y * s, Y = x * s + y * c;
        c = Math.cos(ry); s = Math.sin(ry);
        const X2 = X * c + z * s, Z = -X * s + z * c;
        c = Math.cos(rx); s = Math.sin(rx);
        const Y2 = Y * c - Z * s, Z2 = Y * s + Z * c;
        const p = 3.2 / (3.2 - Z2);
        return [X2 * R0 * p, Y2 * R0 * p, Z2];
      };
      const putD = (px, py, val) => {
        const ix = Math.round(px), iy = Math.round(py);
        const fl = Math.floor(val);
        const lv = clamp(fl + (th(ix, iy) < (val - fl) ? 1 : 0), 0, L);
        if (lv > 0) put(ix, iy, lv);
      };

      // 5 layered counter-rotating double-rail orbital tracks with cross-rungs (3 scaled tracks when tiny).
      const orbit = (oRad, rx, ry, rz, width, segs, gap = 0.17) => {
        const steps = small ? 72 : 160;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * TAU;
          const phase = ((a * segs) / TAU) % 1;
          if (phase > 1 - gap) continue;
          const ca = Math.cos(a) * oRad, sa = Math.sin(a) * oRad;
          const [x1, y1, z] = project(ca, -width, sa, rx, ry, rz);
          const [x2, y2] = project(ca, width, sa, rx, ry, rz);
          const shade = z > 0
            ? 2.65 + Math.max(0, z / (R0 * oRad || 1)) * 1.35
            : 0.65 + Math.max(0, z / (R0 * oRad || 1)) * 0.55;
          putD(cx + x1 * sx + shake, cy + y1 * sy, shade);
          putD(cx + x2 * sx + shake, cy + y2 * sy, shade - 0.12);
          if (!small && i % 7 === 0) {
            putD(cx + ((x1 + x2) * 0.5) * sx + shake, cy + ((y1 + y2) * 0.5) * sy, shade + 0.25);
          }
        }
      };

      const tracks = small
        ? [[1.0, 0.35, 0.15, 0.065, 4], [0.8, -0.65, 0.55, 0.045, 3], [0.58, 0.95, -0.4, 0.03, 5]]
        : [[1.04, 0.28, 0.1, 0.052, 5], [0.9, -0.58, 0.48, 0.042, 4], [0.75, 0.88, -0.35, 0.036, 3], [0.58, -0.2, 0.95, 0.026, 4], [0.42, 1.2, 0.25, 0.02, 2]];
      tracks.forEach((o, i) => {
        orbit(o[0], o[1] + ly, st.spin * (i % 2 ? -1 : 1) * (0.45 + i * 0.3) + lx, o[2], o[3], o[4], 0.17);
      });

      // The reactor core: bright center that breathes, pulses with voice, dims asleep, and closes on blink.
      const open = st.open;
      const low = st.feel === 'sad' || st.feel === 'cry' || st.feel === 'tired';
      const cr = Math.max(1, rad * (sleepy ? 0.1 : 0.16 + v * 0.06) * (A === 'hype' ? 1.25 : low ? 0.78 : 1));
      const hx = Math.round(cx + st.look[0] * rad * 0.16 + shake);
      const hy = Math.round(cy + st.look[1] * rad * 0.12);
      const hh = Math.max(0, cr * (st.wide > 0.5 ? 1.25 : Math.min(1, open)));
      const bound = Math.ceil(cr * 1.45) + 1;
      if (hh < 0.4) {
        for (let x = -Math.round(cr); x <= Math.round(cr); x++) put(hx + x, hy, L);
      } else {
        for (let y = -bound; y <= bound; y++) for (let x = -bound; x <= bound; x++) {
          const q = Math.hypot(x / cr, y / hh);
          if (q < 1.45) putD(hx + x, hy + y, q < 0.38 ? L : (1.45 - q) * 3.05);
        }
      }

      // Speaking / listening energy particles around the globe.
      if (!small && (mode === 'talk' || mode === 'listen')) {
        const count = mode === 'talk' ? 22 : 12;
        for (let i = 0; i < count; i++) {
          const a = i * 2.399 + t * (0.25 + (i % 3) * 0.08);
          const pr = rad * (0.68 + (i % 5) * 0.11);
          putD(cx + Math.cos(a) * pr + shake, cy + Math.sin(a) * pr, 2.2 + (i % 3) * 0.8);
        }
      }

      // Thinking: a bright arc of light sweeping round the globe, like the HUD scanning.
      if (mode === 'think') for (let i = 0; i < 10; i++) {
        const a = t * 3.2 - i * 0.07;
        put(cx + Math.cos(a) * (R0 + 2) + shake, cy + Math.sin(a) * (R0 + 2) * 0.96, i < 3 ? L : i < 6 ? L - 1 : 2);
      }
    },

    // Cursor form: a HUD reticle round the body point (cx, cy), its lit heart in the middle and a tick at the
    // hotspot (hx, hy), where the arrow's tip would be. It holds still at rest (the native follower shows a still
    // picture of it while it follows); it turns while it thinks or talks.
    cursor(k, cx, cy, hx, hy, st) {
      const { put, L } = k, t = st.t, v = this.level(st), A = st.act;
      const busy = st.mode === 'think' || st.mode === 'talk' || st.mode === 'listen' || !!A;
      const spin = busy ? (st.spin = (st.spin ?? 0) + (st.mode === 'think' ? 2.4 : 0.9) * (st.dt ?? 0.016)) : (st.spin ?? 0);
      // Four ring arcs with gaps; the voice pushes them out a touch.
      const r = 4.6 + (st.mode === 'talk' || st.mode === 'listen' ? v * 1.1 : 0) + (A === 'hype' ? 0.8 * Math.abs(Math.sin(t * 6.5)) : 0);
      for (let i = 0; i < 64; i++) {
        if (((i + 4) % 16) < 3) continue;
        const a = (i / 64) * TAU + spin;
        put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3);
      }
      // Bracket ticks at the diagonals.
      for (let q = 0; q < 4; q++) {
        const a = q * (TAU / 4) + TAU / 8 - spin * 0.3;
        for (let d = 6.4; d <= 7.4; d += 0.5) put(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2);
      }
      // The heart: a dot that closes to a line on a blink and dims asleep; a cross while it talks.
      const sleepy = st.sleepy > 0.5;
      if (sleepy) put(cx, cy, 2);
      else if (st.open < 0.35) { put(cx - 1, cy, L - 1); put(cx, cy, L); put(cx + 1, cy, L - 1); }
      else {
        put(cx, cy, L); put(cx + 1, cy, L - 1); put(cx - 1, cy, L - 1); put(cx, cy + 1, L - 1); put(cx, cy - 1, L - 1);
        if (st.mode === 'talk' && v > 0.55) for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) put(cx + dx, cy + dy, 2);
      }
      // Dizzy: the heart wanders; happy: a little arc of light over it.
      if (st.happy > 0.5) for (let i = -2; i <= 2; i++) put(cx + i, cy - 2 - (Math.abs(i) === 2 ? 0 : 1), 3);
      // The hotspot: a short bright tick from the tip toward the ring, so it still reads as a pointer.
      const dx = cx - hx, dy = cy - hy, n = Math.hypot(dx, dy) || 1;
      for (let i = 0; i <= 2; i++) put(hx + (dx / n) * i, hy + (dy / n) * i, i === 0 ? L : L - 1);
      // Thinking: one bright dot chasing round the ring.
      if (st.mode === 'think') { const a = t * 5; put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, L); }
    },

    // The blob's moments as HUD read-outs: a bracketed panel with the glyph, a pulsing ring and a short label.
    // Returns nothing; draws with put. gx, gy: the panel's bottom-centre cell.
    readout(k, gx, gy, icon, a, dur, small) {
      const { put, L } = k;
      const rows = GLYPH[icon];
      if (!rows) return;
      const sc = small ? 1 : 2, w = rows[0].length * sc, h = rows.length * sc;
      // Brackets fly out from the glyph and settle; they close again at the end.
      const open = smooth(a / 0.22) * (1 - smooth((a - (dur - 0.2)) / 0.2));
      if (open < 0.02) return;
      const pad = Math.round(2 + 2 * open), x0 = gx - Math.ceil(w / 2) - pad, x1 = gx + Math.floor(w / 2) + pad, y0 = gy - h - pad * 2, y1 = gy;
      const arm = Math.max(1, Math.round(3 * open));
      for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        for (let i = 0; i <= arm; i++) { put(x + dx * i, y, L - 1); put(x, y + dy * i, L - 1); }
      }
      // A scan line drops through the panel as it opens.
      if (a < 0.4) { const sy = Math.round(y0 + (y1 - y0) * (a / 0.4)); for (let x = x0 + 1; x < x1; x++) put(x, sy, 2); }
      // The glyph: hot cells, flickering in like a projector for its first moment.
      if (a > 0.12) rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] === '#') {
          if (a < 0.3 && ((i * 7 + j * 3 + Math.floor(a * 40)) % 3) === 0) continue;
          for (let p = 0; p < sc; p++) for (let q = 0; q < sc; q++) put(gx - Math.ceil(w / 2) + i * sc + q, y0 + pad + j * sc + p, L);
        }
      });
      // A small bar under the panel fills over the moment, like a HUD timer.
      const fill = Math.round((x1 - x0 - 2) * clamp(a / dur, 0, 1));
      for (let x = 0; x <= x1 - x0 - 2; x++) put(x0 + 1 + x, y1 + 2, x <= fill ? 2 : 1);
    },
  };
})();
