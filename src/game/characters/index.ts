export interface Vec2 { x: number; y: number }

export interface SkillDef {
  id: string; name: string; desc: string; icon: string
  key: string; cooldown: number; cost: number; damage: number; color: string
}

export interface CharacterDef {
  id: string; name: string; color: string; colorDark: string; glowColor: string
  desc: string; speed: number; hp: number; baseDamage: number; fireRate: number
  skills: SkillDef[]; superName: string; superDesc: string
}

export const SECRET_COMMAND = 'OVERRIDE'

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'hacker', name: 'Neon Hacker',
    color: '#00ff88', colorDark: '#00aa55', glowColor: 'rgba(0,255,136,0.4)',
    desc: 'Hacker balancedo. Disparos rápidos e precisos.',
    speed: 160, hp: 100, baseDamage: 8, fireRate: 180,
    skills: [
      { id: 'shield', name: 'Firewall', desc: 'Escudo invulnerável por 1.5s', icon: '🛡️', key: 'Q', cooldown: 5000, cost: 80, damage: 0, color: '#00ffff' },
      { id: 'burst', name: 'Virus Burst', desc: 'Explosão AoE ao redor do hacker', icon: '💥', key: 'SPACE', cooldown: 4000, cost: 100, damage: 18, color: '#ff00ff' },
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
      { id: 'nova', name: 'Nova Pulse', desc: 'Anel de energia que expande', icon: '🌀', key: 'SPACE', cooldown: 4500, cost: 100, damage: 22, color: '#8b5cf6' },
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
      { id: 'fury', name: 'Blade Fury', desc: 'Giro de lâminas ao redor', icon: '🌀', key: 'SPACE', cooldown: 5000, cost: 110, damage: 25, color: '#ef4444' },
      { id: 'execute', name: 'Execution', desc: 'Golpe crítico em alvo único', icon: '🗡️', key: 'E', cooldown: 3000, cost: 130, damage: 35, color: '#dc2626' },
    ],
    superName: 'BLOOD MOON', superDesc: 'Ondas vermelhas varrem o mapa causando caos!',
  },
  {
    id: 'admin', name: 'OVERRIDE',
    color: '#ff00ff', colorDark: '#880088', glowColor: 'rgba(255,0,255,0.5)',
    desc: 'Entidade máxima. Poder absoluto sobre o grid.',
    speed: 300, hp: 300, baseDamage: 30, fireRate: 60,
    skills: [
      { id: 'omni', name: 'Omni Shield', desc: 'Escudo total + regen por 3s', icon: '🌀', key: 'Q', cooldown: 2500, cost: 0, damage: 0, color: '#00ffff' },
      { id: 'annihilate', name: 'Annihilate', desc: 'Explosão que aniquila tudo na tela', icon: '☠️', key: 'SPACE', cooldown: 2000, cost: 0, damage: 55, color: '#ff00ff' },
      { id: 'judgment', name: 'Judgment Beam', desc: 'Raio divino que cruza o mapa', icon: '⚡', key: 'E', cooldown: 1500, cost: 0, damage: 45, color: '#ffff00' },
      { id: 'chaos', name: 'Chaos Orb', desc: 'Orbe que ricocheteia entre inimigos', icon: '🔮', key: 'R', cooldown: 2000, cost: 0, damage: 35, color: '#ff8800' },
    ],
    superName: 'SYSTEM SHUTDOWN', superDesc: 'O fim absoluto. Tudo é deletado.',
  },
]
