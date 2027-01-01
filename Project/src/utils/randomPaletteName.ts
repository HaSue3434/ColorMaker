/** HEX → HSL (h: 0~360, s/l: 0~100) */
function hexToHsl(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h =
    max === r ? ((g - b) / d) % 6 :
    max === g ? (b - r) / d + 2 :
    (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return { h, s: s * 100, l: l * 100 };
}

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** 색상(hue) 구간별 이름 */
const HUE_NAMES: [number, string[]][] = [
  [8,   ["Crimson", "Scarlet", "Ruby", "Cherry", "Garnet"]],
  [18,  ["Vermilion", "Poppy", "Tomato", "Chili"]],
  [28,  ["Coral", "Salmon", "Persimmon", "Papaya"]],
  [38,  ["Tangerine", "Ember", "Terracotta", "Rust"]],
  [48,  ["Apricot", "Peach", "Copper", "Clay"]],
  [58,  ["Amber", "Honey", "Marigold", "Caramel"]],
  [68,  ["Saffron", "Mustard", "Gold", "Butter"]],
  [80,  ["Lemon", "Citrus", "Sunbeam", "Canary"]],
  [95,  ["Chartreuse", "Olive", "Pear", "Moss"]],
  [115, ["Lime", "Kiwi", "Matcha", "Pistachio"]],
  [140, ["Meadow", "Fern", "Leaf", "Clover"]],
  [160, ["Emerald", "Jade", "Forest", "Pine"]],
  [175, ["Mint", "Seafoam", "Spearmint", "Eucalyptus"]],
  [190, ["Teal", "Lagoon", "Aqua", "Tide"]],
  [205, ["Turquoise", "Cyan", "Glacier", "Pool"]],
  [220, ["Sky", "Azure", "Cerulean", "Horizon"]],
  [235, ["Ocean", "Sapphire", "Denim", "Harbor"]],
  [250, ["Cobalt", "Royal", "Navy", "Marine"]],
  [265, ["Indigo", "Iris", "Twilight", "Ink"]],
  [280, ["Violet", "Amethyst", "Lavender", "Periwinkle"]],
  [300, ["Orchid", "Plum", "Grape", "Lilac"]],
  [320, ["Magenta", "Fuchsia", "Mulberry", "Dragonfruit"]],
  [340, ["Berry", "Raspberry", "Peony", "Hibiscus"]],
  [360, ["Rose", "Blush", "Flamingo", "Petal", "Strawberry"]],
];


/** 분위기별 앞말 */
const MOODS = {
  dark:   ["Midnight", "Deep", "Night", "Velvet", "Shadow", "Noir"],    
  vivid:  ["Bright", "Electric", "Bold", "Vivid", "Neon", "Pop"],       
  pastel: ["Pastel", "Cotton", "Powder", "Sugar", "Cloud", "Milky"],    
  muted:  ["Misty", "Dusty", "Calm", "Quiet", "Faded", "Smoky"],        
  warm:   ["Sunny", "Golden", "Cozy", "Toasty", "Autumn", "Harvest"],   
  cool:   ["Fresh", "Breezy", "Crisp", "Arctic", "Frosty", "Coastal"],  
};

/**
 * 팔레트 색으로 이름 만들기
 * colors: [메인 배경, 서브 배경, 메인 포인트, 서브 포인트, 구분선]
 */
export function makePaletteName(colors: string[]): string {
  const bg = hexToHsl(colors[0] ?? "#FFFFFF");
  const point = hexToHsl(colors[2] ?? colors[0] ?? "#E46344");

  // 색 이름: 포인트 색의 hue 로
  const hueWords = HUE_NAMES.find(([max]) => point.h < max)?.[1] ?? HUE_NAMES[0][1];

  // 분위기: 배경 밝기 → 포인트 채도·밝기 → 따뜻함/차가움 순서로 판단
  const isWarm = point.h < 70 || point.h >= 330;
  const mood =
    bg.l < 30 ? MOODS.dark :
    point.s > 80 && point.l > 40 && point.l < 65 ? MOODS.vivid :
    point.l > 72 ? MOODS.pastel :
    point.s < 40 ? MOODS.muted :
    isWarm ? MOODS.warm :
    MOODS.cool;

  return `${pick(mood)} ${pick(hueWords)}`;
}