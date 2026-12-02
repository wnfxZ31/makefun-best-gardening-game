// Water drops, soil crumbs, sparkles and little floating numbers: the game's
// immediate answer to every action.

const COLORS = {
  water: '#6fa9c9',
  soil: '#8a6240',
  sparkle: '#f0c25c',
  petal: '#eaa3ae',
  pollen: '#f4d98c',
  firefly: '#f7e6a3',
};

function spawnBurst(state, x, y, kind, count = 8) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 18 + Math.random() * 70;
    state.particles.push({
      kind,
      x: x + (Math.random() - 0.5) * 26,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (kind === 'water' ? 60 : 30),
      gravity: kind === 'water' ? 220 : kind === 'sparkle' ? 30 : 140,
      life: 0.6 + Math.random() * 0.7,
      max: 1.2,
      size: 2 + Math.random() * 3,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 5,
    });
  }
}

function spawnFloater(state, x, y, text, color = '#2e3b2c', life = 1.3) {
  state.floaters.push({ x, y, text, color, life, max: life });
}

function spawnAmbient(state, kind, x, y) {
  state.particles.push({
    kind,
    x,
    y,
    vx: (Math.random() - 0.5) * 12,
    vy: -6 - Math.random() * 10,
    gravity: 0,
    life: 4 + Math.random() * 3,
    max: 7,
    size: 1.5 + Math.random() * 2,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.6,
  });
}

function updateEffects(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 1 - dt * (p.kind === 'petal' ? 0.2 : 1.6);
    p.rotation += p.spin * dt;
  }
  for (let i = state.floaters.length - 1; i >= 0; i -= 1) {
    const f = state.floaters[i];
    f.life -= dt;
    f.y -= dt * 24;
    if (f.life <= 0) state.floaters.splice(i, 1);
  }
}

function drawEffects(ctx, state) {
  for (const p of state.particles) {
    const t = Math.max(0, p.life / p.max);
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 2.4);
    if (p.kind === 'water') {
      drawDroplet(ctx, p.x, p.y, p.size, COLORS.water);
    } else if (p.kind === 'soil') {
      ctx.fillStyle = COLORS.soil;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.7, p.rotation, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sparkle') {
      drawStar(ctx, p.x, p.y, p.size * 1.5, withAlpha(COLORS.sparkle, t));
    } else if (p.kind === 'petal') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = withAlpha(COLORS.petal, t * 0.9);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 2.1, p.size * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'firefly') {
      ctx.fillStyle = withAlpha(COLORS.firefly, t);
      ctx.shadowColor = COLORS.firefly;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = withAlpha(COLORS.pollen, t);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const f of state.floaters) {
    const t = Math.max(0, f.life / f.max);
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 2.2);
    ctx.font = "bold 15px 'Trebuchet MS', Verdana, sans-serif";
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(250, 243, 222, 0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}
