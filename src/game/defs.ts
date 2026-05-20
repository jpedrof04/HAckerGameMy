export interface Vec2 { x: number; y: number }

export interface ShopItem {
  id: string; name: string; desc: string; icon: string
  maxLevel: number; baseCost: number; costMult: number
  stat: string; perLevel: number
}

export interface SkillDef {
  id: string; name: string; desc: string; icon: string
  key: string; cooldown: number; cost: number; damage: number; color: string
}

export interface CharacterDef {
  id: string; name: string; color: string; colorDark: string; glowColor: string
  desc: string; speed: number; hp: number; baseDamage: number; fireRate: number
  skills: SkillDef[]; superName: string; superDesc: string
}

export const RANKS = [
  { id: 'd',  label: 'D',    points: 0,     mult: 1.0 },
  { id: 'c',  label: 'C',    points: 100,   mult: 1.5 },
  { id: 'b',  label: 'B',    points: 300,   mult: 2.0 },
  { id: 'a',  label: 'A',    points: 600,   mult: 3.0 },
  { id: 's',  label: 'S',    points: 1000,  mult: 4.5 },
  { id: 'ss', label: 'SS',   points: 2000,  mult: 7.0 },
  { id: 'sss',label: 'SSS',  points: 4000,  mult: 10.0 },
]

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'dmg',     name: 'Power Core',     desc: 'Aumenta dano dos ataques',       icon: '⚡', maxLevel: 10, baseCost: 30,  costMult: 1.6, stat: 'damage',    perLevel: 3 },
  { id: 'spd',     name: 'Speed Drive',    desc: 'Aumenta velocidade de movimento', icon: '💨', maxLevel: 10, baseCost: 25,  costMult: 1.5, stat: 'speed',     perLevel: 8 },
  { id: 'rate',    name: 'Overclock',      desc: 'Aumenta velocidade de tiro',      icon: '🔫', maxLevel: 10, baseCost: 35,  costMult: 1.6, stat: 'fireRate',  perLevel: -20 },
  { id: 'hp',      name: 'HP Boost',       desc: 'Aumenta HP máximo',               icon: '❤️', maxLevel: 15, baseCost: 20,  costMult: 1.4, stat: 'maxHp',     perLevel: 10 },
  { id: 'super',   name: 'Super Charger',  desc: 'Super carrega mais rápido',       icon: '💫', maxLevel: 5,  baseCost: 50,  costMult: 2.0, stat: 'superRate', perLevel: 15 },
]

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'hacker', name: 'Neon Hacker',
    color: '#00ff88', colorDark: '#00aa55', glowColor: 'rgba(0,255,136,0.4)',
    desc: 'Hacker balancedo. Disparos rápidos e precisos.',
    speed: 160, hp: 100, baseDamage: 8, fireRate: 180,
    skills: [
      { id: 'shield', name: 'Firewall', desc: 'Escudo invulnerável por 1.5s', icon: '🛡️', key: 'Q', cooldown: 5000, cost: 80, damage: 0, color: '#00ffff' },
      { id: 'burst', name: 'Virus Burst', desc: 'Explosão AoE ao redor do hacker', icon: '💥', key: 'W', cooldown: 4000, cost: 100, damage: 18, color: '#ff00ff' },
      { id: 'beam', name: 'Data Beam', desc: 'Raio devastador em linha reta', icon: '⚡', key: 'E', cooldown: 6000, cost: 150, damage: 28, color: '#ffff00' },
    ],
    superName: 'CODE RAIN', superDesc: 'Cascatas de código varrem o mapa inteiro!',
  },
  {
    id: 'mage', name: 'Cyber Mage',
    color: '#7c3aed', colorDark: '#5b21b6', glowColor: 'rgba(124,58,237,0.4)',
    desc: 'Mago digital. Alto dano mágico e área de efeito.',
    speed: 130, hp: 80, baseDamage: 12, fireRate: 350,
    skills: [
      { id: 'ward', name: 'Arcane Ward', desc: 'Barreira mágica que reflete dano', icon: '🔮', key: 'Q', cooldown: 6000, cost: 80, damage: 0, color: '#a78bfa' },
      { id: 'nova', name: 'Nova Pulse', desc: 'Anel de energia que expande', icon: '🌀', key: 'W', cooldown: 4500, cost: 100, damage: 22, color: '#8b5cf6' },
      { id: 'storm', name: 'Arc Storm', desc: 'Raio em cadeia entre inimigos', icon: '🌩️', key: 'E', cooldown: 5500, cost: 140, damage: 20, color: '#6366f1' },
    ],
    superName: 'VOID RIFT', superDesc: 'Um buraco negro suga e explode todos os bits!',
  },
  {
    id: 'blade', name: 'Shadow Blade',
    color: '#ef4444', colorDark: '#b91c1c', glowColor: 'rgba(239,68,68,0.4)',
    desc: 'Lâmina sombria. Corpo a corpo devastador e crítico.',
    speed: 200, hp: 130, baseDamage: 15, fireRate: 400,
    skills: [
      { id: 'dash', name: 'Shadow Step', desc: 'Investida que atravessa inimigos', icon: '💨', key: 'Q', cooldown: 3500, cost: 80, damage: 12, color: '#f87171' },
      { id: 'fury', name: 'Blade Fury', desc: 'Giro de lâminas ao redor', icon: '🌀', key: 'W', cooldown: 5000, cost: 110, damage: 25, color: '#ef4444' },
      { id: 'execute', name: 'Execution', desc: 'Golpe crítico em alvo único', icon: '🗡️', key: 'E', cooldown: 3000, cost: 130, damage: 35, color: '#dc2626' },
    ],
    superName: 'BLOOD MOON', superDesc: 'Ondas vermelhas varrem o mapa causando caos!',
  },
]

export interface PhaseDef {
  id: string; name: string; desc: string
  rankMin: string; levelMin: number
  bg: string; grid: string; gridSize: number
  enemyColors: [string, string, string, string]
  enemyShape: 'rect' | 'tri' | 'diamond' | 'hex' | 'circle' | 'star'
  enemyGlow: string; accent: string; bossName: string
  killsForBoss: number; bossHpMult: number
}

export const PHASES: PhaseDef[] = [
  {
    id: 'hacker', name: 'NEON MATRIX', desc: 'O grid verde do ciberespaço',
    rankMin: 'd', levelMin: 0,
    bg: '#05050c', grid: 'rgba(0,255,136,0.04)', gridSize: 32,
    enemyColors: ['#ff4466', '#ff8800', '#cc44ff', '#ff0044'],
    enemyShape: 'rect', enemyGlow: 'rgba(255,68,102,0.3)', accent: '#00ff88',
    bossName: 'SYSTEM OVERLORD', killsForBoss: 20, bossHpMult: 5,
  },
  {
    id: 'retro', name: 'RETRO VIBES', desc: 'Anos 80, pixels e neon',
    rankMin: 'c', levelMin: 3,
    bg: '#1a0a2e', grid: 'rgba(255,204,0,0.05)', gridSize: 24,
    enemyColors: ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff'],
    enemyShape: 'tri', enemyGlow: 'rgba(255,107,107,0.3)', accent: '#ffd93d',
    bossName: 'PIXEL TITAN', killsForBoss: 25, bossHpMult: 6,
  },
  {
    id: 'dark', name: 'VOID REALM', desc: 'Trevas, obsidiana e olhos vermelhos',
    rankMin: 'b', levelMin: 6,
    bg: '#0a0508', grid: 'rgba(180,0,60,0.04)', gridSize: 36,
    enemyColors: ['#8b0000', '#4a0010', '#660033', '#990044'],
    enemyShape: 'diamond', enemyGlow: 'rgba(139,0,0,0.3)', accent: '#ff0044',
    bossName: 'DARK OVERLORD', killsForBoss: 30, bossHpMult: 7,
  },
  {
    id: 'synthwave', name: 'SYNTHWAVE SUNSET', desc: 'Pôr do sol retrô futurista',
    rankMin: 'a', levelMin: 10,
    bg: '#0a0015', grid: 'rgba(255,0,128,0.05)', gridSize: 28,
    enemyColors: ['#ff007f', '#7000ff', '#00e5ff', '#ffcc00'],
    enemyShape: 'hex', enemyGlow: 'rgba(255,0,128,0.3)', accent: '#ff007f',
    bossName: 'WAVE MASTER', killsForBoss: 35, bossHpMult: 8,
  },
  {
    id: 'frutiger', name: 'FRUTIGER AERO', desc: 'Vidro, bolhas e frescor digital',
    rankMin: 's', levelMin: 15,
    bg: '#0a1428', grid: 'rgba(100,180,255,0.04)', gridSize: 40,
    enemyColors: ['#4fc3f7', '#81d4fa', '#29b6f6', '#0288d1'],
    enemyShape: 'circle', enemyGlow: 'rgba(79,195,247,0.3)', accent: '#4fc3f7',
    bossName: 'GLASS TITAN', killsForBoss: 40, bossHpMult: 9,
  },
  {
    id: 'forest', name: 'DIGITAL FOREST', desc: 'A natureza invadiu o sistema',
    rankMin: 'ss', levelMin: 21,
    bg: '#051005', grid: 'rgba(0,200,80,0.04)', gridSize: 30,
    enemyColors: ['#2e7d32', '#43a047', '#66bb6a', '#1b5e20'],
    enemyShape: 'star', enemyGlow: 'rgba(46,125,50,0.3)', accent: '#4caf50',
    bossName: 'FOREST SPIRIT', killsForBoss: 45, bossHpMult: 10,
  },
  {
    id: 'liquid', name: 'LIQUID GLASS', desc: 'Iridescente, fluido e hipnótico',
    rankMin: 'sss', levelMin: 28,
    bg: '#05080f', grid: 'rgba(200,150,255,0.03)', gridSize: 22,
    enemyColors: ['#e0b0ff', '#c084fc', '#a78bfa', '#818cf8'],
    enemyShape: 'hex', enemyGlow: 'rgba(224,176,255,0.3)', accent: '#c084fc',
    bossName: 'PRISMATIC GOD', killsForBoss: 50, bossHpMult: 12,
  },
]

export function getRank(points: number) {
  let r = RANKS[0]
  for (const rank of RANKS) if (points >= rank.points) r = rank
  return r
}

export function getPhase(rankLabel: string, level: number): PhaseDef {
  let best = PHASES[0]
  for (const p of PHASES) {
    const rankReq = RANKS.find(r => r.id === p.rankMin)
    const currentRank = RANKS.find(r => r.label.toLowerCase() === rankLabel.toLowerCase())
    if (currentRank && rankReq && currentRank.points >= rankReq.points && level >= p.levelMin) {
      best = p
    }
  }
  return best
}
