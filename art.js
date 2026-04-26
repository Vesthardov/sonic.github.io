(function () {
  function drawSonic(ctx, options) {
    const facing = options.facing || 1;
    const rolling = options.rolling;
    const frame = options.frame || 0;
    const blink = options.blink;

    ctx.save();
    ctx.scale(facing, 1);

    if (rolling) {
      const pulse = Math.sin(frame * 12) * 0.8;
      ctx.fillStyle = "#1756cb";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#103b8f";
      ctx.fillRect(-7, -2 + pulse, 14, 4);
      ctx.fillStyle = "#ffdfba";
      ctx.beginPath();
      ctx.arc(-1, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const step = Math.sin(frame * 10) * 1.4;
    ctx.fillStyle = "#1756cb";
    ctx.fillRect(-7, -14, 14, 18);

    ctx.fillRect(-11, -12, 4, 8);
    ctx.fillRect(7, -12, 4, 8);
    ctx.fillRect(-10, -18, 6, 6);
    ctx.fillRect(-4, -20, 6, 6);
    ctx.fillRect(2, -18, 6, 6);

    ctx.fillStyle = "#ffdfba";
    ctx.fillRect(-6, -3, 12, 10);
    ctx.fillRect(2, -9, 5, 4);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-2, -10, 2, 4);
    ctx.fillRect(1, -10, 2, 4);

    if (!blink) {
      ctx.fillStyle = "#0e1f45";
      ctx.fillRect(-1, -9, 1, 2);
      ctx.fillRect(2, -9, 1, 2);
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-9, 8 + step, 7, 4);
    ctx.fillRect(2, 8 - step, 7, 4);
    ctx.fillStyle = "#df2f35";
    ctx.fillRect(-9, 7 + step, 7, 3);
    ctx.fillRect(2, 7 - step, 7, 3);

    ctx.restore();
  }

  function drawMotobug(ctx, options) {
    const wheelSpin = options.wheelSpin || 0;
    const defeated = options.defeated;

    ctx.save();
    if (defeated) {
      ctx.rotate(Math.PI / 2);
    }

    ctx.fillStyle = "#c9252d";
    ctx.fillRect(-10, -8, 20, 10);
    ctx.fillStyle = "#141414";
    ctx.fillRect(-12, 0, 24, 5);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(3, -5, 4, 3);
    ctx.fillStyle = "#111";
    ctx.fillRect(4, -4, 2, 2);

    const spoke = Math.sin(wheelSpin * 18) > 0 ? 2 : -2;
    ctx.fillStyle = "#353535";
    ctx.beginPath();
    ctx.arc(-6, 7, 5, 0, Math.PI * 2);
    ctx.arc(6, 7, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9a9a9a";
    ctx.beginPath();
    ctx.moveTo(-6 + spoke, 3, -6 - spoke, 11);
    ctx.moveTo(6 + spoke, 3, 6 - spoke, 11);
    ctx.stroke();
    ctx.restore();
  }

  window.SonicGame = window.SonicGame || {};
  window.SonicGame.Art = {
    drawSonic,
    drawMotobug,
  };
})();
