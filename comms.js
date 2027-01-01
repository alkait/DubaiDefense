// The HTML players still drive subtitles and timed cue selection. Route only
// messages addressed to the player through this shared, mono radio receiver.
export function receiver(ac, noise) {
  const input = ac.createGain();
  input.channelCount = 1;
  input.channelCountMode = "explicit";
  const filter = (kind, hz, q, gain = 0) => {
    const node = ac.createBiquadFilter();
    node.type = kind;
    node.frequency.value = hz;
    node.Q.value = q;
    node.gain.value = gain;
    return node;
  };
  const compressor = ac.createDynamicsCompressor();
  compressor.threshold.value = -19;
  compressor.knee.value = 10;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.108;
  const drive = ac.createWaveShaper();
  drive.curve = Float32Array.from(
    { length: 1025 },
    (_, i) => 0.69 * Math.tanh(2.7 * (i / 512 - 1)),
  );
  drive.oversample = "2x";
  // Allow for the presence boost and for overlapping machine sounds.
  const output = ac.createGain();
  const volume = 0.77;
  output.gain.value = volume;
  input
    .connect(filter("highpass", 342, 0.8))
    .connect(filter("highpass", 315, 0.7))
    .connect(filter("peaking", 1630, 1.3, 4.5))
    .connect(compressor)
    .connect(drive)
    .connect(filter("lowpass", 3220, 0.91))
    .connect(filter("lowpass", 3420, 0.69))
    .connect(output);
  output.connect(ac.destination);
  const hiss = ac.createBufferSource();
  hiss.buffer = noise;
  hiss.loop = true;
  const staticLevel = ac.createGain();
  staticLevel.gain.value = 0;
  hiss
    .connect(filter("bandpass", 2270, 1.32))
    .connect(staticLevel)
    .connect(output);
  hiss.start();
  function squelch(open) {
    const level = staticLevel.gain,
      at = ac.currentTime;
    level.cancelScheduledValues(at);
    level.setValueAtTime(open ? 0.12 : 0.143, at);
    level.exponentialRampToValueAtTime(
      open ? 0.013 : 0.0001,
      at + (open ? 0.065 : 0.117),
    );
    if (!open) level.setValueAtTime(0, at + 0.12);
  }
  return {
    input,
    squelch,
    mute(value) {
      output.gain.value = value ? 0 : volume;
    },
  };
}

export function connectComms(ac, noise, clips) {
  const radio = receiver(ac, noise);
  let tuned;
  for (const clip of clips) {
    ac.createMediaElementSource(clip).connect(radio.input);
    clip.addEventListener("playing", () => {
      if (clip.paused || tuned === clip) return;
      tuned = clip;
      radio.squelch(true);
    });
    clip.addEventListener("pause", () => {
      if (tuned !== clip || !clip.paused) return;
      tuned = null;
      radio.squelch(false);
    });
  }
  return radio;
}
