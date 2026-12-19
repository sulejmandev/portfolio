import { $ } from '../shared/dom.js'
export function setupAmbience(signal) {
  const timeFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Amman',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  function displayTime() {
    $('time').textContent = timeFormat.format(new Date())
  }
  displayTime()
  const timer = setInterval(displayTime, 1000)
  let ambient,
    bus,
    soundOn = false
  signal.addEventListener(
    'abort',
    () => {
      clearInterval(timer)
      void ambient?.close()
    },
    { once: true },
  )
  $('sound').onclick = async () => {
    if (!ambient) {
      ambient = new AudioContext()
      bus = ambient.createGain()
      bus.gain.value = 0
      bus.connect(ambient.destination)
      // Slow beating fifths and a filtered air layer, opt-in only.
      for (const [i, hz] of [55, 82.4069, 110.08, 164.81, 220, 246.94, 329.628].entries()) {
        const osc = ambient.createOscillator(),
          amp = ambient.createGain()
        osc.frequency.value = hz
        const mod = ambient.createOscillator(),
          amount = ambient.createGain()
        amp.gain.value = (i < 3 ? 0.06 : 0.022) / (1 + i * 0.2)
        mod.frequency.value = 0.041 + i * 0.015
        amount.gain.value = amp.gain.value * 0.84
        mod.connect(amount).connect(amp.gain)
        osc.connect(amp).connect(bus)
        mod.start()
        osc.start()
      }
    }
    await ambient.resume()
    if (signal.aborted) return
    soundOn = !soundOn
    bus.gain.setTargetAtTime(soundOn ? 0.54 : 0, ambient.currentTime, 0.21)
    $('sound').setAttribute('aria-pressed', String(soundOn))
    document.querySelector('.sound-label').textContent = soundOn ? 'Sound on' : 'Sound off'
  }
}
