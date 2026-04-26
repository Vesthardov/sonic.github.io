(function () {
  const GRAVITY = 0.21875;
  const SNAP_DISTANCE = 18;
  const AIR_DRAG = 0.96875;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function normalize(vector) {
    const length = Math.hypot(vector.x, vector.y) || 1;
    return { x: vector.x / length, y: vector.y / length };
  }

  function groundInfoAt(level, x) {
    const surfaceY = level.getGroundY(x);
    const slope = level.getSlope(x);
    const tangent = normalize({ x: 1, y: slope });
    const normal = normalize({ x: -slope, y: 1 });

    return {
      y: surfaceY,
      slope,
      tangent,
      normal,
      angle: Math.atan2(tangent.y, tangent.x),
    };
  }

  function moveAlongGround(entity, groundSpeed, dt) {
    entity.position.x += groundSpeed * entity.ground.tangent.x * dt * 60;
    entity.position.y += groundSpeed * entity.ground.tangent.y * dt * 60;
  }

  function applyGroundForces(entity, inputX, dt) {
    const config = entity.config;
    let speed = entity.groundSpeed;

    if (inputX !== 0) {
      speed += inputX * config.acceleration * dt * 60;
    } else {
      const friction = entity.isRolling ? config.rollFriction : config.friction;
      if (Math.abs(speed) <= friction * dt * 60) {
        speed = 0;
      } else {
        speed -= Math.sign(speed) * friction * dt * 60;
      }
    }

    if (entity.isRolling && inputX !== 0 && Math.sign(inputX) !== Math.sign(speed) && Math.abs(speed) > 0.15) {
      speed += inputX * config.rollControl * dt * 60;
    }

    speed -= entity.ground.slope * config.slopeFactor * dt * 60;

    entity.groundSpeed = clamp(speed, -config.rollMaxSpeed, config.rollMaxSpeed);
    if (!entity.isRolling) {
      entity.groundSpeed = clamp(entity.groundSpeed, -config.maxSpeed, config.maxSpeed);
    }
  }

  function launchFromGround(entity) {
    const tangent = entity.ground.tangent;
    const normal = entity.ground.normal;
    entity.velocity.x = entity.groundSpeed * tangent.x + normal.x * entity.config.jumpForce;
    entity.velocity.y = entity.groundSpeed * tangent.y - normal.y * entity.config.jumpForce;
    entity.grounded = false;
    entity.ground = null;
  }

  function applyAirForces(entity, inputX, dt) {
    entity.velocity.y += GRAVITY * dt * 60;

    if (inputX !== 0) {
      entity.velocity.x += inputX * entity.config.airAcceleration * dt * 60;
    } else {
      entity.velocity.x *= AIR_DRAG;
    }

    entity.velocity.x = clamp(entity.velocity.x, -entity.config.rollMaxSpeed, entity.config.rollMaxSpeed);
  }

  function moveInAir(entity, dt) {
    entity.position.x += entity.velocity.x * dt * 60;
    entity.position.y += entity.velocity.y * dt * 60;
  }

  function resolveGroundSnap(entity, level) {
    const ground = groundInfoAt(level, entity.position.x);
    const feetY = entity.position.y + entity.height * 0.5;
    const distance = ground.y - feetY;

    if (distance >= -entity.height * 0.45 && distance <= SNAP_DISTANCE && entity.velocity.y >= -1.5) {
      const projectedSpeed = entity.velocity.x * ground.tangent.x + entity.velocity.y * ground.tangent.y;
      entity.grounded = true;
      entity.ground = ground;
      entity.position.y = ground.y - entity.height * 0.5;
      entity.velocity.x = 0;
      entity.velocity.y = 0;
      entity.groundSpeed = projectedSpeed;

      if (Math.abs(entity.groundSpeed) < entity.config.rollEnterSpeed && !entity.isChargingSpinDash) {
        entity.isRolling = false;
      }
      return true;
    }

    return false;
  }

  function keepGrounded(entity, level) {
    const ground = groundInfoAt(level, entity.position.x);
    entity.ground = ground;
    entity.position.y = ground.y - entity.height * 0.5;
  }

  window.SonicGame = window.SonicGame || {};
  window.SonicGame.Physics = {
    groundInfoAt,
    moveAlongGround,
    applyGroundForces,
    launchFromGround,
    applyAirForces,
    moveInAir,
    resolveGroundSnap,
    keepGrounded,
  };
})();
