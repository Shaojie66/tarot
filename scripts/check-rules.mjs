// 硬规则检查（CLAUDE.md「抽牌只在客户端用 crypto.getRandomValues」「next/image 统一走 CardImage」）。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src', import.meta.url));
const errors = [];
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const f of walk(root).filter((p) => /\.(ts|tsx)$/.test(p) && !/\.test\./.test(p))) {
  const text = readFileSync(f, 'utf8');
  if (/Math\.random\s*\(/.test(text)) errors.push(`${f}: 禁用 Math.random，抽牌和随机只用 crypto.getRandomValues`);
  if (/from ['"]next\/image['"]/.test(text) && !f.endsWith('components/CardImage.tsx'))
    errors.push(`${f}: 图片统一走 CardImage 组件（内部 unoptimized），不要直接 import next/image`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
