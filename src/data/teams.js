// The colours a team races in: bodywork, second colour, and the text that reads on each.
const teams = {
  mclaren: ['#ff8000', '#16181d', '#1f1000', '#ffffff'],
  ferrari: ['#dc0022', '#ffe13d', '#ffffff', '#2b0a00'],
  red_bull: ['#1b2f6b', '#ffcf1f', '#ffffff', '#14204a'],
  mercedes: ['#22d6c2', '#16181d', '#04201d', '#ffffff'],
  aston_martin: ['#0b6b58', '#cedc00', '#ffffff', '#0a2b22'],
  alpine: ['#0a72b4', '#ff87bc', '#ffffff', '#07304c'],
  williams: ['#1446c8', '#7fd0ff', '#ffffff', '#07204f'],
  rb: ['#3f5fe0', '#ffffff', '#ffffff', '#17245c'],
  sauber: ['#2f9e3f', '#16181d', '#06230b', '#ffffff'],
  audi: ['#c8ccd2', '#f50537', '#16181d', '#ffffff'],
  haas: ['#eceef1', '#e6002b', '#16181d', '#ffffff'],
  cadillac: ['#25272d', '#d6b370', '#ffffff', '#25200f'],
};

export function teamStyle(constructor) {
  const [shell, stripe, ink, stripeInk] = teams[constructor?.constructorId] ?? ['#59606d', '#c9ccd2', '#ffffff', '#16191f'];
  return { '--shell': shell, '--stripe': stripe, '--ink': ink, '--stripe-ink': stripeInk };
}
