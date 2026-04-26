(function () {
  const Physics = window.SonicGame.Physics;
  const Art = window.SonicGame.Art;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  class Player {
    constructor(x, y) {
      this.spawn = { x, y };
      this.position = { x, y };
      this.velocity = { x: 0, y: 0 };
      this.width = 22;
      this.height = 30;
      this.grounded = false;
      this.ground = null;
      this.groundSpeed = 0;
      this.facing = 1;
      this.rings = 0;
      this.hurtTimer = 0;
      this.invincibleTimer = 0;

      this.isRolling = false;
      this.isChargingSpinDash = false;
      this.spinDashCharge = 0;
      this.animationTime = 0;

      this.config = {
        acceleration: 0.085,
        airAcceleration: 0.042,
        maxSpeed: 6.8,
        rollMaxSpeed: 9.5,
        friction: 0.05,
        rollFriction: 0.02,
        rollControl: 0.032,
        jumpForce: 6.7,
        slopeFactor: 0.14,
        rollEnterSpeed: 2.4,
        spinDashChargeRate: 1.8,
        spinDashReleaseBase: 4.8,
        spinDashReleaseFactor: 1.25,
      };

      this.debug = {
        speed: 0,
        angleDeg: 0,
      };
    }

    update(dt, input, level) {
      const inputX = Number(input.right) - Number(input.left);
      this.animationTime += dt * (2 + Math.abs(this.grounded ? this.groundSpeed : this.velocity.x) * 0.35);

      if (this.invincibleTimer > 0) {
        this.invincibleTimer -= dt;
      }

      if (this.hurtTimer > 0) {
        this.hurtTimer -= dt;
      }

      if (inputX !== 0) {
        this.facing = inputX;
      }

      if (!this.grounded) {
        this.ground = null;
      } else if (!this.ground) {
        this.ground = Physics.groundInfoAt(level, this.position.x);
      }

      if (this.grounded) {
        this.handleGround(input, inputX, dt, level);
      } else {
        this.handleAir(inputX, dt, level);
      }

      this.collectRings(level);

      this.debug.speed = this.grounded ? this.groundSpeed : Math.hypot(this.velocity.x, this.velocity.y);
      this.debug.angleDeg = this.ground ? this.ground.angle * 180 / Math.PI : 0;
    }

    handleGround(input, inputX, dt, level) {
      if (input.down && Math.abs(this.groundSpeed) >= this.config.rollEnterSpeed) {
        this.isRolling = true;
      }

      if (this.isChargingSpinDash) {
        if (input.jumpPressed) {
          this.spinDashCharge = clamp(this.spinDashCharge + this.config.spinDashChargeRate, 0, 8);
        }

        if (!input.down) {
          this.isChargingSpinDash = false;
          this.isRolling = true;
          this.groundSpeed = this.facing * (
            this.config.spinDashReleaseBase + this.spinDashCharge * this.config.spinDashReleaseFactor
          );
          this.spinDashCharge = 0;
        }

        Physics.keepGrounded(this, level);
        Physics.moveAlongGround(this, this.groundSpeed, dt);
        Physics.keepGrounded(this, level);
        return;
      }

      if (input.down && Math.abs(this.groundSpeed) < 0.35 && input.jumpPressed) {
        this.isChargingSpinDash = true;
        this.isRolling = true;
        this.spinDashCharge = 2.5;
        return;
      }

      if (input.jumpPressed) {
        this.isRolling = true;
        Physics.launchFromGround(this);
        return;
      }

      Physics.applyGroundForces(this, inputX, dt);
      Physics.moveAlongGround(this, this.groundSpeed, dt);
      Physics.keepGrounded(this, level);

      if (!input.down && Math.abs(this.groundSpeed) < this.config.rollEnterSpeed) {
        this.isRolling = false;
      }
    }

    handleAir(inputX, dt, level) {
      this.isChargingSpinDash = false;
      Physics.applyAirForces(this, inputX, dt);
      Physics.moveInAir(this, dt);

      if (Physics.resolveGroundSnap(this, level)) {
        return;
      }

      if (this.position.x < 0) {
        this.position.x = 0;
        this.velocity.x = 0;
      } else if (this.position.x > level.width) {
        this.position.x = level.width;
        this.velocity.x = 0;
      }

      if (this.position.y > level.height + 160) {
        this.resetToSpawn();
      }
    }

    collectRings(level) {
      for (const ring of level.rings) {
        if (ring.collected) {
          continue;
        }

        const dx = this.position.x - ring.x;
        const dy = (this.position.y - 4) - ring.y;
        if (dx * dx + dy * dy < 14 * 14) {
          ring.collected = true;
          this.rings += 1;
        }
      }
    }

    takeHit() {
      if (this.invincibleTimer > 0) {
        return;
      }

      this.invincibleTimer = 1.5;
      this.hurtTimer = 0.5;
      this.velocity.x = -3.2 * this.facing;
      this.velocity.y = -4.8;
      this.grounded = false;
      this.ground = null;
      this.groundSpeed = 0;
      this.rings = 0;
    }

    bounce() {
      this.velocity.y = -4.2;
      this.grounded = false;
      this.ground = null;
    }

    resetToSpawn() {
      this.position.x = this.spawn.x;
      this.position.y = this.spawn.y;
      this.velocity.x = 0;
      this.velocity.y = 0;
      this.groundSpeed = 0;
      this.grounded = false;
      this.ground = null;
      this.isRolling = false;
      this.isChargingSpinDash = false;
      this.spinDashCharge = 0;
    }

    draw(ctx) {
      if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer * 12) % 2 === 0) {
        return;
      }

      ctx.save();
      ctx.translate(Math.round(this.position.x), Math.round(this.position.y));
      if (this.grounded && this.ground) {
        ctx.rotate(this.ground.angle);
      }

      Art.drawSonic(ctx, {
        facing: this.facing,
        rolling: this.isRolling,
        frame: this.animationTime,
        blink: this.isChargingSpinDash,
      });

      ctx.restore();
    }
  }

  window.SonicGame = window.SonicGame || {};
  window.SonicGame.Player = Player;
})();
