// Sample offsets are seconds in the rescue effects recording.
const clips = {
  latch: [0, 0.85],
  engine: [4, 3.8],
  pulse: [8.11, 1.59],
  slide: [12.05, 3],
  motor: [20.06, 1.79],
  slam: [21.88, 1.97],
  family: [24.1, 3.55],
  blast: [28.01, 3.4],
  short: [31.84, 1.93],
  flatline: [36, 4.54],
  strike: [48, 4],
};
export function rescueFeedback(ac) {
  const bus = ac.createGain();
  bus.connect(ac.destination);
  const bank = {};
  for (const name of [
    "rescue-fx",
    "heavy",
    "servo",
    "exertion",
    "fire",
    "exit-fx",
    "exit-impact",
  ]) {
    fetch("/" + name + ".mp3")
      .then((response) => response.arrayBuffer())
      .then((bytes) => ac.decodeAudioData(bytes))
      .then((buffer) => (bank[name] = buffer))
      .catch((error) => console.warn(name, error));
  }
  function play(name, level = 0.55, rate = 1, delay = 0) {
    return sample(bank["rescue-fx"], clips[name], level, rate, delay);
  }
  function sample(buffer, [start, length], level, rate, delay, fade = 0.09) {
    if (!buffer || !bus.gain.value) return;
    const src = ac.createBufferSource(),
      gain = ac.createGain();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const when = ac.currentTime + delay;
    gain.gain.setValueAtTime(level, when);
    gain.gain.setValueAtTime(level, when + length / rate - fade);
    gain.gain.linearRampToValueAtTime(0, when + length / rate);
    src.connect(gain).connect(bus);
    src.start(when, start, length);
    return src;
  }
  // Keep one heavy footfall in the foreground when a group is in earshot.
  // The lighter motor and ram ride just behind the physical impact.
  const plants = [0.613, 2.326, 4.154, 5.902];
  let lastPlant = -1,
    step = 0;
  function servo(action, level, rate = 1, delay = 0) {
    if (!bus.gain.value || level < 0.022) return;
    if (action === "step") {
      const now = ac.currentTime;
      if (now - lastPlant < 0.167) return;
      lastPlant = now;
      step = (step + 1) % plants.length;
      const pitch = rate * (0.93 + Math.random() * 0.13);
      sample(bank.heavy, [plants[step], 0.66], level * 1.1, pitch, delay, 0.28);
      sample(
        bank.servo,
        [[0.12, 1.6, 3.08, 4.52][step], 0.43],
        level * 0.42,
        pitch * 0.78,
        delay + 0.045,
        0.16,
      );
    } else if (action === "strike") {
      sample(bank.heavy, [11.38, 1.09], level, rate, delay);
      sample(
        bank.heavy,
        [7.695, 0.95],
        level * 0.83,
        rate * 0.88,
        delay + 0.38,
      );
    } else {
      sample(bank.servo, [10.03, 1.83], level * 0.73, rate * 0.6, delay, 0.4);
      sample(bank.heavy, [9.45, 1.03], level, rate * 0.76, delay);
    }
  }
  function pant(index) {
    return sample(
      bank.exertion,
      index ? [7.12, 5.93] : [0.06, 5.31],
      1.07,
      index ? 1.13 : 0.92,
      0.48,
      0.95,
    );
  }
  let tone,
    gain,
    lastStep = 0;
  function stop() {
    if (!tone) return;
    gain.gain.setTargetAtTime(0, ac.currentTime, 0.014);
    tone.stop(ac.currentTime + 0.09);
    tone = null;
  }
  function charge(fraction, sound) {
    const when = ac.currentTime;
    if (!tone) {
      tone = ac.createOscillator();
      gain = ac.createGain();
      tone.type = "triangle";
      tone.frequency.value = 180;
      gain.gain.value = 0;
      tone.connect(gain).connect(bus);
      tone.start();
      lastStep = Math.floor(fraction * 8);
    }
    tone.frequency.setTargetAtTime(180 * Math.pow(4, fraction), when, 0.032);
    gain.gain.setTargetAtTime(0.037 + fraction * 0.047, when, 0.032);
    const step = Math.floor(fraction * 8);
    if (step > lastStep) {
      sound(1350 + step * 120, 350, 0.042, 0.12, "triangle");
      sound(1850, 0, 0.045, 0.082, "noise");
      lastStep = step;
    }
  }
  return {
    play,
    impact(key, volume = 0.55, rate = 1, delay = 0) {
      const cue = {
        rotor: [0, 3.87],
        launch: [4.05, 1.024],
        strike: [5.06, 1.25],
        timber: [7, 1.94],
        snap: [9, 1.88],
        sink: [11, 3.63],
        wheel: [19, 1.96],
        ping: [22.21, 0.39],
        clank: [22.802, 0.38],
        plate: [23.33, 0.45],
        overload: [25.047, 2.876],
        drop: [27.98, 2.81],
      }[key];
      return sample(bank["exit-impact"], cue, volume, rate, delay, 0.045);
    },
    exit(key, volume = 0.6) {
      const cue = {
        bridge: [0, 5.8],
        shutter: [6, 3.84],
        blackout: [10, 3.84],
        claws: [14, 3.83],
        engine: [18, 2.04],
        crash: [21.39, 2.49],
        glitch: [24, 3.97],
      }[key];
      return sample(bank["exit-fx"], cue, volume, 1, 0);
    },
    servo,
    pant,
    burn(delay = 0) {
      return sample(bank.fire, [0, 5.02 - delay], 0.75, 1, delay, 0.45);
    },
    stop,
    charge,
    mute(value) {
      bus.gain.value = value ? 0 : 1;
    },
  };
}
