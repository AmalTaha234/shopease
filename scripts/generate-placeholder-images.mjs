// Generates simple placeholder product images (SVG) into public/images/products/.
// Run with: npm run images
// These stand in for real product photos until real images are approved.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'products');
mkdirSync(outDir, { recursive: true });

// Make a colour lighter (pct > 0) or darker (pct < 0)
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    Math.max(0, Math.min(255, Math.round(pct < 0 ? v * (1 + pct) : v + (255 - v) * pct))),
  );
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// One drawing per product type. Each returns SVG shapes for a 400x400 canvas.
const shapes = {
  bag: (c) => `
    <path d="M150 175 C150 95 250 95 250 175" fill="none" stroke="${shade(c, -0.3)}" stroke-width="14" stroke-linecap="round"/>
    <rect x="95" y="160" width="210" height="165" rx="26" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="3"/>
    <path d="M95 215 H305" stroke="${shade(c, -0.15)}" stroke-width="4"/>
    <rect x="182" y="205" width="36" height="30" rx="6" fill="#D4A72C" stroke="#A97F12" stroke-width="3"/>`,
  tote: (c) => `
    <path d="M150 180 C150 90 180 90 180 180 M220 180 C220 90 250 90 250 180" fill="none" stroke="${shade(c, -0.3)}" stroke-width="10"/>
    <path d="M105 170 H295 L278 325 H122 Z" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="165" y="225" width="70" height="50" rx="6" fill="${shade(c, 0.25)}"/>`,
  crossbody: (c) => `
    <path d="M120 200 C110 60 290 60 280 200" fill="none" stroke="${shade(c, -0.3)}" stroke-width="8"/>
    <rect x="120" y="185" width="160" height="130" rx="30" fill="${c}" stroke="${shade(c, -0.25)}" stroke-width="3"/>
    <path d="M120 230 Q200 270 280 230" fill="none" stroke="${shade(c, -0.2)}" stroke-width="4"/>
    <circle cx="200" cy="252" r="9" fill="#D4A72C"/>`,
  watch: (c, face = '#1F2937') => `
    <rect x="168" y="45" width="64" height="310" rx="22" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <rect x="272" y="188" width="16" height="24" rx="4" fill="#9CA3AF"/>
    <circle cx="200" cy="200" r="78" fill="#C9CED6" stroke="#8B929C" stroke-width="3"/>
    <circle cx="200" cy="200" r="64" fill="${face}"/>
    <path d="M200 200 L200 152 M200 200 L232 216" stroke="${face === '#1F2937' ? '#F8FAFC' : '#1F2937'}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="200" cy="200" r="6" fill="#D4A72C"/>`,
  digitalWatch: (c) => `
    <rect x="165" y="45" width="70" height="310" rx="22" fill="${c}"/>
    <rect x="125" y="135" width="150" height="130" rx="32" fill="#374151" stroke="#111827" stroke-width="3"/>
    <rect x="148" y="165" width="104" height="70" rx="10" fill="#A7F3D0"/>
    <text x="200" y="214" font-family="monospace" font-size="34" font-weight="700" text-anchor="middle" fill="#064E3B">12:45</text>`,
  glasses: (c, lens = '#1F2937') => `
    <path d="M60 180 L30 160 M340 180 L370 160" stroke="${c}" stroke-width="10" stroke-linecap="round"/>
    <rect x="62" y="160" width="120" height="90" rx="40" fill="${lens}" stroke="${c}" stroke-width="10"/>
    <rect x="218" y="160" width="120" height="90" rx="40" fill="${lens}" stroke="${c}" stroke-width="10"/>
    <path d="M182 190 Q200 170 218 190" fill="none" stroke="${c}" stroke-width="10"/>
    <path d="M85 180 L120 175" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>
    <path d="M241 180 L276 175" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>`,
  roundGlasses: (c) => `
    <circle cx="125" cy="205" r="62" fill="#3F2A1D" stroke="${c}" stroke-width="10"/>
    <circle cx="275" cy="205" r="62" fill="#3F2A1D" stroke="${c}" stroke-width="10"/>
    <path d="M187 200 Q200 185 213 200" fill="none" stroke="${c}" stroke-width="10"/>
    <path d="M63 195 L35 180 M337 195 L365 180" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`,
  aviator: (c) => `
    <path d="M70 165 H185 C190 230 160 270 125 270 C85 270 65 230 70 165 Z" fill="#4B5563" stroke="${c}" stroke-width="8"/>
    <path d="M330 165 H215 C210 230 240 270 275 270 C315 270 335 230 330 165 Z" fill="#4B5563" stroke="${c}" stroke-width="8"/>
    <path d="M185 170 H215 M180 150 H220" stroke="${c}" stroke-width="7"/>`,
  headphones: (c) => `
    <path d="M105 235 C105 95 295 95 295 235" fill="none" stroke="${shade(c, -0.2)}" stroke-width="22" stroke-linecap="round"/>
    <rect x="80" y="205" width="62" height="105" rx="28" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <rect x="258" y="205" width="62" height="105" rx="28" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <rect x="128" y="222" width="18" height="72" rx="8" fill="${shade(c, -0.25)}"/>
    <rect x="254" y="222" width="18" height="72" rx="8" fill="${shade(c, -0.25)}"/>`,
  earbuds: (c) => `
    <rect x="110" y="230" width="180" height="90" rx="40" fill="${c}" stroke="#9CA3AF" stroke-width="3"/>
    <path d="M110 270 H290" stroke="#D1D5DB" stroke-width="3"/>
    <circle cx="160" cy="160" r="34" fill="${c}" stroke="#9CA3AF" stroke-width="3"/>
    <rect x="150" y="170" width="20" height="60" rx="10" fill="${c}" stroke="#9CA3AF" stroke-width="3"/>
    <circle cx="240" cy="160" r="34" fill="${c}" stroke="#9CA3AF" stroke-width="3"/>
    <rect x="230" y="170" width="20" height="60" rx="10" fill="${c}" stroke="#9CA3AF" stroke-width="3"/>`,
  speaker: (c) => `
    <rect x="125" y="90" width="150" height="240" rx="42" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <circle cx="200" cy="245" r="50" fill="${shade(c, -0.35)}"/>
    <circle cx="200" cy="245" r="20" fill="${shade(c, 0.3)}"/>
    <circle cx="200" cy="145" r="20" fill="${shade(c, -0.35)}"/>`,
  cap: (c) => `
    <path d="M100 255 C100 120 300 120 300 255 Z" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <path d="M200 140 V255" stroke="${shade(c, 0.2)}" stroke-width="3"/>
    <path d="M240 255 Q345 250 340 285 Q300 300 200 270 Z" fill="${shade(c, -0.15)}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <circle cx="200" cy="132" r="9" fill="${shade(c, -0.2)}"/>
    <text x="165" y="225" font-family="Georgia, serif" font-size="56" font-style="italic" font-weight="700" fill="#FFFFFF">S</text>`,
  bracelet: (c) => `
    <ellipse cx="200" cy="210" rx="125" ry="70" fill="none" stroke="${shade(c, -0.3)}" stroke-width="26"/>
    <ellipse cx="200" cy="210" rx="125" ry="70" fill="none" stroke="${c}" stroke-width="20" stroke-dasharray="18 8"/>
    <ellipse cx="200" cy="210" rx="125" ry="70" fill="none" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="4" stroke-dasharray="10 16"/>`,
  wallet: (c) => `
    <rect x="95" y="140" width="210" height="150" rx="20" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <path d="M95 175 H305" stroke="${shade(c, -0.2)}" stroke-width="3"/>
    <rect x="235" y="195" width="70" height="50" rx="12" fill="${shade(c, -0.15)}"/>
    <circle cx="260" cy="220" r="8" fill="#D4A72C"/>`,
  belt: (c) => `
    <rect x="40" y="185" width="320" height="42" rx="10" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <path d="M40 206 H360" stroke="${shade(c, 0.25)}" stroke-width="3" stroke-dasharray="10 8"/>
    <rect x="95" y="172" width="58" height="68" rx="10" fill="none" stroke="#9CA3AF" stroke-width="9"/>`,
  bottle: (c) => `
    <rect x="172" y="60" width="56" height="40" rx="10" fill="#374151"/>
    <rect x="140" y="95" width="120" height="240" rx="38" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <rect x="160" y="140" width="14" height="150" rx="7" fill="#FFFFFF" fill-opacity="0.35"/>`,
  mug: (c) => `
    <path d="M265 175 C325 175 325 275 265 275" fill="none" stroke="${shade(c, -0.2)}" stroke-width="20"/>
    <rect x="110" y="140" width="165" height="180" rx="26" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <path d="M160 120 Q150 100 165 85 M195 120 Q185 100 200 85 M230 120 Q220 100 235 85" fill="none" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>`,
  pouch: (c) => `
    <rect x="85" y="150" width="230" height="150" rx="40" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3"/>
    <path d="M105 180 H295" stroke="${shade(c, -0.3)}" stroke-width="6" stroke-dasharray="6 5"/>
    <rect x="275" y="168" width="14" height="40" rx="6" fill="#D1D5DB"/>`,
  plant: (c) => `
    <ellipse cx="170" cy="150" rx="28" ry="60" fill="#16A34A" transform="rotate(-25 170 150)"/>
    <ellipse cx="230" cy="150" rx="28" ry="60" fill="#22C55E" transform="rotate(25 230 150)"/>
    <ellipse cx="200" cy="130" rx="24" ry="62" fill="#15803D"/>
    <path d="M130 210 H270 L250 325 H150 Z" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="3" stroke-linejoin="round"/>`,
};

// filename → [shape, main colour, optional extra]
const images = {
  'classic-handbag': ['bag', '#E8D3B5'],
  'trendy-handbag': ['bag', '#F97316'],
  'canvas-tote-bag': ['tote', '#2E4A7D'],
  'mini-crossbody-bag': ['crossbody', '#B45C3D'],
  'leather-watch': ['watch', '#7B4A2A', '#1F2937'],
  'modern-watch': ['watch', '#A0663A', '#F8FAFC'],
  'sport-digital-watch': ['digitalWatch', '#111827'],
  'minimalist-steel-watch': ['watch', '#9CA3AF', '#F1F5F9'],
  'polarized-sunglasses': ['glasses', '#111827'],
  'round-retro-sunglasses': ['roundGlasses', '#92400E'],
  'aviator-sunglasses': ['aviator', '#B8892E'],
  'blue-light-glasses': ['glasses', '#1F2937', '#DBEAFE'],
  'wireless-headphones': ['headphones', '#E7E2DA'],
  'wireless-earbuds': ['earbuds', '#F8FAFC'],
  'portable-speaker': ['speaker', '#2563EB'],
  'kids-headphones': ['headphones', '#F472B6'],
  'classic-cap': ['cap', '#1E3A8A'],
  'chain-bracelet': ['bracelet', '#B6BCC6'],
  'leather-wallet': ['wallet', '#7B4A2A'],
  'woven-belt': ['belt', '#A16207'],
  'steel-water-bottle': ['bottle', '#0EA5E9'],
  'ceramic-coffee-mug': ['mug', '#FDBA74'],
  'travel-pouch': ['pouch', '#6D28D9'],
  'desk-plant-pot': ['plant', '#D97706'],
};

for (const [name, [shape, colour, extra]] of Object.entries(images)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <ellipse cx="200" cy="350" rx="130" ry="16" fill="#0F172A" fill-opacity="0.08"/>${shapes[shape](colour, extra)}
</svg>
`;
  writeFileSync(join(outDir, `${name}.svg`), svg);
}

console.log(`Generated ${Object.keys(images).length} placeholder images in ${outDir}`);
