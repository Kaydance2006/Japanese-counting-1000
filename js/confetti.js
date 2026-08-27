/* confetti.js - tiny dependency-free confetti burst for the results screen */
(function (global) {
  function burst(canvas) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = (canvas.width = canvas.clientWidth * dpr);
    const h = (canvas.height = canvas.clientHeight * dpr);
    ctx.scale(dpr, dpr);
    const cw = canvas.clientWidth;
    const colors = ['#ff5e5e', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#a78bfa'];
    const particles = [];
    const count = 90;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: cw / 2,
        y: 20,
        vx: (Math.random() - 0.5) * 10,
        vy: Math.random() * -6 - 2,
        size: Math.random() * 6 + 4,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        gravity: 0.25 + Math.random() * 0.15,
        life: 0,
      });
    }
    let frame = 0;
    const maxFrames = 140;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, cw, canvas.clientHeight);
      particles.forEach((p) => {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (frame < maxFrames) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, cw, canvas.clientHeight);
      }
    }
    tick();
  }
  global.JPConfetti = { burst };
})(window);
