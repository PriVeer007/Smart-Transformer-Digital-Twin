import type { FaultStage } from './fault'

export class FaultAudioEngine {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private continuousNodes: AudioScheduledSourceNode[] = []
  private sparkTimer: number | null = null
  private previousStage: FaultStage = 'normal'
  private muted = false

  async activate(): Promise<void> {
    if (!this.context) {
      this.context = new AudioContext()
      this.master = this.context.createGain()
      this.master.gain.value = this.muted ? 0 : 0.65
      this.master.connect(this.context.destination)
    }
    if (this.context.state === 'suspended') {
      await this.context.resume()
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    if (!this.context || !this.master) return
    this.master.gain.setTargetAtTime(
      muted ? 0 : 0.65,
      this.context.currentTime,
      0.03,
    )
  }

  async start(stage: FaultStage, force = false): Promise<void> {
    await this.activate()
    if (!this.context || !this.master) return
    if (stage === this.previousStage && !force) return
    this.stopContinuous()
    this.previousStage = stage

    if (stage === 'normal') return

    if (stage === 'thermal-stress') {
      this.createThermalStress()
      return
    }

    if (stage === 'arc-core') {
      this.createArcCore()
      this.startSparkTimer()
      return
    }

    this.createExplosion()
    this.createFireRumble()
  }

  stop(): void {
    this.stopContinuous()
    this.previousStage = 'normal'
  }

  dispose(): void {
    this.stop()
    void this.context?.close()
    this.context = null
    this.master = null
  }

  private stopContinuous(): void {
    if (this.sparkTimer !== null) {
      window.clearInterval(this.sparkTimer)
      this.sparkTimer = null
    }
    this.continuousNodes.forEach((node) => {
      try {
        node.stop()
      } catch {
        // A node may already be stopped by the browser.
      }
      node.disconnect()
    })
    this.continuousNodes = []
  }

  private addContinuous(node: AudioScheduledSourceNode): void {
    this.continuousNodes.push(node)
  }

  private createNoiseBuffer(duration: number): AudioBuffer {
    const context = this.context as AudioContext
    const buffer = context.createBuffer(
      1,
      Math.floor(context.sampleRate * duration),
      context.sampleRate,
    )
    const channel = buffer.getChannelData(0)
    for (let index = 0; index < channel.length; index += 1) {
      channel[index] = Math.random() * 2 - 1
    }
    return buffer
  }

  private createThermalStress(): void {
    const context = this.context as AudioContext
    const master = this.master as GainNode
    const rumble = context.createOscillator()
    const rumbleGain = context.createGain()
    rumble.type = 'sine'
    rumble.frequency.value = 48
    rumbleGain.gain.value = 0.055
    rumble.connect(rumbleGain)
    rumbleGain.connect(master)
    rumble.start()
    this.addContinuous(rumble)

    const hiss = context.createBufferSource()
    const bandpass = context.createBiquadFilter()
    const hissGain = context.createGain()
    hiss.buffer = this.createNoiseBuffer(2)
    hiss.loop = true
    bandpass.type = 'bandpass'
    bandpass.frequency.value = 1450
    bandpass.Q.value = 0.7
    hissGain.gain.value = 0.028
    hiss.connect(bandpass)
    bandpass.connect(hissGain)
    hissGain.connect(master)
    hiss.start()
    this.addContinuous(hiss)
  }

  private createArcCore(): void {
    const context = this.context as AudioContext
    const master = this.master as GainNode
    const arc = context.createOscillator()
    const arcGain = context.createGain()
    arc.type = 'sawtooth'
    arc.frequency.value = 118
    arcGain.gain.value = 0.035
    arc.connect(arcGain)
    arcGain.connect(master)
    arc.start()
    this.addContinuous(arc)

    const crackle = context.createBufferSource()
    const highpass = context.createBiquadFilter()
    const crackleGain = context.createGain()
    crackle.buffer = this.createNoiseBuffer(1.5)
    crackle.loop = true
    highpass.type = 'highpass'
    highpass.frequency.value = 2100
    crackleGain.gain.value = 0.024
    crackle.connect(highpass)
    highpass.connect(crackleGain)
    crackleGain.connect(master)
    crackle.start()
    this.addContinuous(crackle)
  }

  private startSparkTimer(): void {
    this.sparkTimer = window.setInterval(() => {
      const context = this.context
      const master = this.master
      if (!context || !master) return
      const spark = context.createBufferSource()
      const highpass = context.createBiquadFilter()
      const gain = context.createGain()
      spark.buffer = this.createNoiseBuffer(0.09)
      highpass.type = 'highpass'
      highpass.frequency.value = 3200
      gain.gain.setValueAtTime(0.08, context.currentTime)
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        context.currentTime + 0.08,
      )
      spark.connect(highpass)
      highpass.connect(gain)
      gain.connect(master)
      spark.start()
      spark.stop(context.currentTime + 0.09)
    }, 180)
  }

  private createExplosion(): void {
    const context = this.context as AudioContext
    const master = this.master as GainNode
    const noise = context.createBufferSource()
    const lowpass = context.createBiquadFilter()
    const gain = context.createGain()
    noise.buffer = this.createNoiseBuffer(1.8)
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 780
    gain.gain.setValueAtTime(0.42, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + 1.7,
    )
    noise.connect(lowpass)
    lowpass.connect(gain)
    gain.connect(master)
    noise.start()
    noise.stop(context.currentTime + 1.8)

    const boom = context.createOscillator()
    const boomGain = context.createGain()
    boom.type = 'sine'
    boom.frequency.setValueAtTime(72, context.currentTime)
    boom.frequency.exponentialRampToValueAtTime(
      28,
      context.currentTime + 1.1,
    )
    boomGain.gain.setValueAtTime(0.2, context.currentTime)
    boomGain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + 1.1,
    )
    boom.connect(boomGain)
    boomGain.connect(master)
    boom.start()
    boom.stop(context.currentTime + 1.1)
  }

  private createFireRumble(): void {
    const context = this.context as AudioContext
    const master = this.master as GainNode
    const fire = context.createBufferSource()
    const lowpass = context.createBiquadFilter()
    const gain = context.createGain()
    fire.buffer = this.createNoiseBuffer(2)
    fire.loop = true
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 560
    gain.gain.value = 0.055
    fire.connect(lowpass)
    lowpass.connect(gain)
    gain.connect(master)
    fire.start()
    this.addContinuous(fire)
  }
}
