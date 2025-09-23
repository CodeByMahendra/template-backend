import { CanvasRenderingContext2D, Image } from 'canvas';

const width = 1280;
const height = 720;

export const transitions = {
  // 1️ Fade transition
  fade: (
    ctx: CanvasRenderingContext2D,
    imgA: Image,
    imgB: Image,
    progress: number,
  ) => {
    ctx.globalAlpha = 1 - progress;
    ctx.drawImage(imgA, 0, 0, width, height);
    ctx.globalAlpha = progress;
    ctx.drawImage(imgB, 0, 0, width, height);
    ctx.globalAlpha = 1;
  },

  // 2 blueReveal transition
  blurReveal: (
    ctx: CanvasRenderingContext2D,
    imgA: Image,
    imgB: Image,
    progress: number,
  ) => {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(imgA, 0, 0, width, height);

    const scale = 1.2 - 0.2 * progress; // start zoomed in (blurry feel), shrink to normal

    const xOffset = (width - width * scale) / 2;
    const yOffset = (height - height * scale) / 2;

    ctx.save();
    ctx.globalAlpha = progress;
    ctx.drawImage(imgB, xOffset, yOffset, width * scale, height * scale);
    ctx.restore();
    ctx.globalAlpha = 1;
  },

  // 3. Slide Left
  slideLeft: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const offset = width * progress;
    ctx.drawImage(img1, -offset, 0, width, height);
    ctx.drawImage(img2, width - offset, 0, width, height);
  },

  // 4. Slide Right
  slideRight: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const offset = width * progress;
    ctx.drawImage(img1, offset, 0, width, height);
    ctx.drawImage(img2, offset - width, 0, width, height);
  },

  // 5. Slide Up
  slideUp: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const offset = height * progress;
    ctx.drawImage(img1, 0, -offset, width, height);
    ctx.drawImage(img2, 0, height - offset, width, height);
  },

  // 6. Slide Down
  slideDown: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const offset = height * progress;
    ctx.drawImage(img1, 0, offset, width, height);
    ctx.drawImage(img2, 0, offset - height, width, height);
  },

  // 7. Zoom In
  zoomIn: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const scale = 1 + progress;
    const offsetX = (width * (scale - 1)) / 2;
    const offsetY = (height * (scale - 1)) / 2;

    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.drawImage(img1, -offsetX, -offsetY, width * scale, height * scale);
    ctx.restore();

    ctx.globalAlpha = progress;
    ctx.drawImage(img2, 0, 0, width, height);
    ctx.globalAlpha = 1;
  },

  // 8. Zoom Out
  zoomOut: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const scale = 1 - progress * 0.5;
    const offsetX = (width * (1 - scale)) / 2;
    const offsetY = (height * (1 - scale)) / 2;

    ctx.drawImage(img2, 0, 0, width, height);
    ctx.globalAlpha = 1 - progress;
    ctx.drawImage(img1, offsetX, offsetY, width * scale, height * scale);
    ctx.globalAlpha = 1;
  },

  // 9. Rotation
  rotate: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const angle = progress * Math.PI * 2;

    ctx.drawImage(img2, 0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.translate(width / 2, height / 2);
    ctx.rotate(angle);
    ctx.drawImage(img1, -width / 2, -height / 2, width, height);
    ctx.restore();
  },

  // 10. Circle Wipe
  circleWipe: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    ctx.drawImage(img1, 0, 0, width, height);

    const maxRadius = Math.sqrt(width * width + height * height) / 2;
    const radius = progress * maxRadius;

    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img2, 0, 0, width, height);
    ctx.restore();
  },

  // 12. Pixelate
  pixelate: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    const pixelSize = Math.floor(20 * (1 - progress) + 1);

    ctx.drawImage(img2, 0, 0, width, height);

    if (pixelSize > 1) {
      ctx.globalAlpha = 1 - progress;
      for (let x = 0; x < width; x += pixelSize) {
        for (let y = 0; y < height; y += pixelSize) {
          ctx.drawImage(
            img1,
            x,
            y,
            pixelSize,
            pixelSize,
            x,
            y,
            pixelSize,
            pixelSize,
          );
        }
      }
      ctx.globalAlpha = 1;
    }
  },

  // 16. Ken Burns Effect (Slow Zoom + Pan)
  kenBurns: (
    ctx: CanvasRenderingContext2D,
    img1: any,
    img2: any,
    progress: number,
  ) => {
    // Img1 zooms and pans out
    const scale1 = 1 + progress * 0.3;
    const panX1 = progress * 50;
    const panY1 = progress * 30;

    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.translate(-panX1, -panY1);
    ctx.drawImage(img1, 0, 0, width * scale1, height * scale1);
    ctx.restore();

    // Img2 zooms in from small
    const scale2 = 0.8 + progress * 0.2;
    const offsetX2 = (width * (1 - scale2)) / 2;
    const offsetY2 = (height * (1 - scale2)) / 2;

    ctx.globalAlpha = progress;
    ctx.drawImage(img2, offsetX2, offsetY2, width * scale2, height * scale2);
    ctx.globalAlpha = 1;
  },

  // 11. Diamond Wipe
  // diamondWipe: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const size = progress * Math.max(width, height);
  //   const centerX = width / 2;
  //   const centerY = height / 2;

  //   ctx.save();
  //   ctx.beginPath();
  //   ctx.moveTo(centerX, centerY - size);
  //   ctx.lineTo(centerX + size, centerY);
  //   ctx.lineTo(centerX, centerY + size);
  //   ctx.lineTo(centerX - size, centerY);
  //   ctx.closePath();
  //   ctx.clip();
  //   ctx.drawImage(img2, 0, 0, width, height);
  //   ctx.restore();
  // },

  // // 13. Mosaic
  // mosaic: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   const tileSize = 40;
  //   const cols = Math.ceil(width / tileSize);
  //   const rows = Math.ceil(height / tileSize);
  //   const totalTiles = cols * rows;
  //   const revealedTiles = Math.floor(progress * totalTiles);

  //   ctx.drawImage(img1, 0, 0, width, height);

  //   for (let i = 0; i < revealedTiles; i++) {
  //     const row = Math.floor(i / cols);
  //     const col = i % cols;
  //     const x = col * tileSize;
  //     const y = row * tileSize;

  //     ctx.drawImage(img2, x, y, tileSize, tileSize, x, y, tileSize, tileSize);
  //   }
  // },

  // // 14. Wave
  // wave: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const waveHeight = 50;
  //   const frequency = 0.01;

  //   for (let x = 0; x < width; x++) {
  //     const waveY = Math.sin(x * frequency + progress * Math.PI * 2) * waveHeight;
  //     const clipHeight = height * progress + waveY;

  //     if (clipHeight > 0) {
  //       ctx.drawImage(img2, x, 0, 1, Math.min(clipHeight, height), x, 0, 1, Math.min(clipHeight, height));
  //     }
  //   }
  // },

  // 15. Star Burst
  // starBurst: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const centerX = width / 2;
  //   const centerY = height / 2;
  //   const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);
  //   const spikes = 8;

  //   ctx.save();
  //   ctx.beginPath();

  //   for (let i = 0; i < spikes * 2; i++) {
  //     const angle = (i * Math.PI) / spikes;
  //     const radius = (i % 2 === 0) ? progress * maxRadius : progress * maxRadius * 0.5;
  //     const x = centerX + Math.cos(angle) * radius;
  //     const y = centerY + Math.sin(angle) * radius;

  //     if (i === 0) ctx.moveTo(x, y);
  //     else ctx.lineTo(x, y);
  //   }

  //   ctx.closePath();
  //   ctx.clip();
  //   ctx.drawImage(img2, 0, 0, width, height);
  //   ctx.restore();
  // },

  // 18. Diamond Split
  // diamondSplit: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const size = progress * Math.max(width, height) * 0.8;
  //   const centerX = width / 2;
  //   const centerY = height / 2;

  //   ctx.save();
  //   ctx.beginPath();
  //   ctx.moveTo(centerX, centerY - size);
  //   ctx.lineTo(centerX + size, centerY);
  //   ctx.lineTo(centerX, centerY + size);
  //   ctx.lineTo(centerX - size, centerY);
  //   ctx.closePath();
  //   ctx.clip();
  //   ctx.drawImage(img2, 0, 0, width, height);
  //   ctx.restore();
  // },

  // 19. Glitch Transition
  // glitch: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const strips = 20;
  //   const stripHeight = height / strips;

  //   for (let i = 0; i < strips; i++) {
  //     if (Math.random() < progress) {
  //       const y = i * stripHeight;
  //       const offset = (Math.random() - 0.5) * 50 * progress;
  //       ctx.drawImage(img2, offset, y, width, stripHeight, 0, y, width, stripHeight);
  //     }
  //   }
  // },

  // // 20. RGB Split
  // rgbSplit: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   const offset = progress * 10;

  //   ctx.globalCompositeOperation = 'screen';
  //   ctx.fillStyle = 'red';
  //   ctx.globalAlpha = 1 - progress;
  //   ctx.drawImage(img1, -offset, 0, width, height);

  //   // Green channel
  //   ctx.fillStyle = 'lime';
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   // Blue channel
  //   ctx.fillStyle = 'blue';
  //   ctx.drawImage(img1, offset, 0, width, height);

  //   // Reset and draw img2
  //   ctx.globalCompositeOperation = 'source-over';
  //   ctx.globalAlpha = progress;
  //   ctx.drawImage(img2, 0, 0, width, height);
  //   ctx.globalAlpha = 1;
  // },

  // 18. Diamond Split
  // diamondSplit: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const size = progress * Math.max(width, height) * 0.8;
  //   const centerX = width / 2;
  //   const centerY = height / 2;

  //   ctx.save();
  //   ctx.beginPath();
  //   ctx.moveTo(centerX, centerY - size);
  //   ctx.lineTo(centerX + size, centerY);
  //   ctx.lineTo(centerX, centerY + size);
  //   ctx.lineTo(centerX - size, centerY);
  //   ctx.closePath();
  //   ctx.clip();
  //   ctx.drawImage(img2, 0, 0, width, height);
  //   ctx.restore();
  // },

  // 21. Venetian Blinds
  // venetianBlinds: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const blinds = 15;
  //   const blindHeight = height / blinds;

  //   for (let i = 0; i < blinds; i++) {
  //     const y = i * blindHeight;
  //     const blindProgress = Math.max(0, Math.min(1, (progress * 1.5) - (i * 0.1)));
  //     const revealHeight = blindHeight * blindProgress;

  //     if (revealHeight > 0) {
  //       ctx.drawImage(img2, 0, y, width, revealHeight, 0, y, width, revealHeight);
  //     }
  //   }
  // },

  // 22. Checkerboard
  // checkerboard: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const tileSize = 40;
  //   const cols = Math.ceil(width / tileSize);
  //   const rows = Math.ceil(height / tileSize);

  //   for (let row = 0; row < rows; row++) {
  //     for (let col = 0; col < cols; col++) {
  //       const x = col * tileSize;
  //       const y = row * tileSize;
  //       const delay = ((row + col) % 2) * 0.5;
  //       const tileProgress = Math.max(0, Math.min(1, progress - delay));

  //       if (tileProgress > 0) {
  //         ctx.globalAlpha = tileProgress;
  //         ctx.drawImage(img2, x, y, tileSize, tileSize, x, y, tileSize, tileSize);
  //       }
  //     }
  //   }
  //   ctx.globalAlpha = 1;
  // },

  // // 23. Wave Wipe
  // waveWipe: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const waveHeight = 60;
  //   const frequency = 0.02;

  //   for (let x = 0; x < width; x++) {
  //     const waveY = Math.sin(x * frequency) * waveHeight;
  //     const cutoffY = height * progress + waveY;

  //     if (cutoffY > 0) {
  //       const h = Math.min(cutoffY, height);
  //       ctx.drawImage(img2, x, 0, 1, h, x, 0, 1, h);
  //     }
  //   }
  // },

  // // 24. Kaleidoscope
  // kaleidoscope: (ctx: CanvasRenderingContext2D, img1: any, img2: any, progress: number) => {
  //   ctx.drawImage(img1, 0, 0, width, height);

  //   const centerX = width / 2;
  //   const centerY = height / 2;
  //   const segments = 8;

  //   ctx.save();
  //   ctx.translate(centerX, centerY);

  //   for (let i = 0; i < segments; i++) {
  //     const angle = (i * Math.PI * 2) / segments;
  //     const radius = progress * Math.min(centerX, centerY);

  //     ctx.save();
  //     ctx.rotate(angle);
  //     ctx.beginPath();
  //     ctx.moveTo(0, 0);
  //     ctx.arc(0, 0, radius, -Math.PI/segments, Math.PI/segments);
  //     ctx.closePath();
  //     ctx.clip();
  //     ctx.drawImage(img2, -centerX, -centerY, width, height);
  //     ctx.restore();
  //   }
  //   ctx.restore();
  // }
};

