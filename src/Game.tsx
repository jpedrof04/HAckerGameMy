import { useRef, useEffect, useCallback, useState } from 'react'
import { createGameState, update, render, useSkill, useSuper, getCurrentPhase, W, H, type Enemy } from './game/engine'
import { CHARACTERS, SHOP_ITEMS, getRank, PHASES } from './game/defs'
import { SFX, initAudio, startMusic, getVolumes, setSfxVolume, setMusicVolume } from './game/sounds'
import './Game.css'

const SAVE_KEY = 'hacker-rpg-save'

interface SaveData {
  credits: number; level: number; xp: number; kills: number
  score: number; rankPoints: number; wave: number
  upgrades: Record<string, number>; skillsUnlocked: boolean[]
}

function loadSave(): Record<string, SaveData> {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

function writeSave(all: Record<string, SaveData>) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(all)) } catch { /* silent */ }
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keys = useRef<Set<string>>(new Set())
  const mouse = useRef({ x: 0, y: 0 })
  const mouseDown = useRef(false)
  const gameRef = useRef(createGameState('hacker'))
  const frameRef = useRef(0)
  const lastTime = useRef(0)
  const joystickTouchId = useRef(-1)
  const joystickAnchor = useRef({ x: 0, y: 0 })
  const joystickDir = useRef({ x: 0, y: 0 })
  const touchShoot = useRef(false)
  const mouseFromMouse = useRef(false)
  const [isLandscape, setIsLandscape] = useState(true)
  const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)
  const [screen, setScreen] = useState<'menu' | 'playing'>('menu')
  const [hud, setHud] = useState({
    hp: 100, maxHp: 100, xp: 0, level: 1, kills: 0, wave: 1,
    score: 0, credits: 0, rankPoints: 0, rankLabel: 'D', rankMult: 1,
    gameOver: false, cooldowns: [0, 0, 0], superCharge: 0, superActive: false,
    combo: 0, playerLevel: 1, phaseName: 'NEON MATRIX', killsForBoss: 20, killsInPhase: 0, bossActive: false,
  })
  const [selectedChar, setSelectedChar] = useState(0)
  const [savedProgress, setSavedProgress] = useState<Record<string, SaveData>>(loadSave)
  const [shopOpen, setShopOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [volumes, setVolumes] = useState(getVolumes())
  const [, setShopTrigger] = useState(0)

  // Orientation detection
  useEffect(() => {
    const check = () => setIsLandscape(window.innerWidth > window.innerHeight)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const saveGame = useCallback(() => {
    const g = gameRef.current
    const p = g.player
    const all = loadSave()
    all[p.charId] = {
      credits: p.credits, level: p.level, xp: p.xp, kills: p.kills,
      score: p.score, rankPoints: p.rankPoints, wave: g.wave,
      upgrades: { ...p.upgrades }, skillsUnlocked: [...p.skillsUnlocked],
    }
    writeSave(all)
    setSavedProgress(all)
  }, [])

  const goToMenu = useCallback(() => {
    saveGame()
    cancelAnimationFrame(frameRef.current)
    setScreen('menu')
    setShopOpen(false)
    setSettingsOpen(false)
  }, [saveGame])

  const resetGame = useCallback((charId: string) => {
    const g = createGameState(charId)
    gameRef.current = g
    setHud(prev => ({
      ...prev,
      hp: g.player.hp, maxHp: g.player.maxHp, xp: 0, level: 1,
      kills: 0, wave: 1, score: 0, credits: 0, rankPoints: 0,
      rankLabel: 'D', rankMult: 1, gameOver: false, cooldowns: [0,0,0],
      superCharge: 0, superActive: false, combo: 0, playerLevel: 1,
      phaseName: 'NEON MATRIX', killsForBoss: 20, killsInPhase: 0, bossActive: false,
    }))
  }, [])

  const startGame = useCallback(() => {
    initAudio()
    startMusic()
    SFX.menuConfirm()
    const charId = CHARACTERS[selectedChar].id
    const g = createGameState(charId)
    const saved = savedProgress[charId]
    if (saved) {
      const p = g.player
      p.credits = saved.credits
      p.level = saved.level
      p.xp = saved.xp
      p.kills = saved.kills
      p.score = saved.score
      p.rankPoints = saved.rankPoints
      p.upgrades = { ...saved.upgrades }
      p.skillsUnlocked = [...saved.skillsUnlocked]
      const hpBonus = (p.upgrades['hp'] || 0) * 10
      p.maxHp = g.char.hp + hpBonus + p.level * 5
      p.hp = p.maxHp
      g.wave = saved.wave || 1
    }
    gameRef.current = g
    setHud({
      hp: g.player.hp, maxHp: g.player.maxHp, xp: g.player.xp, level: g.player.level,
      kills: g.player.kills, wave: g.wave, score: g.player.score,
      credits: g.player.credits, rankPoints: g.player.rankPoints,
      rankLabel: getRank(g.player.rankPoints).label, rankMult: getRank(g.player.rankPoints).mult,
      gameOver: false, cooldowns: [0, 0, 0], superCharge: 0, superActive: false,
      combo: 0, playerLevel: g.player.level,
      phaseName: 'NEON MATRIX', killsForBoss: 20, killsInPhase: 0, bossActive: false,
    })
    setScreen('playing')
    setShopOpen(false)
  }, [selectedChar, savedProgress])

  useEffect(() => {
    if (screen !== 'playing') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingEnabled = false

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime.current) / 1000, 0.05)
      lastTime.current = time

      const g = gameRef.current

      // Touch joystick → keys
      const jd = joystickDir.current
      if (jd.x < -0.3) keys.current.add('a') else keys.current.delete('a')
      if (jd.x > 0.3) keys.current.add('d') else keys.current.delete('d')
      if (jd.y < -0.3) keys.current.add('w') else keys.current.delete('w')
      if (jd.y > 0.3) keys.current.add('s') else keys.current.delete('s')

      // Touch shoot → auto-aim at nearest enemy
      const isMobileShooting = touchShoot.current && g.enemies.length > 0 && !g.gameOver
      if (isMobileShooting) {
        let best: Enemy | null = null
        let bestDist = Infinity
        const pp = g.player
        for (const e of g.enemies) {
          const dx = e.pos.x - pp.pos.x
          const dy = e.pos.y - pp.pos.y
          const d = dx * dx + dy * dy
          if (d < bestDist) { bestDist = d; best = e }
        }
        if (best) {
          mouse.current.x = best.pos.x
          mouse.current.y = best.pos.y
        }
      }
      mouseDown.current = mouseFromMouse.current || isMobileShooting

      update(g, dt, keys.current, mouse.current, mouseDown.current)
      render(g, ctx)

      // Update Hud
      const p = g.player
      const rank = getRank(p.rankPoints)
      const phase = getCurrentPhase(g)
      const phaseDef = PHASES.find(ph => ph.id === g.phaseId) || PHASES[0]
      const bossAlive = g.enemies.some(e => e.isBoss)
      setHud({
        hp: p.hp, maxHp: p.maxHp, xp: p.xp, level: p.level,
        kills: p.kills, wave: g.wave, score: p.score, credits: p.credits,
        rankPoints: p.rankPoints, rankLabel: rank.label, rankMult: rank.mult,
        gameOver: g.gameOver, cooldowns: [...g.skillCooldowns],
        superCharge: p.superCharge, superActive: p.superActive,
        combo: p.combo, playerLevel: p.level,
        phaseName: phase.name, killsForBoss: phaseDef.killsForBoss,
        killsInPhase: g.killsInPhase, bossActive: bossAlive,
      })

      if (g.gameOver) {
        setShopOpen(false)
      }

      frameRef.current = requestAnimationFrame(loop)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      keys.current.add(e.key.toLowerCase())
      if (e.key === ' ') e.preventDefault()
      if (e.key === 'Escape') { goToMenu(); return }
      const g = gameRef.current

      if (e.key === 'b' || e.key === 'B') {
        if (!g.gameOver) setShopOpen(prev => !prev)
      }
      if (e.key === 'm' || e.key === 'M') {
        if (!g.gameOver) setSettingsOpen(prev => !prev)
      }

      if (!g.gameOver && !g.paused) {
        if (e.key === 'q') useSkill(g, 0)
        if (e.key === 'w') useSkill(g, 1)
        if (e.key === 'e') useSkill(g, 2)
        if (e.key === 'f' || e.key === 'F') useSuper(g)
      }

      if ((e.key === 'r' || e.key === 'R') && g.gameOver) {
        saveGame()
        resetGame(g.player.charId)
        setShopOpen(false)
      }
    }
    const onKeyUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase())
    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.current.x = (e.clientX - rect.left) * (W / rect.width)
      mouse.current.y = (e.clientY - rect.top) * (H / rect.height)
    }
    const onMouseDown = (e: MouseEvent) => { e.preventDefault(); mouseDown.current = true; mouseFromMouse.current = true }
    const onMouseUp = () => { mouseDown.current = false; mouseFromMouse.current = false }
    const onContextMenu = (e: MouseEvent) => e.preventDefault()

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    canvas.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('mousedown', onMouseDown)
    canvas.addEventListener('mouseup', onMouseUp)
    canvas.addEventListener('contextmenu', onContextMenu)

    lastTime.current = performance.now()
    frameRef.current = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      canvas.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('mousedown', onMouseDown)
      canvas.removeEventListener('mouseup', onMouseUp)
      canvas.removeEventListener('contextmenu', onContextMenu)
    }
  }, [screen, resetGame, goToMenu])

  // Buy upgrade
  const buyItem = useCallback((itemId: string) => {
    const g = gameRef.current
    const item = SHOP_ITEMS.find(i => i.id === itemId)
    if (!item) return
    const level = g.player.upgrades[itemId] || 0
    if (level >= item.maxLevel) return
    const cost = Math.floor(item.baseCost * Math.pow(item.costMult, level))
    if (g.player.credits < cost) return
    g.player.credits -= cost
    g.player.upgrades[itemId] = level + 1
    if (itemId === 'hp') {
      const hpBonus = getUpgrade(g.player.upgrades, 'maxHp')
      g.player.maxHp = g.char.hp + hpBonus * 10 + g.player.level * 5
      g.player.hp = Math.min(g.player.hp + 15, g.player.maxHp)
    }
    SFX.buy()
    setShopTrigger(t => t + 1)
  }, [])

  // Buy skill unlock
  const buySkill = useCallback((slot: number) => {
    const g = gameRef.current
    const skill = g.char.skills[slot]
    if (!skill || g.player.skillsUnlocked[slot]) return
    if (g.player.credits < skill.cost) return
    g.player.credits -= skill.cost
    g.player.skillsUnlocked[slot] = true
    SFX.buy()
    setShopTrigger(t => t + 1)
  }, [])

  if (screen === 'menu') {
    return (
      <div className="menu-screen">
        <div className="menu-bg" />
        <div className="menu-content">
          <h1 className="menu-title">
            <span className="menu-glitch">HACKER</span>
            <span className="menu-sub">RPG</span>
          </h1>
          <p className="menu-desc">Escolha seu personagem</p>

          <div className="char-select">
            {CHARACTERS.map((ch, i) => (
              <button
                key={ch.id}
                className={`char-card ${i === selectedChar ? 'selected' : ''}`}
                style={{ '--char-color': ch.color } as React.CSSProperties}
                onClick={() => { setSelectedChar(i); SFX.menuSelect() }}
              >
                <div className="char-preview" style={{ background: ch.colorDark }}>
                  <div className="char-pixel" style={{ background: ch.color }}>
                    <div className="char-eye" />
                    <div className="char-eye right" />
                  </div>
                </div>
                <div className="char-info">
                  <h3 style={{ color: ch.color }}>{ch.name}</h3>
                  <p>{ch.desc}</p>
                  <div className="char-stats">
                    <span>HP {ch.hp}</span>
                    <span>DMG {ch.baseDamage}</span>
                    <span>SPD {ch.speed}</span>
                  </div>
                  <div className="char-skills-preview">
                    {ch.skills.map(s => (
                      <span key={s.id} className="char-skill-icon" title={s.name} style={{ color: s.color }}>
                        {s.icon}
                      </span>
                    ))}
                    <span className="char-skill-icon super-icon" title={ch.superName} style={{ color: ch.color }}>
                      ★
                    </span>
                  </div>
                  {savedProgress[ch.id] && (
                    <div className="char-saved">
                      Lv.{savedProgress[ch.id].level} · Wave {savedProgress[ch.id].wave} · ●{savedProgress[ch.id].credits}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          <button className="start-btn" onClick={startGame} style={{ '--accent': CHARACTERS[selectedChar].color } as React.CSSProperties}>
            ▶ INICIAR MISSÃO
          </button>

          <div className="menu-controls">
            <span>[ WASD : Mover ]</span>
            <span>[ Click : Atirar ]</span>
            <span>[ Q / W / E : Skills ]</span>
            <span>[ F : Super ]</span>
            <span>[ B : Loja ]</span>
            <span>[ R : Reiniciar ]</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="game-wrapper">
      <div className="game-viewport">
      <canvas ref={canvasRef} width={W} height={H} className="game-canvas" />

      <div className="game-ui">
        <div className="hud-top">
          <div className="hud-left">
            <div className="hud-hp">
              <span className="hud-label">HP</span>
              <div className="bar-wrap">
                <div className="hp-bar">
                  <div className="hp-fill" style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }} />
                </div>
                <span className="hud-value">{hud.hp}/{hud.maxHp}</span>
              </div>
            </div>
            <div className="hud-xp">
              <span className="hud-label">XP</span>
              <div className="bar-wrap">
                <div className="xp-bar">
                  <div className="xp-fill" style={{ width: `${(hud.xp / (60 * hud.playerLevel)) * 100}%` }} />
                </div>
                <span className="hud-value">Lv.{hud.playerLevel}</span>
              </div>
            </div>
          </div>

          <div className="hud-center">
            <div className="hud-rank">
              <span className="rank-badge" style={{ color: hud.rankLabel === 'SSS' ? '#ffdd00' : hud.rankLabel === 'SS' ? '#ff8800' : hud.rankLabel === 'S' ? '#ff4488' : '#00ff88' }}>
                [{hud.rankLabel}]
              </span>
              <span className="rank-mult">x{hud.rankMult.toFixed(1)}</span>
            </div>
            <div className="hud-phase">
              <span className="phase-name">{hud.phaseName}</span>
              {!hud.bossActive && (
                <span className="phase-progress">[{hud.killsInPhase}/{hud.killsForBoss}]</span>
              )}
            </div>
            <div className="hud-super">
              <span className="super-label">SUPER</span>
              <div className="super-bar">
                <div
                  className="super-fill"
                  style={{ width: `${(hud.superCharge / 100) * 100}%` }}
                />
                {hud.superCharge >= 100 && (
                  <span className="super-ready">★ READY [F] ★</span>
                )}
              </div>
            </div>
          </div>

          <div className="hud-right">
            <span className="hud-stat">SCORE {hud.score}</span>
            <span className="hud-stat">WAVE {hud.wave}</span>
            <span className="hud-stat">KILLS {hud.kills}</span>
            <div className="hud-combo" style={{ opacity: hud.combo > 2 ? 1 : 0 }}>
              {hud.combo}x COMBO
            </div>
          </div>
        </div>

        <div className="hud-skills">
          {CHARACTERS.find(c => c.id === gameRef.current.player.charId)?.skills.map((skill, i) => (
            <div
              key={skill.id}
              className={`skill-btn ${hud.cooldowns[i] > 0 ? 'cd' : ''} ${!gameRef.current.player.skillsUnlocked[i] ? 'locked' : ''}`}
              data-key={skill.key}
              style={{ '--skill-color': skill.color } as React.CSSProperties}
              title={skill.desc}
            >
              <div className="skill-icon">{skill.icon}</div>
              <div className="skill-name">{skill.name}</div>
              {hud.cooldowns[i] > 0 && (
                <div className="skill-cd-overlay" style={{ height: `${(hud.cooldowns[i] / skill.cooldown) * 100}%` }} />
              )}
            </div>
          ))}
          <div
            className={`skill-btn super-btn ${hud.superCharge >= 100 ? 'ready' : ''} ${hud.superActive ? 'active' : ''}`}
            data-key="F"
            title="Super (F)"
          >
            <div className="skill-icon">★</div>
            <div className="skill-name">SUPER</div>
            {!hud.superActive && (
              <div className="skill-cd-overlay super-cd" style={{ height: `${(1 - hud.superCharge / 100) * 100}%` }} />
            )}
          </div>
        </div>

        <div className="hud-credits">
          <span className="credit-icon">●</span>
          {hud.credits}
        </div>

        <button className="shop-toggle" onClick={() => setShopOpen(o => !o)}>
          [B] LOJA
        </button>
        <button className="shop-toggle settings-btn" onClick={() => setSettingsOpen(o => !o)}>
          [M] SOM
        </button>
        <button className="shop-toggle menu-btn" onClick={goToMenu}>
          [ESC] MENU
        </button>

        {hud.gameOver && (
          <div className="game-over">
            <h1>GAME OVER</h1>
            <div className="go-stats">
              <div className="go-stat"><span>SCORE</span><span>{hud.score}</span></div>
              <div className="go-stat"><span>WAVE</span><span>{hud.wave}</span></div>
              <div className="go-stat"><span>KILLS</span><span>{hud.kills}</span></div>
              <div className="go-stat"><span>PHASE</span><span>{hud.phaseName}</span></div>
              <div className="go-stat"><span>RANK</span><span className="rank-label" style={{ color: hud.rankLabel === 'SSS' ? '#ffdd00' : '#00ff88' }}>[{hud.rankLabel}]</span></div>
              <div className="go-stat"><span>MULT</span><span>x{hud.rankMult.toFixed(1)}</span></div>
            </div>
            <p className="restart-hint">Pressione [R] para reiniciar</p>
          </div>
        )}

        {shopOpen && !hud.gameOver && (
          <div className="shop-overlay" onClick={() => setShopOpen(false)}>
            <div className="shop-modal" onClick={e => e.stopPropagation()}>
              <div className="shop-header">
                <h2>🛒 UPGRADE SHOP</h2>
                <div className="shop-credits">● {gameRef.current.player.credits}</div>
              </div>

              <div className="shop-body">
                <div className="shop-section">
                  <h3>STATS</h3>
                  <div className="shop-items">
                    {SHOP_ITEMS.map(item => {
                      const level = gameRef.current.player.upgrades[item.id] || 0
                      const maxed = level >= item.maxLevel
                      const cost = maxed ? 0 : Math.floor(item.baseCost * Math.pow(item.costMult, level))
                      const canBuy = gameRef.current.player.credits >= cost
                      return (
                        <div key={item.id} className={`shop-item ${maxed ? 'maxed' : ''}`}>
                          <div className="shop-item-info">
                            <span className="shop-item-icon">{item.icon}</span>
                            <div>
                              <div className="shop-item-name">{item.name}</div>
                              <div className="shop-item-desc">{item.desc}</div>
                              <div className="shop-item-level">Nv.{level}/{item.maxLevel}</div>
                            </div>
                          </div>
                          <button
                            className="shop-buy-btn"
                            disabled={maxed || !canBuy}
                            onClick={() => buyItem(item.id)}
                          >
                            {maxed ? 'MAX' : `●${cost}`}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="shop-section">
                  <h3>SKILLS</h3>
                  <div className="shop-items">
                    {CHARACTERS.find(c => c.id === gameRef.current.player.charId)?.skills.map((skill, i) => {
                      const unlocked = gameRef.current.player.skillsUnlocked[i]
                      const canBuy = gameRef.current.player.credits >= skill.cost
                      return (
                        <div key={skill.id} className={`shop-item ${unlocked ? 'maxed' : ''}`}>
                          <div className="shop-item-info">
                            <span className="shop-item-icon" style={{ color: skill.color }}>{skill.icon}</span>
                            <div>
                              <div className="shop-item-name" style={{ color: skill.color }}>{skill.name} [{skill.key}]</div>
                              <div className="shop-item-desc">{skill.desc}</div>
                            </div>
                          </div>
                          <button
                            className="shop-buy-btn"
                            disabled={unlocked || !canBuy}
                            onClick={() => buySkill(i)}
                          >
                            {unlocked ? '✓' : `●${skill.cost}`}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {settingsOpen && !hud.gameOver && (
          <div className="shop-overlay" onClick={() => setSettingsOpen(false)}>
            <div className="shop-modal settings-modal" onClick={e => e.stopPropagation()}>
              <div className="shop-header">
                <h2>🔊 AUDIO</h2>
              </div>
              <div className="shop-body">
                <div className="volume-row">
                  <span className="volume-label">EFEITOS</span>
                  <input
                    type="range"
                    min="0" max="100"
                    value={Math.round(volumes.sfx * 100)}
                    onChange={e => {
                      const v = Number(e.target.value) / 100
                      setSfxVolume(v)
                      setVolumes({ ...volumes, sfx: v })
                    }}
                    className="volume-slider"
                  />
                  <span className="volume-value">{Math.round(volumes.sfx * 100)}%</span>
                </div>
                <div className="volume-row">
                  <span className="volume-label">MÚSICA</span>
                  <input
                    type="range"
                    min="0" max="100"
                    value={Math.round(volumes.music * 100)}
                    onChange={e => {
                      const v = Number(e.target.value) / 100
                      setMusicVolume(v)
                      setVolumes({ ...volumes, music: v })
                    }}
                    className="volume-slider"
                  />
                  <span className="volume-value">{Math.round(volumes.music * 100)}%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

function getUpgrade(upgrades: Record<string, number>, key: string) {
  return upgrades[key] || 0
}
