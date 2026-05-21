# HACKER RPG — Documentação do Projeto

## Visão Geral

Hacker RPG é um jogo top-down shooter em 2D com temática cyberpunk/neon, desenvolvido em **React + TypeScript + Vite**. O jogo utiliza renderização via Canvas API para gameplay em tempo real, com sistema de ondas, chefões, skills, upgrades e fases visuais progressivas.

### Tecnologias

- **React 19** — Interface de menu e HUD
- **TypeScript 6** — Tipagem estática
- **Vite 8** — Build tool e dev server
- **Canvas 2D API** — Renderização do jogo
- **Web Audio API** — Sons procedurais
- **Babel + React Compiler** — Otimização de re-renders

---

## Estrutura do Projeto

```
HAckerGameMy/
├── public/
│   ├── bg-fase1.jpg          # Imagem de fundo da fase 1 (RUÍNAS DA MATRIZ)
│   ├── bg-fase2.jpg          # Imagem de fundo da fase 2 (RETRO VIBES)
│   ├── musicaBackground.mp3  # Música de fundo
│   ├── attk.png              # Efeito power line (projéteis do OVERRIDE)
│   ├── override.png          # Sprite do personagem OVERRIDE
│   ├── mtbacana.png          # Sprite do OVERRIDE ao atirar
│   ├── special.png           # Sprite do OVERRIDE no super
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── main.tsx              # Entry point React
│   ├── App.tsx               # Componente raiz
│   ├── Game.tsx              # Componente principal (menu + HUD + game loop + pausa)
│   ├── Game.css              # Estilos do jogo (menu, HUD, loja, responsivo, admin)
│   ├── index.css             # Estilos globais
│   └── game/
│       ├── engine.ts         # Motor principal: game loop, update, render, skills, supers
│       ├── defs.ts           # Re-exports de todos os módulos organizados
│       ├── characters/
│       │   └── index.ts      # Definições de personagens, habilidades, comando secreto
│       ├── shop/
│       │   └── index.ts      # Itens da loja (upgrades)
│       ├── maps/
│       │   └── index.ts      # Fases, ranks, BG_MAP (backgrounds por fase)
│       ├── skills/
│       │   └── index.ts      # Placeholder para sistema de skills
│       ├── sounds/
│       │   └── index.ts      # Sistema de áudio (sons procedurais + música)
│       └── animations/
│           └── index.ts      # Placeholder para sistema de animações
├── DOCUMENTATION.md          # Este arquivo
├── package.json
├── vite.config.ts
└── tsconfig*.json
```

---

## Módulos

### `characters/` — Personagens

Define 4 personagens jogáveis:

| Personagem   | ID     | HP | Dano Base | Velocidade | Skills | Estilo |
|-------------|--------|-----|-----------|-----------|--------|--------|
| Neon Hacker | hacker | 100 | 8         | 160       | 3      | Tiro rápido, balanceado |
| Cyber Mage  | mage   | 80  | 12        | 130       | 3      | Alto dano mágico, área |
| Shadow Blade| blade  | 130 | 15        | 200       | 3      | Corpo a corpo, crítico |
| **OVERRIDE**| admin  | 300 | 30        | 300       | 4      | **Secreto — poder absoluto** |

Cada personagem possui:
- **3-4 skills** (Q, SPACE, E, R) com cooldown e custo próprios
- **1 Super** (F) com efeito único
- **Stats base**: HP, speed, baseDamage, fireRate

#### Personagem Secreto: OVERRIDE

Desbloqueado via console de admin (botão oculto ⏻ no canto inferior direito do menu).
Comando: `OVERRIDE`

- Stats máximas (HP 300, Dano 30, Speed 300, FireRate 60ms)
- 4 skills já destravadas: Omni Shield, Annihilate, Judgment Beam, Chaos Orb
- Super **SYSTEM SHUTDOWN** — aniquilação total sem escapatória
- 3 sprites: `override.png` (normal), `mtbacana.png` (atacando), `special.png` (super)

### `shop/` — Loja de Upgrades

5 upgrades disponíveis:

| Item          | ID     | Max Nível | Custo Base | Stat afetada |
|--------------|--------|-----------|-----------|-------------|
| Power Core   | dmg    | 10        | 30        | damage      |
| Speed Drive  | spd    | 10        | 25        | speed       |
| Overclock    | rate   | 10        | 35        | fireRate    |
| HP Boost     | hp     | 15        | 20        | maxHp       |
| Super Charger| super  | 5         | 50        | superRate   |

### `maps/` — Fases e Ranking

#### Sistema de Ranking (D → SSS)

| Rank | Pontos | Multiplicador |
|------|--------|---------------|
| D    | 0      | 1.0x          |
| C    | 100    | 1.5x          |
| B    | 300    | 2.0x          |
| A    | 600    | 3.0x          |
| S    | 1000   | 4.5x          |
| SS   | 2000   | 7.0x          |
| SSS  | 4000   | 10.0x         |

O rank é ganho ao matar inimigos (+1 normal, +3 elite, +20 chefão) e completar ondas (+10 + wave*2).

O multiplicador de rank afeta: dano causado, XP ganho, créditos ganhos.

#### Fases

7 fases progressivas que mudam conforme o rank e level do jogador:

| Fase          | ID         | Rank Min | Level Min | Fundo                |
|---------------|-----------|----------|-----------|----------------------|
| RUÍNAS DA MATRIZ | hacker  | D        | 0         | bg-fase1.jpg         |
| RETRO VIBES   | retro     | C        | 3         | bg-fase2.jpg         |
| VOID REALM    | dark      | B        | 6         | Procedural           |
| SYNTHWAVE SUNSET | synthwave | A     | 10        | Procedural           |
| FRUTIGER AERO | frutiger  | S        | 15        | Procedural           |
| DIGITAL FOREST| forest    | SS       | 21        | Procedural           |
| TRON: O ABISMO | liquid   | SSS      | 28        | Procedural           |

Cada fase tem:
- Paleta de cores única para inimigos
- Formato geométrico diferente para inimigos
- Grid personalizado
- Chefão específico com nome e HP multiplier
- Background via `BG_MAP` em `maps/index.ts` (imagens em `public/bg-faseN.jpg`)
- Se não houver imagem mapeada, usa fundo procedural (cor sólida)

### `sounds/` — Áudio

Sistema de som procedural usando Web Audio API:

- **Efeitos sonoros**: 13 sons diferentes (tiro, hit, kill, level up, super, etc.)
- **Música**: MP3 via elemento HTMLAudio (`/musicaBackground.mp3`)
- **Controle de volume**: independente para SFX e música
- **Inicialização**: `initAudio()` deve ser chamado após interação do usuário (autoplay policy)

### `engine.ts` — Motor do Jogo

Arquivo principal com ~1430 linhas contendo:

#### Constantes
- `W = 800`, `H = 600` — Dimensões do canvas
- `PLAYER_SIZE = 22`, `ENEMY_BASE_SIZE = 18`
- `XP_PER_LEVEL = 60`
- `SUPER_MAX = 100`

#### Interfaces
- `Player` — Estado do jogador (posição, HP, XP, upgrades, etc.)
- `Enemy` — Inimigo (posição, HP, tipo, boss flags, attackTimer)
- `Projectile` — Projétil (posição, dano, fromEnemy)
- `Particle` — Partícula visual
- `DamageNum` — Número de dano flutuante
- `GameState` — Estado completo do jogo

#### Funções Principais

| Função | Descrição |
|--------|-----------|
| `createGameState(charId)` | Cria estado inicial do jogo |
| `update(state, dt, keys, mouse, mouseDown)` | Loop principal de atualização (60fps) |
| `render(state, ctx)` | Renderização no canvas |
| `useSkill(state, slot)` | Ativa skill (Q/SPACE/E) |
| `useSuper(state)` | Ativa super (F) |
| `shoot(state, mouse)` | Dispara projétil do jogador |
| `spawnEnemy(state)` | Cria inimigo em borda aleatória |
| `onEnemyKilled(state, enemy)` | Processa recompensas ao matar |

#### Sistema de Boss

- Aparece sozinho ao eliminar N inimigos na fase (20-50)
- Limpa todos os inimigos normais ao spawnar
- 4 padrões de ataque baseados na fase:
  - 0: Tiro único mirando no jogador
  - 1: Spread 3-way
  - 2: Círculo 8-way
  - 3: Tiro forte + spread 5-way
- Cooldown de ataque diminui conforme fase avança
- Dano escala com wave e fase

#### Sistema de Super

Cada personagem tem super único com duração de 2 segundos:

| Personagem | Super | Efeito Inicial | Efeito Contínuo |
|-----------|-------|---------------|-----------------|
| Hacker | CODE RAIN | 30 projéteis do céu + dano 50% | Chuva contínua de projéteis |
| Mage | VOID RIFT | Suga inimigos ao centro + dano 30% | Pull suave + DOT |
| Blade | BLOOD MOON | 6 ondas em 360° + dano 60% | Lâminas das bordas |
| OVERRIDE | SYSTEM SHUTDOWN | Dano 3× baseDMG em TODOS + 100 projéteis 4 direções + 12 raios | Dano contínuo global + raios + projéteis de todas as bordas |

Ao final do super: explosão que causa dano em área.

### `Game.tsx` — Componente Principal

Gerencia:
- **Menu**: layout 2 colunas (esquerda: título + cards em coluna + iniciar; direita: stats + fases + skills)
- **HUD**: HP, XP, Rank, Super, Skills, Score, Wave, Kills, Combo, Progresso de fase
- **Loja**: upgrades e destravar skills
- **Settings**: volume SFX e música
- **Pause/Menu**: botão ☰ + overlay com Retornar, Loja, Som, Sair
- **Game Over**: estatísticas da partida
- **Save/Load**: localStorage por personagem
- **Touch controls**: joystick virtual + auto-aim para mobile
- **Landscape enforcement**: bloqueia portrait em mobile
- **Admin console**: botão oculto ⏻ + terminal para comando secreto

#### Teclas

| Tecla | Ação |
|-------|------|
| WASD | Movimento |
| Click | Atirar (mouse) |
| Q | Skill 1 |
| SPACE | Skill 2 |
| E | Skill 3 |
| R | Skill 4 (apenas OVERRIDE) |
| F | Super |
| B | Loja |
| M | Configurações de áudio |
| ESC | Menu de pausa |
| R | Reiniciar (game over) |

#### Auto-aim (Mobile)

No lado direito da tela (touch), o jogo automaticamente mira no inimigo mais próximo e atira continuamente.

---

## Como Adicionar Conteúdo Novo

### Novo Personagem

1. Adicione em `characters/index.ts` o novo objeto `CharacterDef`
2. Defina 3+ skills com IDs únicos
3. Implemente o efeito de cada skill em `engine.ts` no `switch (skill.id)` dentro de `useSkill()`
4. Implemente o super em `useSuper()` e no update loop (seção `Character-specific super`)
5. Adicione a função de desenho em `engine.ts` no `DRAW_FN` (assinatura: `(ctx, x, y, dir, flash, attacking?, superActive?)`)
6. Adicione o handler de tiro em `shoot()` (`else if (ch.id === 'seu-id')`)
7. Se tiver 4+ skills, arrays `skillsUnlocked` e `skillCooldowns` são automáticos (baseados em `char.skills.length`)

### Nova Fase

1. Adicione em `maps/index.ts` no array `PHASES`:
   - Defina cores, forma dos inimigos, grid, bg, boss
2. Se for usar imagem de fundo:
   - Coloque em `public/bg-faseN.jpg`
   - Adicione o mapeamento em `BG_MAP` no mesmo arquivo
   - O sistema carrega automaticamente em `loadPhaseBackgrounds()`

### Nova Skill

1. Adicione o `SkillDef` no array `skills` do personagem em `characters/index.ts`
2. Implemente a lógica no `switch (skill.id)` em `engine.ts` → `useSkill()`

### Nova Loja Item

1. Adicione em `shop/index.ts` no array `SHOP_ITEMS`
2. Aplique o stat no `engine.ts` via `getStat(p.upgrades, 'id_do_item')`

---

## Fluxo do Jogo

1. **Menu** → seleção de personagem (ou console admin ⏻ para OVERRIDE)
2. **Init** → `createGameState()` → carrega background → `loadPhaseBackgrounds()`
3. **Game Loop** (requestAnimationFrame):
   - `update()` → movimento, spawn, colisão, skills, wave, fase
   - `render()` → background, grid, partículas, inimigos, projéteis, jogador, HUD
4. **Wave** → a cada 12-20s, nova wave com mais inimigos
5. **Fase** → muda quando rank/level atingem threshold
6. **Boss** → spawna sozinho após N kills na fase
7. **Game Over** → mostra estatísticas, permite reiniciar com [R]

---

## Build e Dev

```bash
npm run dev      # Inicia servidor de desenvolvimento
npm run build    # Compila para produção
npm run preview  # Preview da build
npm run lint     # ESLint
```

O jogo é servido na porta 5173 por padrão.

---

## Deploy na Netlify

### Configuração Automática

O projeto já inclui os arquivos necessários para deploy na Netlify:

- **`netlify.toml`** — Configuração de build e redirects SPA
- **`public/_redirects`** — Redirecionamento de todas as rotas para `index.html` (SPA)

### Passos

1. **Via CLI (netlify-cli)**:
   ```bash
   npm install -g netlify-cli
   npm run build
   netlify deploy --prod --dir=dist
   ```

2. **Via Git (conectado ao Netlify)**:
   - Faça push do repositório para GitHub/GitLab/Bitbucket
   - No Netlify Dashboard → "Add new site" → "Import an existing project"
   - Conecte seu repositório
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Clique em "Deploy"

### Configurações no `netlify.toml`

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

> O redirect `/* → /index.html` é necessário para que o React Router (ou navegação interna) funcione corretamente em rotas que não sejam a raiz.
