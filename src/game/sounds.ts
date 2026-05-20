let initialized = false
let audioCtx: AudioContext | null = null

let sfxVolume = 0.5
let musicVolume = 0.15
let bgMusic: HTMLAudioElement | null = null

function ensureCtx() {
  if (!audioCtx) audioCtx = new AudioContext()
  if (audioCtx.state === 'suspended') audioCtx.resume()
  return audioCtx
}

function playTone(
  freq: number, duration: number,
  type: OscillatorType = 'square',
  vol = 0.08, glide?: number,
) {
  try {
    const ctx = ensureCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    if (glide) osc.frequency.linearRampToValueAtTime(glide, ctx.currentTime + duration)
    const v = vol * (sfxVolume * 1.5)
    gain.gain.setValueAtTime(v, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + duration)
  } catch { /* silent */ }
}

function playNoise(duration: number, vol = 0.04) {
  try {
    const ctx = ensureCtx()
    const bufferSize = Math.floor(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const gain = ctx.createGain()
    const v = vol * (sfxVolume * 1.5)
    gain.gain.setValueAtTime(v, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    source.connect(gain)
    gain.connect(ctx.destination)
    source.start()
  } catch { /* silent */ }
}

function playArp(notes: number[], dur: number, type: OscillatorType = 'square', vol = 0.06) {
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, dur * 1.2, type, vol), i * dur * 1000)
  })
}

export const SFX = {
  shoot() { playTone(880, 0.08, 'square', 0.12, 440) },
  hit() { playNoise(0.06, 0.1); playTone(220, 0.06, 'sawtooth', 0.08, 110) },
  enemyKill() { playTone(600, 0.1, 'square', 0.12, 200); playNoise(0.08, 0.06) },
  levelUp() { playArp([523, 659, 784, 1047], 0.1, 'square', 0.14) },
  superActivate() {
    playTone(200, 0.3, 'sawtooth', 0.2, 800)
    playNoise(0.3, 0.12)
    setTimeout(() => playTone(800, 0.2, 'square', 0.16, 1200), 150)
  },
  skillUse() { playTone(550, 0.12, 'triangle', 0.12, 770) },
  buy() { playArp([660, 880], 0.08, 'square', 0.12) },
  waveStart() { playArp([440, 554, 659, 880], 0.12, 'square', 0.14) },
  gameOver() { playArp([440, 370, 311, 262], 0.2, 'sawtooth', 0.16); playNoise(0.5, 0.08) },
  menuSelect() { playTone(600, 0.05, 'square', 0.08) },
  menuConfirm() { playArp([523, 784], 0.08, 'square', 0.14) },
  orbShoot() { playTone(330, 0.15, 'triangle', 0.14, 220) },
  bladeSlash() { playNoise(0.1, 0.14); playTone(150, 0.08, 'sawtooth', 0.12, 80) },
}

export function getVolumes() {
  return { sfx: sfxVolume, music: musicVolume }
}

export function setSfxVolume(v: number) { sfxVolume = v }
export function setMusicVolume(v: number) {
  musicVolume = v
  if (bgMusic) bgMusic.volume = v
}

export function startMusic() {
  if (bgMusic) return
  try {
    bgMusic = new Audio('/musicaBackground.mp3')
    bgMusic.loop = true
    bgMusic.volume = musicVolume
    bgMusic.play().catch(() => {})
  } catch { /* silent */ }
}

export function stopMusic() {
  if (bgMusic) { bgMusic.pause(); bgMusic = null }
}

export function initAudio() {
  if (initialized) return
  initialized = true
  ensureCtx()
}
