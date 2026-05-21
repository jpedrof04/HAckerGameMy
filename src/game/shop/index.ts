export interface ShopItem {
  id: string; name: string; desc: string; icon: string
  maxLevel: number; baseCost: number; costMult: number
  stat: string; perLevel: number
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'dmg',     name: 'Power Core',     desc: 'Aumenta dano dos ataques',       icon: '⚡', maxLevel: 10, baseCost: 30,  costMult: 1.6, stat: 'damage',    perLevel: 3 },
  { id: 'spd',     name: 'Speed Drive',    desc: 'Aumenta velocidade de movimento', icon: '💨', maxLevel: 10, baseCost: 25,  costMult: 1.5, stat: 'speed',     perLevel: 8 },
  { id: 'rate',    name: 'Overclock',      desc: 'Aumenta velocidade de tiro',      icon: '🔫', maxLevel: 10, baseCost: 35,  costMult: 1.6, stat: 'fireRate',  perLevel: -20 },
  { id: 'hp',      name: 'HP Boost',       desc: 'Aumenta HP máximo',               icon: '❤️', maxLevel: 15, baseCost: 20,  costMult: 1.4, stat: 'maxHp',     perLevel: 10 },
  { id: 'super',   name: 'Super Charger',  desc: 'Super carrega mais rápido',       icon: '💫', maxLevel: 5,  baseCost: 50,  costMult: 2.0, stat: 'superRate', perLevel: 15 },
]
