const DEFAULT_GLYPHS = ".:=+*#%<>[]/\\";

export function initAsciiField(canvas, options = {}) {
  if (!canvas) {
    return () => {};
  }

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return () => {};
  }

  const reduceMotion =
    options.reduceMotion ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    active: false,
    lastMoveAt: 0,
    lastRippleAt: 0
  };

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    cellSize: 16,
    cols: 0,
    rows: 0,
    fontSize: 12,
    seeds: [],
    palette: {
      cream: "#F2EAE0",
      mist: "#B4D3D9",
      iris: "#9B8EC7"
    },
    frameId: 0,
    lastFrameAt: 0,
    ripples: []
  };

  const getIdleFps = () => (window.innerWidth < 1024 ? 3 : 4);
  const getActiveFps = () => (window.innerWidth < 1024 ? 10 : 18);

  const refreshPalette = () => {
    const styles = getComputedStyle(document.documentElement);
    state.palette.cream = styles.getPropertyValue("--cream").trim() || state.palette.cream;
    state.palette.mist = styles.getPropertyValue("--mist").trim() || state.palette.mist;
    state.palette.iris = styles.getPropertyValue("--iris").trim() || state.palette.iris;
  };

  const resize = () => {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 1024 ? 1.1 : 1.25);
    state.cellSize = window.innerWidth < 1024 ? 24 : 20;
    state.fontSize = state.cellSize * 0.72;
    state.cols = Math.ceil(state.width / state.cellSize);
    state.rows = Math.ceil(state.height / state.cellSize);
    state.seeds = Array.from({ length: state.cols * state.rows }, () => Math.random() * Math.PI * 2);

    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${state.fontSize}px "IBM Plex Mono", monospace`;

    refreshPalette();

    if (reduceMotion) {
      state.lastFrameAt = 0;
      draw(performance.now());
    }
  };

  const addRipple = (x, y, strength = 1) => {
    if (reduceMotion) {
      return;
    }

    const now = performance.now();
    state.ripples.push({
      x,
      y,
      startAt: now,
      strength,
      speed: 0.38 + Math.random() * 0.07
    });
    state.ripples = state.ripples.slice(-10);
    pointer.lastRippleAt = now;
  };

  const onPointerMove = (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    pointer.lastMoveAt = performance.now();

    if (pointer.lastMoveAt - pointer.lastRippleAt > 85) {
      addRipple(pointer.x, pointer.y, 0.82);
    }
  };

  const onPointerDown = (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    pointer.lastMoveAt = performance.now();
    addRipple(pointer.x, pointer.y, 1.18);
  };

  const onPointerLeave = () => {
    pointer.active = false;
  };

  const getRippleStrength = (x, y, activeRipples) => {
    let total = 0;

    for (const ripple of activeRipples) {
      const dx = x - ripple.x;
      const dy = y - ripple.y;
      const maxReach = ripple.radius + ripple.band;

      if (Math.abs(dx) > maxReach || Math.abs(dy) > maxReach) {
        continue;
      }

      const distance = Math.hypot(dx, dy);
      const edge = Math.abs(distance - ripple.radius);

      if (distance > maxReach) {
        continue;
      }

      const ring = edge < ripple.band
        ? (1 - edge / ripple.band) * ripple.life * 0.78 * ripple.strength
        : 0;
      const core = distance < 62
        ? (1 - distance / 62) * ripple.life * 0.48 * ripple.strength
        : 0;
      total += ring + core;
    }

    return total;
  };

  const draw = (now) => {
    if (!state.width || !state.height) {
      return;
    }

    if (reduceMotion && state.lastFrameAt) {
      return;
    }

    const isPointerHot = pointer.active || now - pointer.lastMoveAt < 220;
    const targetFps = reduceMotion ? 2 : isPointerHot ? getActiveFps() : getIdleFps();
    const frameInterval = 1000 / targetFps;

    if (now - state.lastFrameAt < frameInterval) {
      state.frameId = requestAnimationFrame(draw);
      return;
    }

    state.lastFrameAt = now;

    const activeRipples = state.ripples
      .map((ripple) => {
        const age = now - ripple.startAt;

        if (age >= 1220) {
          return null;
        }

        return {
          ...ripple,
          age,
          life: 1 - age / 1220,
          radius: age * ripple.speed,
          band: 46 + age * 0.026
        };
      })
      .filter(Boolean);

    state.ripples = activeRipples;

    ctx.clearRect(0, 0, state.width, state.height);

    const shimmer = reduceMotion ? 0 : now * 0.00035;
    const baseAlpha = window.innerWidth < 1024 ? 0.22 : 0.3;
    const hasRipples = activeRipples.length > 0;

    for (let row = 0; row < state.rows; row += 1) {
      for (let col = 0; col < state.cols; col += 1) {
        const index = row * state.cols + col;
        const seed = state.seeds[index];
        const x = col * state.cellSize + state.cellSize * 0.5;
        const y = row * state.cellSize + state.cellSize * 0.55;
        const rippleStrength = hasRipples ? getRippleStrength(x, y, activeRipples) : 0;
        const idleWave =
          Math.sin(seed + shimmer + row * 0.17) * 0.45 +
          Math.cos(seed * 0.75 + shimmer * 1.35 + col * 0.14) * 0.55;
        const normalized = (idleWave + 1.4) / 2.8;
        const glyphOffset = rippleStrength * 3.1;
        const glyphIndex =
          Math.floor((normalized * (DEFAULT_GLYPHS.length - 1) + glyphOffset) % DEFAULT_GLYPHS.length);
        const glyph = DEFAULT_GLYPHS[glyphIndex];
        const glow = Math.min(1, rippleStrength);
        const alpha = Math.min(0.94, baseAlpha + normalized * 0.24 + glow * 0.26);
        const lift = glow * -3.2;
        const color =
          glow > 0.45 ? state.palette.iris : normalized > 0.68 ? state.palette.mist : state.palette.cream;

        ctx.fillStyle = hexToRgba(color, alpha);
        ctx.fillText(glyph, x, y + lift);
      }
    }

    if (!reduceMotion) {
      state.frameId = requestAnimationFrame(draw);
    }
  };

  resize();
  draw(performance.now());

  const onVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(state.frameId);
      return;
    }

    state.lastFrameAt = 0;
    state.frameId = requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  return () => {
    cancelAnimationFrame(state.frameId);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

function hexToRgba(hex, alpha) {
  const normalized = hex.replace("#", "");
  const value = normalized.length === 3
    ? normalized
        .split("")
        .map((part) => part + part)
        .join("")
    : normalized;

  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
