(function () {
  const Art = window.SonicGame.Art;

  class Badnik {
    constructor(x, y, minX, maxX) {
      this.position = { x, y };
      this.minX = minX;
      this.maxX = maxX;
      this.speed = 1;
      this.direction = -1;
      this.wheelSpin = 0;
      this.alive = true;
      this.defeatTimer = 0;
    }

    update(dt, level) {
      if (!this.alive) {
        this.defeatTimer += dt;
        this.position.y -= 1.2;
        return;
      }

      this.position.x += this.speed * this.direction * dt * 60;
      this.position.y = level.getGroundY(this.position.x) - 12;
      this.wheelSpin += dt * 12;

      if (this.position.x <= this.minX || this.position.x >= this.maxX) {
        this.direction *= -1;
      }
    }

    collidesWith(player) {
      const dx = Math.abs(this.position.x - player.position.x);
      const dy = Math.abs(this.position.y - player.position.y);
      return dx < 14 && dy < 16;
    }

    defeat() {
      this.alive = false;
      this.defeatTimer = 0;
    }

    draw(ctx) {
      if (!this.alive && this.defeatTimer > 0.45) {
        return;
      }

      ctx.save();
      ctx.translate(Math.round(this.position.x), Math.round(this.position.y));
      if (this.direction === 1) {
        ctx.scale(-1, 1);
      }
      Art.drawMotobug(ctx, {
        wheelSpin: this.wheelSpin,
        defeated: !this.alive,
      });
      ctx.restore();
    }
  }

  window.SonicGame = window.SonicGame || {};
  window.SonicGame.Badnik = Badnik;
})();
