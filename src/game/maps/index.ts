export interface PhaseDef {
  id: string; name: string; desc: string
  rankMin: string; levelMin: number
  bg: string; grid: string; gridSize: number
  enemyColors: [string, string, string, string]
  enemyShape: 'rect' | 'tri' | 'diamond' | 'hex' | 'circle' | 'star'
  enemyGlow: string; accent: string; bossName: string
  killsForBoss: number; bossHpMult: number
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

export const PHASES: PhaseDef[] = [
  {
    id: 'hacker', name: 'RUÍNAS DA MATRIZ', desc: 'A floresta pós-apocalíptica tomada pelo grid',
    rankMin: 'd', levelMin: 0,
    bg: '#05050c', grid: 'rgba(0,255,136,0.04)', gridSize: 32,
    enemyColors: ['#ff4466', '#ff8800', '#cc44ff', '#ff0044'],
    enemyShape: 'rect', enemyGlow: 'rgba(255,68,102,0.3)', accent: '#00ff88',
    bossName: 'SENTINELA DA MATRIZ', killsForBoss: 20, bossHpMult: 5,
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
    id: 'liquid', name: 'TRON: O ABISMO', desc: 'Nas profundezas do grid, o terror cibernético aguarda',
    rankMin: 'sss', levelMin: 28,
    bg: '#000510', grid: 'rgba(0,255,255,0.03)', gridSize: 22,
    enemyColors: ['#00ffff', '#004444', '#00ff88', '#002222'],
    enemyShape: 'hex', enemyGlow: 'rgba(0,255,255,0.25)', accent: '#00ffff',
    bossName: 'MCP DAS TREVAS', killsForBoss: 50, bossHpMult: 12,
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

export function getPhaseById(id: string): PhaseDef {
  return PHASES.find(p => p.id === id) || PHASES[0]
}

// Background image loading (suporte a múltiplas fases)
const bgImages: Record<string, HTMLImageElement> = {}
const bgLoaded: Record<string, boolean> = {}

const BG_MAP: Record<string, string> = {
  hacker: '/bg-fase1.jpg',
  retro: '/bg-fase2.jpg',
}

export function loadPhaseBackgrounds() {
  for (const [phaseId, src] of Object.entries(BG_MAP)) {
    if (bgLoaded[phaseId]) continue
    const img = new Image()
    img.onload = () => { bgLoaded[phaseId] = true }
    img.src = src
    bgImages[phaseId] = img
    bgLoaded[phaseId] = false
  }
}

export function drawBackground(ctx: CanvasRenderingContext2D, phaseId: string, phaseDef: PhaseDef, W: number, H: number) {
  if (bgLoaded[phaseId] && bgImages[phaseId]) {
    ctx.drawImage(bgImages[phaseId], 0, 0, W, H)
    return
  }
  ctx.fillStyle = phaseDef.bg
  ctx.fillRect(0, 0, W, H)
}
