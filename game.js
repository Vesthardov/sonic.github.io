(function () {
  const GAME_WIDTH = 320;
  const GAME_HEIGHT = 224;
  const FIXED_STEP = 1 / 60;

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const keys = new Map();
  const input = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpPressed: false,
    jumpReleased: false,
  };

  const level = new window.SonicGame.Level();
  const player = new window.SonicGame.Player(level.spawn.x, level.spawn.y);
  const badniks = level.createBadniks();

  const camera = { x: 0, y: 0 };
  const gameState = {
    mode: "splash",
    splashTimer: 0,
    titleCardTimer: 0,
  };

  function syncInput() {
    input.left = keys.get("ArrowLeft") === true;
    input.right = keys.get("ArrowRight") === true;
    input.up = keys.get("ArrowUp") === true;
    input.down = keys.get("ArrowDown") === true;
    input.jump = keys.get("Space") === true || keys.get("KeyZ") === true;
  }

  function clearTransientInput() {
    input.jumpPressed = false;
    input.jumpReleased = false;
  }

  function onKeyDown(event) {
    const wasDown = keys.get(event.code) === true;
    keys.set(event.code, true);

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyZ"].includes(event.code)) {
      event.preventDefault();
    }

    if (!wasDown && (event.code === "Space" || event.code === "KeyZ")) {
      input.jumpPressed = true;
    }
  }

  function onKeyUp(event) {
    keys.set(event.code, false);

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyZ"].includes(event.code)) {
      event.preventDefault();
    }

    if (event.code === "Space" || event.code === "KeyZ") {
      input.jumpReleased = true;
    }
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  function updateCamera() {
    const targetX = player.position.x - GAME_WIDTH * 0.35;
    const targetY = player.position.y - GAME_HEIGHT * 0.58;
    camera.x += (targetX - camera.x) * 0.12;
    camera.y += (targetY - camera.y) * 0.08;
    camera.x = Math.max(0, Math.min(camera.x, level.width - GAME_WIDTH));
    camera.y = Math.max(0, Math.min(camera.y, level.height - GAME_HEIGHT));
  }

  function updateGameplay(dt) {
    player.update(dt, input, level);

    for (const badnik of badniks) {
      badnik.update(dt, level);

      if (badnik.alive && badnik.collidesWith(player)) {
        if (player.isRolling || !player.grounded) {
          badnik.defeat();
          player.bounce();
        } else {
          player.takeHit();
        }
      }
    }

    updateCamera();

    if (gameState.titleCardTimer < 2.2) {
      gameState.titleCardTimer += dt;
    }
  }

  function update(dt) {
    syncInput();

    if (gameState.mode === "splash") {
      gameState.splashTimer += dt;
      if (input.jumpPressed) {
        gameState.mode = "play";
      }
    } else {
      updateGameplay(dt);
    }
  }

  function drawSplash() {
    level.drawBackground(ctx, { x: 0, y: 0 }, GAME_WIDTH, GAME_HEIGHT);
    level.drawShowcaseGround(ctx);
    level.drawPalmCluster(ctx, 40, 142);
    level.drawPalmCluster(ctx, 248, 146);

    drawLogo(160, 74);
    drawSplashSonic(84, 150);
    drawSplashBadnik(238, 156);

    ctx.fillStyle = "#102a5c";
    ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("PRESS SPACE OR Z", 160, 190);
    ctx.font = '10px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText("ARROWS - MOVE  DOWN + JUMP - SPIN DASH", 160, 206);
    ctx.textAlign = "left";
  }

  function drawLogo(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#ffd33d";
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff4bc";
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ea2d2d";
    ctx.fillRect(-74, -8, 148, 16);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.strokeRect(-74, -8, 148, 16);
    ctx.fillStyle = "#102a5c";
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("SONIC", 0, 8);
    ctx.font = 'bold 9px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = "#102a5c";
    ctx.fillText("GREEN HILL PROTOTYPE", 0, 50);
    ctx.restore();
  }

  function drawSplashSonic(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.35, 1.35);
    window.SonicGame.Art.drawSonic(ctx, {
      facing: 1,
      rolling: false,
      blink: false,
      frame: 0.2,
    });
    ctx.restore();
  }

  function drawSplashBadnik(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.5, 1.5);
    window.SonicGame.Art.drawMotobug(ctx, { wheelSpin: 0.8, defeated: false });
    ctx.restore();
  }

  function drawHud() {
    ctx.fillStyle = "#0e2350";
    ctx.fillRect(8, 8, 112, 34);
    ctx.strokeStyle = "#fff5b6";
    ctx.strokeRect(8.5, 8.5, 111, 33);

    ctx.fillStyle = "#fff5b6";
    ctx.font = '10px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`SPD ${player.debug.speed.toFixed(2)}`, 14, 21);
    ctx.fillText(`RINGS ${player.rings}`, 14, 33);

    if (gameState.titleCardTimer < 2.2) {
      const slide = Math.max(0, 1 - gameState.titleCardTimer / 1.1);
      ctx.save();
      ctx.translate(-220 * slide, 0);
      ctx.fillStyle = "rgba(15, 33, 78, 0.9)";
      ctx.fillRect(0, 42, 188, 52);
      ctx.fillStyle = "#ffffff";
      ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText("GREEN HILL", 16, 63);
      ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText("ACT 1", 16, 81);
      ctx.restore();
    }
  }

  function renderPlay() {
    level.drawBackground(ctx, camera, GAME_WIDTH, GAME_HEIGHT);

    ctx.save();
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
    level.draw(ctx, camera, GAME_WIDTH, GAME_HEIGHT);

    for (const badnik of badniks) {
      badnik.draw(ctx);
    }

    player.draw(ctx);
    ctx.restore();

    drawHud();
  }

  function render() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (gameState.mode === "splash") {
      drawSplash();
    } else {
      renderPlay();
    }
  }

  let accumulator = 0;
  let previousTime = performance.now();

  function frame(now) {
    let delta = (now - previousTime) / 1000;
    previousTime = now;
    delta = Math.min(delta, 0.05);
    accumulator += delta;

    while (accumulator >= FIXED_STEP) {
      update(FIXED_STEP);
      accumulator -= FIXED_STEP;
      clearTransientInput();
    }

    render();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
