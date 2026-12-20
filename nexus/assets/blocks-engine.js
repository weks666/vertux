// Court coordinates stay independent of CSS pixels and input device.
export const WIDTH = 800;
const glyphs = {
  '4': ['10010','10010','10010','11111','00010','00010','00010'],
  '0': ['01110','10001','10001','10001','10001','10001','01110'],
  N: ['10001','11001','11001','10101','10011','10011','10001'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  X: ['10001','10001','01010','00100','01010','10001','10001'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
};
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

// A level number always reconstructs the same board, also after a miss or reload.
export function pattern(level) {
  const word = level === 1 ? '404' : level === 2 ? 'NEXUS' : null;
  if (word) return glyphs[word[0]].map((_, i) => [...word].map(c => glyphs[c][i]).join('0'));
  if (level === 3) return ['1110000000111','1110000000111','0111000001110',
    '0111000001110','0011100011100','0011100011100','0001110111000','0000111110000','0000111110000'];
  let seed = level;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const half = 6 + level % 5;
  const rows = 6 + Math.floor(level / 5) % 4;
  const lines = Array.from({length:rows}, () => Array(2 * half + 1).fill('0'));
  for (let x = 0; x <= half; x++) {
    const wave = Math.sin(x * Math.PI / half + level * .71);
    const center = Math.round((rows - 1) * (.5 + .32 * wave));
    for (let y = 0; y < rows; y++) {
      const d = Math.abs(y - center);
      const chance = [d <= 1 ? .9 : .13, d === 2 ? .98 : .18, y % 2 ? .28 : .6, .42][level % 4];
      if (y === center || random() < chance) lines[y][x] = lines[y][2 * half - x] = '1';
    }
  }
  return lines.map(row => row.join(''));
}

export function round(level, tall = false) {
  const grid = pattern(level);
  const height = tall ? 622 : 432;
  const stepX = (grid[0].length > 20 ? 714 : 626) / grid[0].length;
  const stepY = (tall ? 249 : 189) / grid.length;
  const gap = stepX > 30 ? 5 : 3;
  const left = (WIDTH - stepX * grid[0].length + gap) / 2;
  const blocks = [];
  grid.forEach((line, row) => [...line].forEach((bit, col) => {
    if (bit === '1') blocks.push({
      x: left + col * stepX, y: (tall ? 64 : 43) + row * stepY,
      w: stepX - gap, h: stepY - 4, row, id: blocks.length,
    });
  }));
  const radius = tall ? 11 : 8;
  const paddle = {
    x:WIDTH/2, y:height - (tall ? 78 : 39), h:tall ? 17 : 12,
    w:(tall ? 198 : 164) - Math.min(level - 1, 12) * 3,
  };
  return {
    level, blocks, total: blocks.length, height, paddle,
    speed: (tall ? 421 : 367) + Math.min(145, (level - 1) * 9),
    ball: {x:paddle.x, y:paddle.y - radius - 2, radius, vx:0, vy:0},
  };
}

export function move({paddle}, x) {
  paddle.x = clamp(x, paddle.w / 2, WIDTH - paddle.w / 2);
}

export function serve({ball, speed, level}) {
  ball.vx = (level % 2 ? 1 : -1) * speed * .42;
  ball.vy = -Math.sqrt(speed * speed - ball.vx * ball.vx);
}

// Travel in substeps much shorter than a ball radius, including on slow phones.
// Resolve just one brick at each contact, so adjacent corners cannot flip speed twice.
export function step(game, elapsed, onBreak) {
  const {ball:b, paddle:p, speed, blocks} = game;
  const r = b.radius;
  const steps = Math.max(1, Math.ceil(elapsed * speed / 2));
  const dt = elapsed / steps;
  for (let n = 0; n < steps; n++) {
    const prevY = b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < r || b.x > WIDTH - r) {
      b.x = clamp(b.x, r, WIDTH - r);
      b.vx *= -1;
    }
    if (b.y < r) { b.y = r; b.vy = Math.abs(b.vy); }
    if (b.vy > 0 && prevY + r <= p.y && b.y + r >= p.y && Math.abs(b.x - p.x) <= p.w / 2 + r * .65) {
      const offset = clamp((b.x - p.x) / (p.w / 2), -1, 1);
      const angle = Math.abs(offset) < .08 ? Math.sign(b.vx || 1) * .1 : offset * 1.1;
      b.vx = speed * Math.sin(angle);
      b.vy = -speed * Math.cos(angle);
      b.y = p.y - r - .01;
    }
    if (b.y - r > game.height) return 'lost';
    for (const block of blocks) {
      if (b.y + r < block.y || b.y - r > block.y + block.h ||
          b.x + r < block.x || b.x - r > block.x + block.w) continue;
      const dx = b.x - clamp(b.x, block.x, block.x + block.w);
      const dy = b.y - clamp(b.y, block.y, block.y + block.h);
      const distance = Math.hypot(dx, dy);
      if (distance > r || b.vx * dx + b.vy * dy >= 0) continue;
      const horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal) {
        b.vx *= -1;
        b.x = dx < 0 ? block.x - r : block.x + block.w + r;
      } else {
        b.vy *= -1;
        b.y = dy < 0 ? block.y - r : block.y + block.h + r;
      }
      blocks.splice(blocks.indexOf(block), 1);
      onBreak(block);
      if (!blocks.length) return 'won';
      break;
    }
  }
  return 'playing';
}
