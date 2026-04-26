(function () {
  function segment(x1, x2, y1, y2) {
    return { x1, x2, y1, y2 };
  }

  class Level {
    constructor() {
      this.width = 2048;
      this.height = 512;
      this.spawn = { x: 104, y: 96 };

      this.segments = [
        segment(0, 176, 170, 170),
        segment(176, 304, 170, 128),
        segment(304, 464, 128, 128),
        segment(464, 640, 128, 190),
        segment(640, 832, 190, 190),
        segment(832, 984, 190, 104),
        segment(984, 1168, 104, 104),
        segment(1168, 1328, 104, 194),
        segment(1328, 1536, 194, 174),
        segment(1536, 1712, 174, 118),
        segment(1712, 1904, 118, 150),
        segment(1904, 2048, 150, 150),
      ];

      this.rings = [
        { x: 248, y: 136, collected: false },
        { x: 264, y: 130, collected: false },
        { x: 280, y: 124, collected: false },
        { x: 856, y: 163, collected: false },
        { x: 872, y: 151, collected: false },
        { x: 888, y: 141, collected: false },
        { x: 1500, y: 154, collected: false },
      ];
    }

    getSegment(x) {
      const clampedX = Math.max(0, Math.min(x, this.width - 1));
      return this.segments.find((item) => clampedX >= item.x1 && clampedX <= item.x2) || this.segments[this.segments.length - 1];
    }

    getGroundY(x) {
      const s = this.getSegment(x);
      const t = (x - s.x1) / Math.max(1, s.x2 - s.x1);
      return s.y1 + (s.y2 - s.y1) * t;
    }

    getSlope(x) {
      const s = this.getSegment(x);
      return (s.y2 - s.y1) / Math.max(1, s.x2 - s.x1);
    }

    createBadniks() {
      return [
        new window.SonicGame.Badnik(388, this.getGroundY(388) - 12, 352, 440),
        new window.SonicGame.Badnik(932, this.getGroundY(932) - 12, 882, 968),
        new window.SonicGame.Badnik(1614, this.getGroundY(1614) - 12, 1560, 1688),
      ];
    }

    drawBackground(ctx, camera, width, height) {
      ctx.save();
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#4cbcff");
      sky.addColorStop(1, "#c6f2ff");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      const hillOffset = Math.floor(camera.x * 0.2);
      ctx.fillStyle = "#77bc58";
      ctx.beginPath();
      ctx.moveTo(-200, 168);
      for (let x = -200; x <= width + 240; x += 80) {
        const px = x - (hillOffset % 400);
        const peak = 26 + ((x / 80) % 2 === 0 ? 12 : 0);
        ctx.lineTo(px + 40, 168 - peak);
        ctx.lineTo(px + 80, 168);
      }
      ctx.lineTo(width + 240, height);
      ctx.lineTo(-200, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#d9fbff";
      for (let i = 0; i < 5; i += 1) {
        let cloudX = ((i * 82) - camera.x * 0.3) % (width + 70);
        if (cloudX < -40) {
          cloudX += width + 70;
        }
        const cloudY = 26 + (i % 3) * 16;
        ctx.fillRect(cloudX, cloudY, 22, 8);
        ctx.fillRect(cloudX + 6, cloudY - 4, 18, 8);
        ctx.fillRect(cloudX + 13, cloudY + 2, 20, 7);
      }
      ctx.restore();
    }

    drawPalmCluster(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#be7a33";
      ctx.fillRect(-3, -34, 6, 34);
      ctx.fillStyle = "#30ad4d";
      ctx.fillRect(-22, -44, 16, 6);
      ctx.fillRect(6, -44, 16, 6);
      ctx.fillRect(-10, -54, 20, 6);
      ctx.fillRect(-18, -32, 14, 6);
      ctx.fillRect(4, -32, 14, 6);
      ctx.restore();
    }

    drawShowcaseGround(ctx) {
      ctx.save();
      ctx.fillStyle = "#2cb353";
      ctx.fillRect(0, 170, 320, 54);
      ctx.fillStyle = "#f5d96e";
      ctx.fillRect(0, 166, 320, 6);
      ctx.fillStyle = "#b86f31";
      for (let x = 0; x < 320; x += 16) {
        for (let y = 172; y < 224; y += 16) {
          ctx.fillRect(x, y, 16, 16);
        }
      }
      ctx.restore();
    }

    draw(ctx, camera, width, height) {
      const startX = Math.floor(camera.x / 16) * 16 - 32;
      const endX = camera.x + width + 48;

      for (let x = startX; x <= endX; x += 16) {
        const groundY = this.getGroundY(x);
        const top = Math.floor(groundY / 16) * 16;

        ctx.fillStyle = "#2cb353";
        ctx.fillRect(x, top - 16, 16, 16);

        ctx.fillStyle = "#f5d96e";
        ctx.fillRect(x, top - 4, 16, 4);

        ctx.fillStyle = "#b86f31";
        for (let y = top; y < this.height; y += 16) {
          ctx.fillRect(x, y, 16, 16);
        }
      }

      for (let x = 96; x <= this.width; x += 240) {
        this.drawPalmCluster(ctx, x, this.getGroundY(x) - 2);
      }

      ctx.strokeStyle = "rgba(0, 0, 0, 0.15)";
      ctx.beginPath();
      for (let x = 0; x <= this.width; x += 8) {
        const y = this.getGroundY(x);
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      for (const ring of this.rings) {
        if (ring.collected) {
          continue;
        }
        ctx.fillStyle = "#ffd84d";
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f0a800";
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  window.SonicGame = window.SonicGame || {};
  window.SonicGame.Level = Level;
})();
