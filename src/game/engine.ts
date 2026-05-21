import type { Vec2, CharacterDef } from './characters'
import { CHARACTERS } from './characters'
import { getRank, PHASES, getPhase, getPhaseById, drawBackground, loadPhaseBackgrounds } from './maps'
import { SFX } from './sounds'

// ==================== IMAGE ASSETS ====================
let attkImg: HTMLImageElement | null = null
let attkLoaded = false
let overrideImg: HTMLImageElement | null = null
let overrideLoaded = false
let overrideAtkImg: HTMLImageElement | null = null
let overrideAtkLoaded = false
let overrideSuperImg: HTMLImageElement | null = null
let overrideSuperLoaded = false

function loadAssets() {
  if (!attkLoaded) {
    attkImg = new Image()
    attkImg.onload = () => { attkLoaded = true }
    attkImg.src = '/attk.png'
  }
  if (!overrideLoaded) {
    overrideImg = new Image()
    overrideImg.onload = () => { overrideLoaded = true }
    overrideImg.src = '/override.png'
  }
  if (!overrideAtkLoaded) {
    overrideAtkImg = new Image()
    overrideAtkImg.onload = () => { overrideAtkLoaded = true }
    overrideAtkImg.src = '/mtbacana.png'
  }
  if (!overrideSuperLoaded) {
    overrideSuperImg = new Image()
    overrideSuperImg.onload = () => { overrideSuperLoaded = true }
    overrideSuperImg.src = '/special.png'
  }
}

// ==================== CONSTANTS ====================
export const W = 800
export const H = 600
const PLAYER_SIZE = 22
const ENEMY_BASE_SIZE = 18
const PROJ_SIZE = 5
const XP_PER_LEVEL = 60
const WAVE_BASE = 4
const SUPER_MAX = 100

// ==================== ENTITY TYPES ====================
export interface Player {
  pos: Vec2; hp: number; maxHp: number; xp: number; level: number
  kills: number; score: number; credits: number; rankPoints: number
  shootTimer: number; iframes: number; dir: number; combo: number; comboTimer: number
  upgrades: Record<string, number>; skillsUnlocked: boolean[]
  superCharge: number; superActive: boolean; superTimer: number
  charId: string; dashVx: number; dashVy: number; dashTimer: number
}

export interface Enemy {
  pos: Vec2; hp: number; maxHp: number; speed: number; size: number
  type: number; xpVal: number; flash: number; isElite: boolean; isBoss: boolean
  attackTimer: number; attackCooldown: number; pattern: number
}

export interface Projectile {
  pos: Vec2; vel: Vec2; damage: number; color: string; size: number; fromEnemy?: boolean
}

export interface Particle {
  pos: Vec2; vel: Vec2; life: number; maxLife: number; color: string; size: number
}

export interface DamageNum {
  pos: Vec2; text: string; life: number; color: string
}

export interface SuperEffect {
  active: boolean; timer: number; phase: number; color: string
  particles: { pos: Vec2; vel: Vec2; life: number; size: number; color: string }[]
}

export interface GameState {
  player: Player; enemies: Enemy[]; projectiles: Projectile[]; particles: Particle[]
  damageNums: DamageNum[]; wave: number; gameOver: boolean; paused: boolean
  waveTimer: number; spawnTimer: number; screenShake: number; char: CharacterDef
  skillCooldowns: number[]; superFx: SuperEffect
  phaseId: string; killsInPhase: number; bossSpawned: boolean
  lastPhaseId: string; phaseChanged: boolean
}

// ==================== CREATE STATE ====================
export function createGameState(charId: string): GameState {
  loadPhaseBackgrounds()
  loadAssets()
  const char = CHARACTERS.find(c => c.id === charId) || CHARACTERS[0]
  const cHp = char.hp
  return {
    player: {
      pos: { x: W / 2, y: H / 2 }, hp: cHp, maxHp: cHp, xp: 0, level: 1,
      kills: 0, score: 0, credits: 0, rankPoints: 0,
      shootTimer: 0, iframes: 0, dir: 1, combo: 0, comboTimer: 0,
      upgrades: {}, skillsUnlocked: char.skills.map((_, i) => char.id === 'admin' || false),
      superCharge: 0, superActive: false, superTimer: 0,
      charId, dashVx: 0, dashVy: 0, dashTimer: 0,
    },
    enemies: [], projectiles: [], particles: [], damageNums: [],
    wave: 1, gameOver: false, paused: false,
    waveTimer: 0, spawnTimer: 1, screenShake: 0, char,
    skillCooldowns: char.skills.map(() => 0), superFx: { active: false, timer: 0, phase: 0, color: char.color, particles: [] },
    phaseId: 'hacker', killsInPhase: 0, bossSpawned: false,
    lastPhaseId: 'hacker', phaseChanged: false,
  }
}

function getStat(stats: Record<string, number>, key: string) { return stats[key] || 0 }

// ==================== PLAYER RENDERING ====================
function drawHacker(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, flash: boolean) {
  const p = (v: number) => Math.round(v)
  const s = (v: number) => Math.round(v * (PLAYER_SIZE / 22))
  if (flash) { ctx.fillStyle = '#ffffff' } else { ctx.fillStyle = '#00ff88' }
  ctx.fillRect(p(x) - s(8), p(y) - s(14), s(16), s(16))
  if (!flash) {
    ctx.fillStyle = '#00cc66'
    ctx.fillRect(p(x) - s(8), p(y) - s(14), s(16), s(3))
    ctx.fillStyle = '#22dd88'
    ctx.fillRect(p(x) - s(5), p(y) - s(20), s(10), s(8))
    ctx.fillStyle = '#00ff88'
    ctx.fillRect(p(x) - s(4), p(y) - s(18), s(3), s(3))
    ctx.fillRect(p(x) + s(1), p(y) - s(18), s(3), s(3))
    ctx.fillStyle = '#115533'
    ctx.fillRect(p(x) - s(5), p(y) + s(2), s(4), s(8))
    ctx.fillRect(p(x) + s(1), p(y) + s(2), s(4), s(8))
    ctx.fillStyle = '#22bb77'
    ctx.fillRect(p(x) - s(11), p(y) - s(11), s(4), s(10))
    ctx.fillRect(p(x) + s(7), p(y) - s(11), s(4), s(10))
  }
  ctx.fillStyle = '#00ffaa'
  ctx.fillRect(p(x) + (dir > 0 ? s(11) : s(-15)), p(y) - s(5), s(5), s(3))
  ctx.fillRect(p(x) + (dir > 0 ? s(13) : s(-15)), p(y) - s(4), s(3), s(5))
}

function drawMage(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, flash: boolean) {
  const p = (v: number) => Math.round(v)
  const s = (v: number) => Math.round(v * (PLAYER_SIZE / 22))
  if (flash) { ctx.fillStyle = '#ffffff' } else { ctx.fillStyle = '#7c3aed' }
  ctx.fillRect(p(x) - s(8), p(y) - s(14), s(16), s(16))
  if (!flash) {
    ctx.fillStyle = '#6d28d9'
    ctx.fillRect(p(x) - s(8), p(y) - s(6), s(16), s(2))
    ctx.fillStyle = '#8b5cf6'
    ctx.fillRect(p(x) - s(5), p(y) - s(20), s(10), s(8))
    ctx.fillStyle = '#a78bfa'
    ctx.fillRect(p(x) - s(4), p(y) - s(18), s(3), s(3))
    ctx.fillRect(p(x) + s(1), p(y) - s(18), s(3), s(3))
    ctx.fillStyle = '#3b0764'
    ctx.fillRect(p(x) - s(5), p(y) + s(2), s(4), s(8))
    ctx.fillRect(p(x) + s(1), p(y) + s(2), s(4), s(8))
    ctx.fillStyle = '#8b5cf6'
    ctx.fillRect(p(x) - s(11), p(y) - s(11), s(4), s(10))
    ctx.fillRect(p(x) + s(7), p(y) - s(11), s(4), s(10))
    ctx.fillStyle = 'rgba(124,58,237,0.3)'
    ctx.fillRect(p(x) - s(12), p(y) - s(16), s(24), s(24))
  }
  ctx.fillStyle = '#c4b5fd'
  ctx.fillRect(p(x) + (dir > 0 ? s(11) : s(-15)), p(y) - s(5), s(5), s(3))
}

function drawBlade(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, flash: boolean) {
  const p = (v: number) => Math.round(v)
  const s = (v: number) => Math.round(v * (PLAYER_SIZE / 22))
  if (flash) { ctx.fillStyle = '#ffffff' } else { ctx.fillStyle = '#ef4444' }
  ctx.fillRect(p(x) - s(8), p(y) - s(14), s(16), s(16))
  if (!flash) {
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(p(x) - s(8), p(y) - s(6), s(16), s(2))
    ctx.fillStyle = '#f87171'
    ctx.fillRect(p(x) - s(5), p(y) - s(20), s(10), s(8))
    ctx.fillStyle = '#fca5a5'
    ctx.fillRect(p(x) - s(4), p(y) - s(18), s(3), s(3))
    ctx.fillRect(p(x) + s(1), p(y) - s(18), s(3), s(3))
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(p(x) - s(5), p(y) + s(2), s(4), s(8))
    ctx.fillRect(p(x) + s(1), p(y) + s(2), s(4), s(8))
    ctx.fillStyle = '#b91c1c'
    ctx.fillRect(p(x) - s(11), p(y) - s(11), s(4), s(10))
    ctx.fillRect(p(x) + s(7), p(y) - s(11), s(4), s(10))
    ctx.fillStyle = 'rgba(239,68,68,0.25)'
    ctx.fillRect(p(x) - s(12), p(y) - s(16), s(24), s(24))
  }
  ctx.fillStyle = '#fca5a5'
  ctx.fillRect(p(x) + (dir > 0 ? s(11) : s(-15)), p(y) - s(5), s(5), s(3))
  ctx.fillRect(p(x) + (dir > 0 ? s(8) : s(-10)), p(y) - s(1), s(3), s(1))
}

function drawAdmin(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, flash: boolean, attacking?: boolean, superActive?: boolean) {
  const sz = PLAYER_SIZE * 2.2
  const usingSuper = superActive && overrideSuperLoaded && overrideSuperImg
  const usingAtk = !usingSuper && attacking && overrideAtkLoaded && overrideAtkImg
  const img = usingSuper ? overrideSuperImg : (usingAtk ? overrideAtkImg : (overrideLoaded && overrideImg ? overrideImg : null))
  if (img) {
    if (flash) { ctx.globalAlpha = 0.5 }
    ctx.drawImage(img, x - sz / 2, y - sz / 2 + 2, sz, sz)
    ctx.globalAlpha = 1
    // Aura glow
    ctx.fillStyle = usingSuper ? 'rgba(255,50,50,0.15)' : (usingAtk ? 'rgba(255,200,0,0.1)' : 'rgba(255,0,255,0.08)')
    ctx.beginPath()
    ctx.arc(x, y, sz * 0.8, 0, Math.PI * 2)
    ctx.fill()
  } else {
    // Fallback pixel art
    const p = (v: number) => Math.round(v)
    const s = (v: number) => Math.round(v * (PLAYER_SIZE / 22))
    if (flash) { ctx.fillStyle = '#ffffff' } else { ctx.fillStyle = '#ff00ff' }
    ctx.fillRect(p(x) - s(10), p(y) - s(16), s(20), s(20))
    if (!flash) {
      ctx.fillStyle = '#cc00cc'
      ctx.fillRect(p(x) - s(10), p(y) - s(6), s(20), s(3))
      ctx.fillStyle = '#ff66ff'
      ctx.fillRect(p(x) - s(6), p(y) - s(22), s(12), s(8))
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(p(x) - s(5), p(y) - s(20), s(3), s(3))
      ctx.fillRect(p(x) + s(2), p(y) - s(20), s(3), s(3))
      ctx.fillStyle = '#660066'
      ctx.fillRect(p(x) - s(6), p(y) + s(4), s(5), s(10))
      ctx.fillRect(p(x) + s(1), p(y) + s(4), s(5), s(10))
      ctx.fillStyle = '#aa00aa'
      ctx.fillRect(p(x) - s(13), p(y) - s(13), s(5), s(12))
      ctx.fillRect(p(x) + s(8), p(y) - s(13), s(5), s(12))
      ctx.fillStyle = '#ffdd00'
      ctx.fillRect(p(x) - s(4), p(y) - s(26), s(8), s(4))
      ctx.fillRect(p(x) - s(6), p(y) - s(22), s(12), s(2))
      ctx.fillStyle = 'rgba(255,0,255,0.15)'
      ctx.fillRect(p(x) - s(14), p(y) - s(18), s(28), s(28))
    }
    ctx.fillStyle = '#ff88ff'
    ctx.fillRect(p(x) + (dir > 0 ? s(13) : s(-17)), p(y) - s(6), s(6), s(4))
    ctx.fillRect(p(x) + (dir > 0 ? s(15) : s(-17)), p(y) - s(5), s(4), s(6))
  }
}

const DRAW_FN: Record<string, (ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, flash: boolean, attacking?: boolean, superActive?: boolean) => void> = {
  hacker: drawHacker, mage: drawMage, blade: drawBlade, admin: drawAdmin,
}

// ==================== ENEMY RENDERING (phase-aware) ====================
function drawEnemyShape(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, shape: string, color: string, flash: number) {
  const p = (v: number) => Math.round(v)
  const h = size / 2
  ctx.fillStyle = flash > 0 ? '#ffffff' : color
  switch (shape) {
    case 'rect':
      ctx.fillRect(p(x - h), p(y - h), size, size)
      break
    case 'tri': {
      ctx.beginPath()
      ctx.moveTo(p(x), p(y - h))
      ctx.lineTo(p(x + h), p(y + h))
      ctx.lineTo(p(x - h), p(y + h))
      ctx.closePath()
      ctx.fill()
      break
    }
    case 'diamond':
      ctx.save()
      ctx.translate(p(x), p(y))
      ctx.rotate(Math.PI / 4)
      ctx.fillRect(p(-h * 0.7), p(-h * 0.7), p(h * 1.4), p(h * 1.4))
      ctx.restore()
      break
    case 'hex': {
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6
        const px = x + h * Math.cos(a)
        const py = y + h * Math.sin(a)
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fill()
      break
    }
    case 'circle':
      ctx.beginPath()
      ctx.arc(x, y, h * 0.9, 0, Math.PI * 2)
      ctx.fill()
      break
    case 'star': {
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI / 5) * i - Math.PI / 2
        const r = i % 2 === 0 ? h : h * 0.45
        const px = x + r * Math.cos(a)
        const py = y + r * Math.sin(a)
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
      }
      ctx.closePath()
      ctx.fill()
      break
    }
  }
}

function drawEnemy(ctx: CanvasRenderingContext2D, x: number, y: number, type: number, flash: number, size: number, isBoss: boolean, phaseShape: string, phaseColors: [string, string, string, string], phaseGlow: string) {
  const p = (v: number) => Math.round(v)
  const c = phaseColors[type % 4]
  const shape = isBoss ? 'star' : phaseShape
  const drawSize = isBoss ? size * 1.3 : size

  // Boss glow
  if (isBoss) {
    ctx.strokeStyle = phaseGlow
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(x, y, drawSize + 6, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = phaseGlow.replace('0.3', '0.1')
    ctx.beginPath()
    ctx.arc(x, y, drawSize + 10, 0, Math.PI * 2)
    ctx.fill()
  }

  drawEnemyShape(ctx, x, y, drawSize, shape, c, flash)

  // Eyes
  if (flash <= 0) {
    ctx.fillStyle = '#fff'
    const es = Math.max(2, drawSize * 0.18)
    ctx.fillRect(p(x - drawSize * 0.25 - es / 2), p(y - drawSize * 0.15), es, es)
    ctx.fillRect(p(x + drawSize * 0.25 - es / 2), p(y - drawSize * 0.15), es, es)
    // Boss crown
    if (isBoss) {
      ctx.fillStyle = '#ffdd00'
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(p(x + i * drawSize * 0.25 - 2), p(y - drawSize * 0.6), 4, 6)
      }
    }
  }
}

// ==================== UPDATE ====================
export function update(state: GameState, dt: number, keys: Set<string>, mouse: Vec2, mouseDown: boolean) {
  const g = state
  if (g.gameOver || g.paused) return
  const p = g.player
  const ch = g.char

  // Movement
  let mx = 0, my = 0
  if (p.dashTimer > 0) { mx = p.dashVx; my = p.dashVy }
  else {
    if (keys.has('w')) my = -1
    if (keys.has('s')) my = 1
    if (keys.has('a')) mx = -1
    if (keys.has('d')) mx = 1
  }
  if (mx !== 0 || my !== 0) {
    const len = Math.sqrt(mx * mx + my * my)
    mx /= len; my /= len
    if (mx !== 0 && p.dashTimer <= 0) p.dir = mx > 0 ? 1 : -1
  }
  const speedBonus = getStat(p.upgrades, 'spd')
  const spd = ch.speed + speedBonus * 8
  p.pos.x += mx * spd * dt
  p.pos.y += my * spd * dt
  p.pos.x = Math.max(PLAYER_SIZE, Math.min(W - PLAYER_SIZE, p.pos.x))
  p.pos.y = Math.max(PLAYER_SIZE, Math.min(H - PLAYER_SIZE, p.pos.y))

  // Combo timer
  if (p.comboTimer > 0) p.comboTimer -= dt * 1000
  else { p.combo = 0 }

  // Cooldowns
  if (p.shootTimer > 0) p.shootTimer -= dt * 1000
  if (p.iframes > 0) p.iframes -= dt * 1000
  if (p.dashTimer > 0) p.dashTimer -= dt * 1000
  g.skillCooldowns = g.skillCooldowns.map(c => Math.max(0, c - dt * 1000))
  if (g.screenShake > 0) g.screenShake *= 0.9
  g.waveTimer += dt

  // Super active timer
  if (p.superActive) {
    p.superTimer -= dt * 1000
    if (p.superTimer <= 0) {
      p.superActive = false
      // Super end explosion
      g.screenShake = 12
      spawnParticles(g, p.pos, '#ffdd00', 40, 200)
      g.enemies.forEach(e => {
        e.hp -= 30 + p.level * 3
        e.flash = 200
      })
    }
    // Character-specific super continuous effect
    switch (ch.id) {
      case 'hacker':
        // CODE RAIN: projectiles rain from sky
        g.screenShake = Math.max(g.screenShake, 3)
        if (Math.random() > 0.85) {
          const rx = Math.random() * W
          g.projectiles.push({
            pos: { x: rx, y: -10 },
            vel: { x: (Math.random() - 0.5) * 30, y: 300 + Math.random() * 100 },
            damage: Math.round(8 + p.level * 2), color: ch.color, size: 4,
          })
        }
        if (Math.random() > 0.7) {
          g.particles.push({
            pos: { x: p.pos.x + (Math.random() - 0.5) * 300, y: p.pos.y + (Math.random() - 0.5) * 300 },
            vel: { x: (Math.random() - 0.5) * 20, y: -40 - Math.random() * 60 },
            life: 0.6, maxLife: 0.6,
            color: ch.color,
            size: 2 + Math.random() * 3,
          })
        }
        break
      case 'mage':
        // VOID RIFT: pull enemies toward center + continuous damage
        g.screenShake = Math.max(g.screenShake, 5)
        const cx = W / 2, cy = H / 2
        g.enemies.forEach(e => {
          const dx = cx - e.pos.x
          const dy = cy - e.pos.y
          const dist = Math.sqrt(dx * dx + dy * dy) || 1
          e.pos.x += (dx / dist) * 120 * dt
          e.pos.y += (dy / dist) * 120 * dt
          e.hp -= (10 + p.level) * dt
          e.flash = 60
        })
        if (Math.random() > 0.5) {
          const angle = Math.random() * Math.PI * 2
          const rad = 50 + Math.random() * 200
          g.particles.push({
            pos: { x: cx + Math.cos(angle) * rad, y: cy + Math.sin(angle) * rad },
            vel: { x: -Math.cos(angle) * 40, y: -Math.sin(angle) * 40 },
            life: 0.5 + Math.random() * 0.5, maxLife: 0.5 + Math.random() * 0.5,
            color: ch.color, size: 3 + Math.random() * 4,
          })
        }
        break
      case 'blade':
        // BLOOD MOON: waves of blades sweep the map
        g.screenShake = Math.max(g.screenShake, 6)
        if (Math.random() > 0.92) {
          const side = Math.floor(Math.random() * 4)
          let sx: number, sy: number, svx: number, svy: number
          if (side === 0) { sx = -10; sy = Math.random() * H; svx = 400 + Math.random() * 100; svy = 0 }
          else if (side === 1) { sx = W + 10; sy = Math.random() * H; svx = -400 - Math.random() * 100; svy = 0 }
          else if (side === 2) { sx = Math.random() * W; sy = -10; svx = 0; svy = 400 + Math.random() * 100 }
          else { sx = Math.random() * W; sy = H + 10; svx = 0; svy = -400 - Math.random() * 100 }
          g.projectiles.push({
            pos: { x: sx, y: sy },
            vel: { x: svx, y: svy },
            damage: Math.round(12 + p.level * 2), color: '#ef4444', size: 10,
          })
        }
        if (Math.random() > 0.6) {
          const angle = Math.random() * Math.PI * 2
          g.particles.push({
            pos: { x: p.pos.x + Math.cos(angle) * (20 + Math.random() * 100), y: p.pos.y + Math.sin(angle) * (20 + Math.random() * 100) },
            vel: { x: Math.cos(angle) * 60, y: Math.sin(angle) * 60 },
            life: 0.4 + Math.random() * 0.4, maxLife: 0.4 + Math.random() * 0.4,
            color: '#ef4444', size: 3 + Math.random() * 4,
          })
        }
        break
      case 'admin':
        // SYSTEM SHUTDOWN: dano contínuo em TODOS, sem escapatória
        g.screenShake = Math.max(g.screenShake, 10)
        g.enemies.forEach(e => {
          e.hp -= (20 + p.level * 4) * dt
          e.flash = 100
        })
        // Raios contínuos
        if (Math.random() > 0.85) {
          const rx = Math.random() * W
          for (let j = 0; j < 5; j++) {
            g.particles.push({
              pos: { x: rx + (Math.random() - 0.5) * 15, y: (j / 5) * H },
              vel: { x: (Math.random() - 0.5) * 40, y: 100 + Math.random() * 100 },
              life: 0.4 + Math.random() * 0.3, maxLife: 0.4 + Math.random() * 0.3,
              color: Math.random() > 0.5 ? '#ff00ff' : '#00ffff', size: 5 + Math.random() * 6,
            })
          }
        }
        // Power lines (attk.png) like particles
        if (attkLoaded && attkImg && Math.random() > 0.8) {
          for (let i = 0; i < 5; i++) {
            const a = Math.random() * Math.PI * 2
            g.particles.push({
              pos: { x: p.pos.x + Math.cos(a) * (20 + Math.random() * 60), y: p.pos.y + Math.sin(a) * (20 + Math.random() * 60) },
              vel: { x: Math.cos(a) * (80 + Math.random() * 100), y: Math.sin(a) * (80 + Math.random() * 100) },
              life: 0.5 + Math.random() * 0.3, maxLife: 0.5 + Math.random() * 0.3,
              color: Math.random() > 0.5 ? '#ff00ff' : '#00ffff', size: 6 + Math.random() * 5,
            })
          }
        }
        // Projéteis contínuos de todas as direções
        if (Math.random() > 0.92) {
          const side = Math.floor(Math.random() * 4)
          let sx: number, sy: number, svx: number, svy: number
          if (side === 0) { sx = -10; sy = Math.random() * H; svx = 450 + Math.random() * 150; svy = (Math.random() - 0.5) * 60 }
          else if (side === 1) { sx = W + 10; sy = Math.random() * H; svx = -450 - Math.random() * 150; svy = (Math.random() - 0.5) * 60 }
          else if (side === 2) { sx = Math.random() * W; sy = -10; svx = (Math.random() - 0.5) * 60; svy = 450 + Math.random() * 150 }
          else { sx = Math.random() * W; sy = H + 10; svx = (Math.random() - 0.5) * 60; svy = -450 - Math.random() * 150 }
          g.projectiles.push({
            pos: { x: sx, y: sy },
            vel: { x: svx, y: svy },
            damage: Math.round(15 + p.level * 3), color: Math.random() > 0.5 ? '#ff00ff' : '#00ffff', size: 7 + Math.random() * 4,
          })
        }
        break
    }
  }

  // Spawn enemies
  const waveCount = WAVE_BASE + g.wave * 3
  if (g.enemies.length < waveCount + 8) {
    g.spawnTimer -= dt
    if (g.spawnTimer <= 0) {
      spawnEnemy(g)
      g.spawnTimer = Math.max(0.08, 1.0 - g.wave * 0.025)
    }
  }

  // Wave progression
  const waveTime = 12 + g.wave * 1.5
  if (g.waveTimer > waveTime) {
    g.wave++
    g.waveTimer = 0
    p.rankPoints += 10 + g.wave * 2
    addDamageNum(g, { x: W / 2, y: 50 }, `🌀 WAVE ${g.wave}`, '#ff8800')
    g.screenShake = 6
    SFX.waveStart()
  }

  // Phase detection
  const rank = getRank(p.rankPoints)
  const newPhase = getPhase(rank.label, p.level)
  if (newPhase.id !== g.phaseId) {
    g.lastPhaseId = g.phaseId
    g.phaseId = newPhase.id
    g.killsInPhase = 0
    g.bossSpawned = false
    g.phaseChanged = true
    g.screenShake = 15
    addDamageNum(g, { x: W / 2, y: 80 }, `🌍 ${newPhase.name}`, newPhase.accent)
    SFX.superActivate()
    spawnParticles(g, { x: W / 2, y: H / 2 }, newPhase.accent, 60, 200)
  }

  // Boss check
  const phaseDef = PHASES.find(p => p.id === g.phaseId) || PHASES[0]
  const phaseIndex = PHASES.findIndex(p => p.id === g.phaseId)
  if (!g.bossSpawned && g.killsInPhase >= phaseDef.killsForBoss) {
    g.bossSpawned = true
    // Clear non-boss enemies so boss appears alone
    g.enemies = g.enemies.filter(e => e.isBoss)
    const bossHp = Math.round((100 + g.wave * 20) * phaseDef.bossHpMult)
    const pattern = Math.min(phaseIndex, 3)
    g.enemies.push({
      pos: { x: W / 2, y: -40 },
      hp: bossHp, maxHp: bossHp,
      speed: 35 + g.wave * 2,
      size: 40 + g.wave * 2,
      type: g.wave % 4,
      xpVal: Math.round(50 + g.wave * 10),
      flash: 300, isElite: true, isBoss: true,
      attackTimer: 0, attackCooldown: Math.max(600, 1500 - phaseIndex * 120),
      pattern,
    })
    g.screenShake = 20
    addDamageNum(g, { x: W / 2, y: 60 }, `💀 ${phaseDef.bossName}`, '#ff0000')
    SFX.superActivate()
  }

  // Auto-shoot with mouse
  if (mouseDown && p.shootTimer <= 0 && !p.superActive) shoot(g, mouse)

  // Projectiles
  for (let i = g.projectiles.length - 1; i >= 0; i--) {
    const proj = g.projectiles[i]
    proj.pos.x += proj.vel.x * dt
    proj.pos.y += proj.vel.y * dt
    if (Math.random() > 0.7) {
      g.particles.push({
        pos: { x: proj.pos.x, y: proj.pos.y },
        vel: { x: (Math.random() - 0.5) * 20, y: (Math.random() - 0.5) * 20 },
        life: 0.15, maxLife: 0.15,
        color: proj.color,
        size: 2,
      })
    }
    if (proj.pos.x < -30 || proj.pos.x > W + 30 || proj.pos.y < -30 || proj.pos.y > H + 30) {
      g.projectiles.splice(i, 1); continue
    }
    let hit = false
    if (!proj.fromEnemy) {
      for (let j = g.enemies.length - 1; j >= 0; j--) {
        const e = g.enemies[j]
        const dx = proj.pos.x - e.pos.x
        const dy = proj.pos.y - e.pos.y
        const r = e.size + PROJ_SIZE
        if (dx * dx + dy * dy < r * r) {
          e.hp -= proj.damage
          e.flash = 80
          hit = true
          addDamageNum(g, e.pos, `${Math.round(proj.damage)}`, '#ff6688')
          spawnParticles(g, e.pos, '#ff4466', 6, 80)
          SFX.hit()
          break
        }
      }
    } else {
      // Enemy projectile vs player
      const dx = proj.pos.x - p.pos.x
      const dy = proj.pos.y - p.pos.y
      const r = PLAYER_SIZE + PROJ_SIZE
      if (dx * dx + dy * dy < r * r && p.iframes <= 0) {
        p.hp -= proj.damage
        p.iframes = 300
        hit = true
        g.screenShake = 5
        addDamageNum(g, p.pos, `-${proj.damage}`, '#ff2244')
        spawnParticles(g, p.pos, '#ff2244', 8, 100)
        SFX.hit()
      }
    }
    if (hit) { g.projectiles.splice(i, 1) }
  }

  // Enemies
  for (let i = g.enemies.length - 1; i >= 0; i--) {
    const e = g.enemies[i]
    const dx = p.pos.x - e.pos.x
    const dy = p.pos.y - e.pos.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    e.pos.x += (dx / dist) * e.speed * dt
    e.pos.y += (dy / dist) * e.speed * dt
    if (e.flash > 0) e.flash -= dt * 1000

    if (dist < PLAYER_SIZE + e.size) {
      if (p.iframes <= 0) {
        const dmg = 5 + e.type * 3
        p.hp -= dmg
        p.iframes = 400
        g.screenShake = 3
        addDamageNum(g, p.pos, `-${dmg}`, '#ff2244')
        spawnParticles(g, p.pos, '#ff2244', 8, 100)
        e.pos.x -= (dx / dist) * 60
        e.pos.y -= (dy / dist) * 60
      }
    }

    // Boss attacks
    if (e.isBoss) {
      e.attackTimer -= dt * 1000
      if (e.attackTimer <= 0) {
        e.attackTimer = e.attackCooldown
        const bSpeed = 200 + g.wave * 5
        const bDmg = Math.round((8 + g.wave * 2) * (1 + phaseIndex * 0.3))
        const aimAngle = Math.atan2(p.pos.y - e.pos.y, p.pos.x - e.pos.x)

        switch (e.pattern) {
          case 0: // Single aimed shot
            g.projectiles.push(makeBossProj(e.pos, aimAngle, bSpeed, bDmg, phaseDef.accent))
            break
          case 1: // 3-way spread
            for (let s = -1; s <= 1; s++) {
              g.projectiles.push(makeBossProj(e.pos, aimAngle + s * 0.3, bSpeed, bDmg, phaseDef.accent))
            }
            break
          case 2: // 8-way circle burst
            for (let a = 0; a < 8; a++) {
              const ang = (Math.PI * 2 / 8) * a
              g.projectiles.push(makeBossProj(e.pos, ang, bSpeed * 0.7, Math.round(bDmg * 0.7), phaseDef.enemyColors[a % 4]))
            }
            break
          case 3: // Aimed + 5-way spread
            g.projectiles.push(makeBossProj(e.pos, aimAngle, bSpeed * 1.3, Math.round(bDmg * 1.3), '#ff0000'))
            for (let s = -2; s <= 2; s++) {
              g.projectiles.push(makeBossProj(e.pos, aimAngle + s * 0.2, bSpeed * 0.8, bDmg, phaseDef.enemyColors[Math.abs(s) % 4]))
            }
            break
        }
        SFX.hit()
        g.screenShake = Math.max(g.screenShake, 2)
      }
    }

    if (e.hp <= 0) {
      onEnemyKilled(g, e)
      g.enemies.splice(i, 1)
    }
  }

  // Particles
  for (let i = g.particles.length - 1; i >= 0; i--) {
    const pt = g.particles[i]
    pt.pos.x += pt.vel.x * dt
    pt.pos.y += pt.vel.y * dt
    pt.vel.x *= 0.93
    pt.vel.y *= 0.93
    pt.life -= dt
    if (pt.life <= 0) g.particles.splice(i, 1)
  }

  // Damage numbers
  for (let i = g.damageNums.length - 1; i >= 0; i--) {
    const d = g.damageNums[i]
    d.pos.y -= 35 * dt
    d.life -= dt
    if (d.life <= 0) g.damageNums.splice(i, 1)
  }

  // Game over
  if (p.hp <= 0) {
    p.hp = 0
    g.gameOver = true
    spawnParticles(g, p.pos, '#ff0000', 50, 200)
    SFX.gameOver()
  }
}

function spawnEnemy(g: GameState) {
  const side = Math.floor(Math.random() * 4)
  let x: number, y: number
  if (side === 0) { x = Math.random() * W; y = -25 }
  else if (side === 1) { x = W + 25; y = Math.random() * H }
  else if (side === 2) { x = Math.random() * W; y = H + 25 }
  else { x = -25; y = Math.random() * H }

  const types = [0, 1, 2, 3]
  const type = types[Math.floor(Math.random() * Math.min(types.length, 1 + Math.floor(g.wave / 3)))]
  const isElite = Math.random() < 0.12 + g.wave * 0.005
  const eliteMult = isElite ? 2.5 : 1
  const hpMult = 1 + g.wave * 0.18
  const hp = Math.round((18 + type * 8) * hpMult * eliteMult)

  g.enemies.push({
    pos: { x, y }, hp, maxHp: hp,
    speed: (50 + type * 6 + Math.random() * 15) * (isElite ? 0.7 : 1),
    size: Math.round((ENEMY_BASE_SIZE + type * 3) * (isElite ? 1.4 : 1)),
    type, xpVal: Math.round((5 + type * 3 + g.wave) * (isElite ? 3 : 1)),
    flash: isElite ? 200 : 0, isElite, isBoss: false,
    attackTimer: 0, attackCooldown: 0, pattern: 0,
  })
}

function shoot(g: GameState, mouse: Vec2) {
  const p = g.player
  const ch = g.char
  if (p.shootTimer > 0) return
  const rateBonus = getStat(p.upgrades, 'rate')
  p.shootTimer = Math.max(60, ch.fireRate + rateBonus * 20)
  const dx = mouse.x - p.pos.x
  const dy = mouse.y - p.pos.y
  const dist = Math.sqrt(dx * dx + dy * dy) || 1
  const nx = dx / dist
  const ny = dy / dist
  const dmgBonus = getStat(p.upgrades, 'dmg')
  const dmg = ch.baseDamage + dmgBonus * 3 + Math.floor(p.level / 2)
  const rank = getRank(p.rankPoints)
  const finalDmg = Math.round(dmg * rank.mult)
  p.dir = dx > 0 ? 1 : -1
  spawnParticles(g, p.pos, ch.color, 3, 60)

  if (ch.id === 'hacker') {
    const speed = 500
    g.projectiles.push({
      pos: { x: p.pos.x, y: p.pos.y },
      vel: { x: nx * speed, y: ny * speed },
      damage: finalDmg, color: '#00ff88', size: 4,
    })
    SFX.shoot()
  } else if (ch.id === 'mage') {
    const speed = 220
    const orbCount = 1 + Math.floor(p.level / 4)
    for (let i = 0; i < orbCount; i++) {
      const spread = (i - (orbCount - 1) / 2) * 0.15
      const angle = Math.atan2(ny, nx) + spread
      g.projectiles.push({
        pos: { x: p.pos.x + Math.cos(angle) * 6, y: p.pos.y + Math.sin(angle) * 6 },
        vel: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        damage: finalDmg, color: '#a78bfa', size: 8,
      })
    }
    spawnParticles(g, p.pos, '#a78bfa', 6, 80)
    SFX.orbShoot()
  } else if (ch.id === 'blade') {
    const arc = 1.2
    const count = 5
    const baseAngle = Math.atan2(ny, nx)
    for (let i = 0; i < count; i++) {
      const a = baseAngle - arc / 2 + (i / (count - 1)) * arc
      const spd = 350 - i * 30
      const sz = 6 - i * 0.5
      g.projectiles.push({
        pos: { x: p.pos.x + Math.cos(a) * 8, y: p.pos.y + Math.sin(a) * 8 },
        vel: { x: Math.cos(a) * spd, y: Math.sin(a) * spd },
        damage: Math.round(finalDmg * (1 - i * 0.12)), color: '#f87171', size: sz,
      })
    }
    g.screenShake = 3
    spawnParticles(g, p.pos, '#f87171', 10, 120)
    SFX.bladeSlash()
  } else if (ch.id === 'admin') {
    const speed = 600
    const count = 3
    const baseAngle = Math.atan2(ny, nx)
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.12
      const a = baseAngle + spread
      g.projectiles.push({
        pos: { x: p.pos.x + Math.cos(a) * 8, y: p.pos.y + Math.sin(a) * 8 },
        vel: { x: Math.cos(a) * speed, y: Math.sin(a) * speed },
        damage: Math.round(finalDmg * 1.5), color: '#ff00ff', size: 8,
      })
    }
    g.screenShake = 4
    spawnParticles(g, p.pos, '#ff00ff', 8, 150)
    // Power line visual (attk.png)
    if (attkLoaded && attkImg) {
      for (let i = 0; i < 3; i++) {
        g.particles.push({
          pos: { x: p.pos.x + (Math.random() - 0.5) * 20, y: p.pos.y + (Math.random() - 0.5) * 20 },
          vel: { x: nx * 100 + (Math.random() - 0.5) * 50, y: ny * 100 + (Math.random() - 0.5) * 50 },
          life: 0.3 + Math.random() * 0.2, maxLife: 0.3 + Math.random() * 0.2,
          color: '#ff00ff', size: 6 + Math.random() * 4,
        })
      }
    }
    SFX.shoot()
  }
}

function onEnemyKilled(g: GameState, e: Enemy) {
  const p = g.player
  const rank = getRank(p.rankPoints)
  const xpGain = Math.round(e.xpVal * rank.mult)
  const creditGain = Math.round((e.isBoss ? 50 : e.isElite ? 5 : 2) * rank.mult)
  p.xp += xpGain
  p.kills++
  p.score += xpGain * 2
  p.credits += creditGain
  p.rankPoints += e.isBoss ? 20 : e.isElite ? 3 : 1

  // Track kills per phase (only non-boss kills)
  if (!e.isBoss) g.killsInPhase++

  // Combo
  p.combo++
  p.comboTimer = 1500

  // Super charge
  const superRateBonus = getStat(p.upgrades, 'super')
  p.superCharge = Math.min(SUPER_MAX, p.superCharge + (e.isBoss ? 50 : e.isElite ? 8 : 3) * (1 + superRateBonus * 0.1))

  if (e.isBoss) {
    g.screenShake = 20
    spawnParticles(g, e.pos, '#ffdd00', 60, 250)
    addDamageNum(g, e.pos, `💥 BOSS KILLED!`, '#ffdd00')
    SFX.superActivate()
  } else {
    spawnParticles(g, e.pos, e.isElite ? '#ffaa00' : '#ff4466', e.isElite ? 25 : 10, e.isElite ? 150 : 80)
    SFX.enemyKill()
  }
  addDamageNum(g, e.pos, `+${xpGain}XP`, '#ffdd44')

  if (p.xp >= XP_PER_LEVEL * p.level) {
    p.xp -= XP_PER_LEVEL * p.level
    p.level++
    const hpBonus = getStat(p.upgrades, 'hp')
    p.maxHp = g.char.hp + hpBonus * 10 + p.level * 5
    p.hp = Math.min(p.hp + 30, p.maxHp)
    g.screenShake = 8
    addDamageNum(g, { x: W / 2, y: 70 }, `⬆ LEVEL ${p.level}!`, '#00ff88')
    spawnParticles(g, p.pos, '#00ff88', 30, 150)
    SFX.levelUp()
  }
}

// ==================== SKILLS ====================
export function useSkill(g: GameState, slot: number) {
  if (g.gameOver || g.paused) return
  const p = g.player
  if (!p.skillsUnlocked[slot]) return
  if (g.skillCooldowns[slot] > 0) return
  const skill = g.char.skills[slot]
  if (!skill) return
  g.skillCooldowns[slot] = skill.cooldown

  const rank = getRank(p.rankPoints)
  const dmgBonus = getStat(p.upgrades, 'dmg')
  const baseDmg = skill.damage + dmgBonus * 2 + p.level
  const finalDmg = Math.round(baseDmg * rank.mult)
  SFX.skillUse()

  switch (skill.id) {
    case 'shield':
    case 'ward':
      p.iframes = 1500
      spawnParticles(g, p.pos, '#00ffff', 25, 120)
      addDamageNum(g, p.pos, '🔥 FIREWALL', '#00ffff')
      break
    case 'burst':
      g.screenShake = 6
      spawnParticles(g, p.pos, '#ff00ff', 35, 160)
      g.enemies.forEach(e => {
        const dx = e.pos.x - p.pos.x
        const dy = e.pos.y - p.pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 130) {
          e.hp -= finalDmg
          e.flash = 120
          addDamageNum(g, e.pos, `${finalDmg}`, '#ff44ff')
          spawnParticles(g, e.pos, '#ff44ff', 6, 80)
          e.pos.x += (dx / dist) * 180
          e.pos.y += (dy / dist) * 180
        }
      })
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 20 }, '💥 VIRUS BURST', '#ff00ff')
      break
    case 'beam':
      g.screenShake = 10
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2
        const dist = Math.random() * 450
        g.particles.push({
          pos: { x: p.pos.x + Math.cos(angle) * dist, y: p.pos.y + Math.sin(angle) * dist },
          vel: { x: 0, y: 0 }, life: 0.3 + Math.random() * 0.3, maxLife: 0.3 + Math.random() * 0.3,
          color: i % 2 === 0 ? '#ffff00' : '#00ffff', size: 3 + Math.random() * 4,
        })
      }
      g.enemies.forEach(e => {
        const dx = e.pos.x - p.pos.x
        const dy = e.pos.y - p.pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 500 && Math.abs(dy) < 90) {
          e.hp -= finalDmg
          e.flash = 150
          addDamageNum(g, e.pos, `${finalDmg}`, '#ffff00')
          spawnParticles(g, e.pos, '#ffff00', 8, 100)
        }
      })
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 40 }, '⚡ DATA BEAM', '#ffff00')
      break
    case 'dash':
      p.dashVx = p.dir * 500
      p.dashVy = 0
      p.dashTimer = 200
      p.iframes = 200
      spawnParticles(g, p.pos, '#f87171', 15, 100)
      g.enemies.forEach(e => {
        const dx = e.pos.x - p.pos.x
        const dy = e.pos.y - p.pos.y
        if (Math.abs(dx) < 60 && Math.abs(dy) < 40) {
          e.hp -= finalDmg
          e.flash = 80
          addDamageNum(g, e.pos, `${finalDmg}`, '#ef4444')
        }
      })
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 20 }, '💨 SHADOW STEP', '#f87171')
      break
    case 'fury':
      g.screenShake = 5
      spawnParticles(g, p.pos, '#ef4444', 25, 130)
      g.enemies.forEach(e => {
        const dx = e.pos.x - p.pos.x
        const dy = e.pos.y - p.pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 100) {
          e.hp -= finalDmg
          e.flash = 100
          addDamageNum(g, e.pos, `${finalDmg}`, '#dc2626')
          spawnParticles(g, e.pos, '#ef4444', 5, 70)
        }
      })
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 20 }, '🌀 BLADE FURY', '#ef4444')
      break
    case 'execute':
      let closestIdx = -1
      let cDist = Infinity
      for (let i = 0; i < g.enemies.length; i++) {
        const e = g.enemies[i]
        const d = Math.sqrt((e.pos.x - p.pos.x) ** 2 + (e.pos.y - p.pos.y) ** 2)
        if (d < cDist) { cDist = d; closestIdx = i }
      }
      if (closestIdx >= 0 && cDist < 150) {
        const target = g.enemies[closestIdx]
        target.hp -= finalDmg * 1.5
        target.flash = 200
        g.screenShake = 8
        spawnParticles(g, target.pos, '#dc2626', 20, 150)
        addDamageNum(g, target.pos, `${Math.round(finalDmg * 1.5)}`, '#ff0000')
      }
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 20 }, '🗡️ EXECUTION', '#dc2626')
      break
    case 'nova':
      g.screenShake = 7
      spawnParticles(g, p.pos, '#8b5cf6', 40, 150)
      g.enemies.forEach(e => {
        const dx = e.pos.x - p.pos.x
        const dy = e.pos.y - p.pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 150) {
          e.hp -= finalDmg
          e.flash = 120
          addDamageNum(g, e.pos, `${finalDmg}`, '#a78bfa')
          spawnParticles(g, e.pos, '#8b5cf6', 6, 80)
          e.pos.x += (dx / dist) * 150
          e.pos.y += (dy / dist) * 150
        }
      })
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 20 }, '🌀 NOVA PULSE', '#8b5cf6')
      break
    case 'storm':
      const targets = g.enemies.filter(e => {
        const d = Math.sqrt((e.pos.x - p.pos.x) ** 2 + (e.pos.y - p.pos.y) ** 2)
        return d < 300
      })
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i]
        t.hp -= finalDmg
        t.flash = 100
        spawnParticles(g, t.pos, '#6366f1', 8, 100)
        addDamageNum(g, t.pos, `${finalDmg}`, '#818cf8')
        // Chain to next
        if (i < targets.length - 1) {
          const next = targets[i + 1]
          const px = (t.pos.x + next.pos.x) / 2
          const py = (t.pos.y + next.pos.y) / 2
          spawnParticles(g, { x: px, y: py }, '#6366f1', 10, 120)
        }
      }
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 20 }, '🌩️ ARC STORM', '#6366f1')
      break
    // === Admin skills ===
    case 'omni':
      p.iframes = 3000
      p.hp = Math.min(p.hp + 30, p.maxHp)
      spawnParticles(g, p.pos, '#00ffff', 40, 180)
      if (attkLoaded && attkImg) {
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * Math.PI * 2
          g.particles.push({
            pos: { x: p.pos.x, y: p.pos.y },
            vel: { x: Math.cos(a) * (100 + Math.random() * 100), y: Math.sin(a) * (100 + Math.random() * 100) },
            life: 0.5 + Math.random() * 0.3, maxLife: 0.5 + Math.random() * 0.3,
            color: '#00ffff', size: 5 + Math.random() * 5,
          })
        }
      }
      addDamageNum(g, p.pos, '🌀 OMNISHIELD', '#00ffff')
      break
    case 'annihilate':
      g.screenShake = 15
      spawnParticles(g, p.pos, '#ff00ff', 60, 250)
      g.enemies.forEach(e => {
        const dmg = Math.round(finalDmg * 2.5)
        e.hp -= dmg
        e.flash = 250
        addDamageNum(g, e.pos, `💀 ${dmg}`, '#ff00ff')
        spawnParticles(g, e.pos, '#ff00ff', 15, 150)
        // Power line at enemy
        if (attkLoaded && attkImg) {
          for (let k = 0; k < 3; k++) {
            g.particles.push({
              pos: { x: e.pos.x + (Math.random() - 0.5) * 30, y: e.pos.y + (Math.random() - 0.5) * 30 },
              vel: { x: (Math.random() - 0.5) * 150, y: (Math.random() - 0.5) * 150 },
              life: 0.4 + Math.random() * 0.3, maxLife: 0.4 + Math.random() * 0.3,
              color: '#ff00ff', size: 6 + Math.random() * 5,
            })
          }
        }
      })
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 30 }, '☠️ ANNIHILATE', '#ff00ff')
      break
    case 'judgment':
      g.screenShake = 12
      g.enemies.forEach(e => {
        const dx = e.pos.x - p.pos.x
        const dy = e.pos.y - p.pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 600 && Math.abs(dy) < 120) {
          const dmg = Math.round(finalDmg * 1.8)
          e.hp -= dmg
          e.flash = 200
          addDamageNum(g, e.pos, `${dmg}`, '#ffff00')
          spawnParticles(g, e.pos, '#ffff00', 15, 160)
        }
      })
      // Lightning visual
      if (attkLoaded && attkImg) {
        for (let i = 0; i < 8; i++) {
          g.particles.push({
            pos: { x: p.pos.x + (Math.random() - 0.5) * 100, y: p.pos.y - 100 + Math.random() * 200 },
            vel: { x: (Math.random() - 0.5) * 80, y: (Math.random() - 0.5) * 80 },
            life: 0.5 + Math.random() * 0.3, maxLife: 0.5 + Math.random() * 0.3,
            color: '#ffff00', size: 5 + Math.random() * 5,
          })
        }
      }
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 40 }, '⚡ JUDGMENT BEAM', '#ffff00')
      break
    case 'chaos':
      g.screenShake = 8
      spawnParticles(g, p.pos, '#ff8800', 40, 220)
      g.enemies.forEach(e => {
        const dx = e.pos.x - p.pos.x
        const dy = e.pos.y - p.pos.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 200) {
          e.hp -= finalDmg
          e.flash = 180
          addDamageNum(g, e.pos, `${finalDmg}`, '#ff8800')
          spawnParticles(g, e.pos, '#ff8800', 10, 120)
          e.pos.x += (dx / dist) * 250
          e.pos.y += (dy / dist) * 250
        }
      })
      if (attkLoaded && attkImg) {
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * Math.PI * 2
          g.particles.push({
            pos: { x: p.pos.x + Math.cos(a) * (20 + Math.random() * 30), y: p.pos.y + Math.sin(a) * (20 + Math.random() * 30) },
            vel: { x: Math.cos(a) * (150 + Math.random() * 100), y: Math.sin(a) * (150 + Math.random() * 100) },
            life: 0.5 + Math.random() * 0.3, maxLife: 0.5 + Math.random() * 0.3,
            color: '#ff8800', size: 6 + Math.random() * 5,
          })
        }
      }
      addDamageNum(g, { x: p.pos.x, y: p.pos.y - 20 }, '🔮 CHAOS ORB', '#ff8800')
      break
  }
}

// ==================== SUPER ====================
export function useSuper(g: GameState) {
  if (g.gameOver || g.paused) return
  const p = g.player
  if (p.superCharge < SUPER_MAX || p.superActive) return
  p.superCharge = 0
  p.superActive = true
  p.superTimer = 2000
  g.screenShake = 15
  const ch = g.char
  const rank = getRank(p.rankPoints)
  const baseDmg = Math.round((40 + p.level * 5) * rank.mult)

  // Big initial burst
  spawnParticles(g, p.pos, ch.color, 60, 300)

  switch (ch.id) {
    case 'hacker':
      // CODE RAIN: initial burst + code particles everywhere
      for (let i = 0; i < 30; i++) {
        const rx = Math.random() * W
        const ry = -20 - Math.random() * 100
        g.projectiles.push({
          pos: { x: rx, y: ry },
          vel: { x: (Math.random() - 0.5) * 40, y: 250 + Math.random() * 150 },
          damage: Math.round(baseDmg * 0.3), color: '#00ff88', size: 3,
        })
      }
      g.enemies.forEach(e => {
        e.hp -= Math.round(baseDmg * 0.5)
        e.flash = 300
        addDamageNum(g, e.pos, `${Math.round(baseDmg * 0.5)}`, '#00ff88')
        spawnParticles(g, e.pos, '#00ff88', 10, 100)
      })
      break
    case 'mage':
      // VOID RIFT: suck enemies toward center + explosion
      g.enemies.forEach(e => {
        e.hp -= Math.round(baseDmg * 0.3)
        e.flash = 300
        addDamageNum(g, e.pos, `${Math.round(baseDmg * 0.3)}`, '#a78bfa')
        spawnParticles(g, e.pos, '#7c3aed', 8, 80)
        const dx = W / 2 - e.pos.x
        const dy = H / 2 - e.pos.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        e.pos.x += (dx / dist) * 200
        e.pos.y += (dy / dist) * 200
      })
      for (let i = 0; i < 50; i++) {
        const angle = Math.random() * Math.PI * 2
        const rad = Math.random() * 300
        g.particles.push({
          pos: { x: W / 2 + Math.cos(angle) * rad, y: H / 2 + Math.sin(angle) * rad },
          vel: { x: -Math.cos(angle) * (50 + Math.random() * 100), y: -Math.sin(angle) * (50 + Math.random() * 100) },
          life: 0.8 + Math.random() * 0.5, maxLife: 0.8 + Math.random() * 0.5,
          color: ch.color, size: 4 + Math.random() * 5,
        })
      }
      break
    case 'blade':
      // BLOOD MOON: massive blade wave projectiles across the map
      for (let wave = 0; wave < 6; wave++) {
        const angle = (Math.PI * 2 / 6) * wave
        g.projectiles.push({
          pos: { x: p.pos.x, y: p.pos.y },
          vel: { x: Math.cos(angle) * 350, y: Math.sin(angle) * 350 },
          damage: Math.round(baseDmg * 0.4), color: '#ef4444', size: 10,
        })
      }
      g.enemies.forEach(e => {
        e.hp -= Math.round(baseDmg * 0.6)
        e.flash = 300
        addDamageNum(g, e.pos, `${Math.round(baseDmg * 0.6)}`, '#ef4444')
        spawnParticles(g, e.pos, '#ef4444', 12, 120)
      })
      break
    case 'admin':
      // SYSTEM SHUTDOWN: aniquilação total sem escapatória
      g.screenShake = 30
      // 1. Dano instantâneo em TODOS os inimigos (sem range check)
      g.enemies.forEach(e => {
        e.hp -= Math.round(baseDmg * 3)
        e.flash = 600
        addDamageNum(g, e.pos, `💀 ${Math.round(baseDmg * 3)}`, '#ff00ff')
        spawnParticles(g, e.pos, '#ff00ff', 25, 250)
      })
      // 2. Raios gigantescos descendo do céu em toda a tela
      for (let i = 0; i < 12; i++) {
        const rx = Math.random() * W
        for (let j = 0; j < 8; j++) {
          g.particles.push({
            pos: { x: rx + (Math.random() - 0.5) * 20, y: (j / 8) * H },
            vel: { x: (Math.random() - 0.5) * 30, y: 50 + Math.random() * 80 },
            life: 0.6 + Math.random() * 0.4, maxLife: 0.6 + Math.random() * 0.4,
            color: Math.random() > 0.5 ? '#ff00ff' : '#00ffff', size: 6 + Math.random() * 8,
          })
        }
      }
      // 3. Chuva de projéteis de todos os lados (sem escapatória)
      for (let side = 0; side < 4; side++) {
        for (let i = 0; i < 25; i++) {
          let sx: number, sy: number, svx: number, svy: number
          if (side === 0) { sx = -20; sy = Math.random() * H; svx = 500 + Math.random() * 300; svy = (Math.random() - 0.5) * 100 }
          else if (side === 1) { sx = W + 20; sy = Math.random() * H; svx = -500 - Math.random() * 300; svy = (Math.random() - 0.5) * 100 }
          else if (side === 2) { sx = Math.random() * W; sy = -20; svx = (Math.random() - 0.5) * 100; svy = 500 + Math.random() * 300 }
          else { sx = Math.random() * W; sy = H + 20; svx = (Math.random() - 0.5) * 100; svy = -500 - Math.random() * 300 }
          g.projectiles.push({
            pos: { x: sx, y: sy },
            vel: { x: svx, y: svy },
            damage: Math.round(baseDmg * 0.4), color: Math.random() > 0.5 ? '#ff00ff' : '#00ffff', size: 6 + Math.random() * 4,
          })
        }
      }
      // 4. Partículas de atk (power lines) se disponíveis
      if (attkLoaded && attkImg) {
        for (let i = 0; i < 30; i++) {
          g.particles.push({
            pos: { x: Math.random() * W, y: Math.random() * H },
            vel: { x: (Math.random() - 0.5) * 200, y: (Math.random() - 0.5) * 200 },
            life: 1 + Math.random() * 0.5, maxLife: 1 + Math.random() * 0.5,
            color: i % 2 === 0 ? '#ff00ff' : '#00ffff', size: 8 + Math.random() * 8,
          })
        }
      }
      spawnParticles(g, p.pos, '#ff00ff', 100, 500)
      break
  }

  addDamageNum(g, { x: W / 2, y: 50 }, `🔥 ${ch.superName} 🔥`, ch.color)
  SFX.superActivate()
}

// ==================== HELPERS ====================
function spawnParticles(g: GameState, pos: Vec2, color: string, count: number, speed: number) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const vel = speed * (0.3 + Math.random() * 0.7)
    g.particles.push({
      pos: { x: pos.x, y: pos.y },
      vel: { x: Math.cos(angle) * vel, y: Math.sin(angle) * vel },
      life: 0.3 + Math.random() * 0.4,
      maxLife: 0.3 + Math.random() * 0.4,
      color, size: 2 + Math.random() * 3,
    })
  }
}

function addDamageNum(g: GameState, pos: Vec2, text: string, color: string) {
  g.damageNums.push({
    pos: { x: pos.x + (Math.random() - 0.5) * 12, y: pos.y - 8 },
    text, life: 0.9, color,
  })
}

function makeBossProj(from: Vec2, angle: number, speed: number, damage: number, color: string): Projectile {
  return {
    pos: { x: from.x, y: from.y },
    vel: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
    damage, color, size: 6, fromEnemy: true,
  }
}

export function getCurrentPhase(g: GameState) {
  return getPhaseById(g.phaseId)
}

// ==================== RENDER ====================
export function render(state: GameState, ctx: CanvasRenderingContext2D) {
  const g = state
  const p = g.player
  const shake = g.screenShake
  const phase = getCurrentPhase(g)

  ctx.save()
  if (shake > 1) {
    ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2)
  }

  // Background (uses bg-fase1.jpg for phase 1, procedural for others)
  drawBackground(ctx, g.phaseId, phase, W, H)

  // Grid
  ctx.strokeStyle = phase.grid
  ctx.lineWidth = 1
  const gs = phase.gridSize
  for (let x = 0; x <= W; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
  for (let y = 0; y <= H; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

  // Phase ambient particles
  if (Math.random() > 0.97) {
    g.particles.push({
      pos: { x: Math.random() * W, y: Math.random() * H },
      vel: { x: (Math.random() - 0.5) * 10, y: -10 - Math.random() * 20 },
      life: 0.8 + Math.random() * 0.6,
      maxLife: 0.8 + Math.random() * 0.6,
      color: phase.accent + '20',
      size: 1 + Math.random() * 2,
    })
  }

  // Particles
  g.particles.forEach(pt => {
    const alpha = Math.max(0, pt.life / pt.maxLife)
    ctx.globalAlpha = alpha * 0.8
    ctx.fillStyle = pt.color
    ctx.fillRect(Math.round(pt.pos.x - pt.size / 2), Math.round(pt.pos.y - pt.size / 2), pt.size, pt.size)
  })
  ctx.globalAlpha = 1

  // Enemies
  g.enemies.forEach(e => {
    drawEnemy(ctx, e.pos.x, e.pos.y, e.type, e.flash, e.size, e.isBoss, phase.enemyShape, phase.enemyColors, phase.enemyGlow)
  })

  // Boss HP bar
  const boss = g.enemies.find(e => e.isBoss)
  if (boss) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    ctx.fillRect(W / 2 - 100, 30, 200, 8)
    ctx.fillStyle = '#ff2244'
    ctx.fillRect(W / 2 - 100, 30, 200 * (boss.hp / boss.maxHp), 8)
    ctx.strokeStyle = 'rgba(255,34,68,0.4)'
    ctx.lineWidth = 1
    ctx.strokeRect(W / 2 - 100, 30, 200, 8)
    ctx.fillStyle = '#ff2244'
    ctx.font = 'bold 8px "Press Start 2P", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${phase.bossName}`, W / 2, 26)
  }

  // Projectiles
  g.projectiles.forEach(proj => {
    if (proj.color === '#ff00ff' && attkLoaded && attkImg) {
      const sz = proj.size * 3
      ctx.drawImage(attkImg, Math.round(proj.pos.x - sz / 2), Math.round(proj.pos.y - sz / 2), sz, sz)
    } else {
      ctx.fillStyle = proj.color
      ctx.fillRect(Math.round(proj.pos.x - proj.size / 2), Math.round(proj.pos.y - proj.size / 2), proj.size, proj.size)
      ctx.fillStyle = proj.color + '40'
      ctx.fillRect(Math.round(proj.pos.x - proj.size), Math.round(proj.pos.y - proj.size), proj.size * 2, proj.size * 2)
    }
  })

  // Player
  if (!g.gameOver) {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.beginPath()
    ctx.ellipse(p.pos.x, p.pos.y + PLAYER_SIZE - 4, PLAYER_SIZE * 0.7, 4, 0, 0, Math.PI * 2)
    ctx.fill()

    // Shield aura
    if (p.iframes > 0) {
      ctx.strokeStyle = 'rgba(0,255,255,0.35)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(p.pos.x, p.pos.y, PLAYER_SIZE + 10, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Super aura
    if (p.superActive) {
      ctx.strokeStyle = g.char.color + '70'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(p.pos.x, p.pos.y, PLAYER_SIZE + 14 + Math.sin(Date.now() / 100) * 4, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = g.char.color + '15'
      ctx.beginPath()
      ctx.arc(p.pos.x, p.pos.y, PLAYER_SIZE + 18, 0, Math.PI * 2)
      ctx.fill()
    }

    const flash = p.iframes > 0 && Math.floor(Date.now() / 80) % 2 === 0
    const drawFn = DRAW_FN[g.char.id] || drawHacker
    drawFn(ctx, p.pos.x, p.pos.y, p.dir, flash, p.shootTimer > 0, p.superActive)
  }

  // Damage numbers
  g.damageNums.forEach(d => {
    const alpha = Math.max(0, d.life / 0.9)
    ctx.globalAlpha = alpha
    ctx.font = 'bold 14px "Press Start 2P", monospace'
    ctx.textAlign = 'center'
    ctx.fillStyle = d.color
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'
    ctx.lineWidth = 3
    ctx.strokeText(d.text, d.pos.x, d.pos.y)
    ctx.fillText(d.text, d.pos.x, d.pos.y)
  })
  ctx.globalAlpha = 1

  // CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.05)'
  for (let y = 0; y < H; y += 3) { ctx.fillRect(0, y, W, 1) }

  // Vignette
  const grad = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 400)
  grad.addColorStop(0, 'rgba(0,0,0,0)')
  grad.addColorStop(1, 'rgba(0,0,0,0.35)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  ctx.restore()
}
