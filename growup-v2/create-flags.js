const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public', 'flags');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const flags = [
  'brazil', 'usa', 'uk', 'france', 'germany', 'japan', 'china', 'russia', 
  'spain', 'portugal', 'italy', 'canada', 'australia', 'ussr', 'egypt', 
  'rome', 'greece', 'persia', 'generic'
];

const svgTemplate = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" fill="#ccc" />
  <text x="50" y="50" font-family="sans-serif" font-size="20" text-anchor="middle" dominant-baseline="middle" fill="#333">FLAG</text>
</svg>`;

flags.forEach(flag => {
  const p = path.join(dir, `${flag}.svg`);
  fs.writeFileSync(p, svgTemplate.replace('FLAG', flag.substring(0, 4).toUpperCase()));
});

console.log('Flags created');
