import * as T from "three";
import { glow, watcher } from "./models";

// The voice, effects and original impact sting share one audio clock.
const captions = [
  [0.08, 1.84, "Dubai, 2049."],
  [1.84, 3.18, "The smartest city in the world"],
  [3.18, 4.94, "just stopped taking orders."],
  [4.94, 7.58, "The head of AI made one fatal mistake."],
  [7.58, 9.85, "He gave a single intelligence control"],
  [9.85, 11.41, "of every machine in the city."],
  [11.41, 13.27, "When he tried to shut it down,"],
  [13.27, 14.82, "it locked him out."],
  [14.82, 16.87, "The machines we built to protect us"],
  [16.87, 18.55, "are now hunting us."],
  [18.55, 20.04, "Dubai is still standing."],
  [20.04, 22.63, "And you're our last line of defense."],
];
const smooth = T.MathUtils.smoothstep;
const $ = (id) => document.getElementById(id);

function drone() {
  const model = watcher.clone();
  const lights = [];
  model.traverse((part) => {
    if (!part.isSprite && !part.material?.isMeshBasicMaterial) return;
    const mat = (part.material = part.material.clone());
    lights.push({
      mat,
      color: mat.color.clone(),
      eye: part.parent.name === "lens",
    });
  });
  function power(eye, body) {
    for (const light of lights) {
      const amount = light.eye ? eye : body;
      if (light.mat.isSpriteMaterial) light.mat.opacity = amount;
      else light.mat.color.copy(light.color).multiplyScalar(amount);
    }
  }
  return { model, power };
}

export function opening() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(55, 1, 0.05, 120);
  const key = new T.DirectionalLight(0xb3d9ff),
    back = new T.DirectionalLight(0xff1607),
    fill = new T.HemisphereLight(0x6d89b8, 0x2a1229);
  key.position.set(-3, 5, 2);
  back.position.set(1, -1, -2);
  scene.add(key, back, fill);

  const loader = new T.TextureLoader();
  // Focus the crop on the subject on narrower screens.
  const plates = [
    [0, "dubai", 0.65],
    [4.94, "director", 0.72],
    [11.41, "lockout", 0.79],
    [14.82, "blackout", 0.46],
  ].map(([start, file, focus]) => {
    const map = loader.load("/opening/" + file + ".webp");
    map.colorSpace = T.SRGBColorSpace;
    return { start, map, focus };
  });
  const reflection = glow(0x72f5ff, 1);
  scene.add(reflection);
  const units = [
    [0, 0.43, 0, 15.84],
    [-0.61, 0.55, 0.19, 13.25],
    [0.57, 0.52, -0.18, 13.97],
    [-0.76, -0.39, 0.1, 14.61],
    [0.74, -0.44, -0.22, 15.18],
  ].map(([x, y, roll, start]) => {
    const unit = drone();
    scene.add(unit.model);
    return { ...unit, x, y, roll, start };
  });

  function backdrop(aspect, sec) {
    const { start, map, focus } = plates.findLast((p) => p.start <= sec);
    const frameHeight = Math.min(0.88, aspect / 1.28);
    const width = Math.min(1, (aspect / frameHeight) * (9 / 16));
    const height = (width * (16 / 9)) / aspect;
    // Keep the skyline and the director's headdress inside the top matte.
    const crop = start < 11 ? 0.045 : 0.5;
    map.repeat.set(width, height);
    map.offset.set(
      (1 - width) * focus,
      1 - (height * (1 + frameHeight)) / 2 - (1 - height * frameHeight) * crop,
    );
    scene.background = map;
    const dim = 1 - smooth(sec, 17.36, 19.9);
    const shutdown = 1 - smooth(sec, 13.48, 14.81) + smooth(sec, 14.82, 15.12);
    scene.backgroundIntensity =
      start === 0
        ? (0.52 + 0.48 * smooth(sec, 0, 0.86)) * (1 - smooth(sec, 4.67, 4.94))
        : dim * dim * shutdown;

    // Anchor reflected light to the hologram and the scanner on each plate.
    reflection.visible = sec >= 4.94 && sec < 14.82;
    if (reflection.visible) {
      const scan = sec >= 11.41;
      const u = ((scan ? 0.56 : 0.412) - map.offset.x) / width;
      const v = ((scan ? 0.63 : 0.36) - map.offset.y) / height;
      const span = 2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2));
      reflection.position.set((u - 0.5) * span * aspect, (v - 0.5) * span, -1);
      reflection.scale.set(
        (0.68 * span) / height,
        ((scan ? 0.09 : 0.28) * span) / height,
        1,
      );
      reflection.material.color.set(sec >= 9.85 ? 0xff1708 : 0x40caff);
      reflection.material.opacity = scan
        ? shutdown * (0.15 + 0.82 * Math.exp(-Math.abs(sec - 11.81) * 5))
        : 0.2 + 0.09 * Math.sin(sec * 4) + 0.035 * Math.cos(sec * 21);
    }
  }

  const mainIntro = $("signal").querySelector("h2");
  const shock = $("shockwave");
  // Drive the debris from the same media clock so seeking and replay stay in sync.
  const sparks = mainIntro
    ? Array.from({ length: 42 }, (_, i) => {
        const spark = document.createElement("i");
        shock.append(spark);
        const angle = i * 2.4;
        const speed = 29 + 24 * Math.sin(i * 8.4) ** 2;
        return {
          spark,
          dx: speed * Math.cos(angle),
          dy: speed * 0.56 * Math.sin(angle),
          duration: 0.41 + (0.47 * (i % 13)) / 12,
        };
      })
    : [];
  let lastCue;
  function titles(sec) {
    $("signal").style.opacity = 1 - smooth(sec, 4.39, 4.94);
    const cue = captions.find(([start, end]) => sec >= start && sec < end);
    if (cue !== lastCue) {
      $("words").textContent = cue?.[2] ?? "";
      lastCue = cue;
    }
    // The metal strike lands 5.25 seconds into the final effects track.
    const impact = sec - 25.37;
    const title = $("endtitle");
    const fall = T.MathUtils.clamp(1 + impact / 0.3, 0, 1);
    const after = Math.max(0, impact);
    const kick = Math.exp(-after * 10);
    const lift = -112 * (1 - fall * fall) - 5.8 * Math.sin(37 * after) * kick;
    title.style.opacity =
      smooth(fall, 0, 0.35) * (1 - smooth(sec, 28.04, 28.55));
    title.style.transform = `translateY(${lift}vh) scale(${1 + 0.19 * (1 - fall) + 0.078 * kick})`;
    title.style.filter = `blur(${fall < 1 ? 6 * fall : 0}px) brightness(${1 + kick * fall * 1.8})`;
    shock.hidden = impact < 0 || impact > 1;
    if (!shock.hidden) {
      shock.style.setProperty("--blast", Math.exp(-after * 6));
      shock.style.setProperty(
        "--spread",
        0.92 + 1.55 * (1 - Math.exp(-after * 6)),
      );
      for (const { spark, dx, dy, duration } of sparks) {
        const u = Math.min(1, after / duration);
        const travel = 0.36 + u * (2 - u);
        spark.style.opacity = 1 - u * u;
        spark.style.transform = `translate(${dx * travel}vw,${dy * travel + 8 * u * u}vh) rotate(${Math.atan2(dy, dx)}rad) scaleX(${1.3 - u})`;
      }
    }
  }

  return function render(renderer, aspect, sec) {
    // Standalone previews supply their own captions and use the shorter sting timeline.
    if (mainIntro) titles(sec);
    else {
      sec =
        sec < 17.68
          ? (sec * 18.65) / 17.68
          : sec + 0.97 + 0.75 * smooth(sec, 19.04, 20.44);
      $("endtitle").style.opacity = smooth(sec, 22.16, 22.51);
    }
    // Match the letterboxed picture even when the window is taller than it is wide.
    const frameAspect = Math.max(aspect, 1.28);
    cam.aspect = aspect;
    cam.fov = T.MathUtils.radToDeg(
      2 * Math.atan((0.52 * frameAspect) / aspect),
    );
    cam.updateProjectionMatrix();
    // Keep the red-eye reveal in sync with the machine activation.
    if (mainIntro) {
      backdrop(aspect, sec);
      sec -= 3;
    } else {
      backdrop(aspect, sec + Math.min(2.43, sec * 0.61));
    }

    const rush = smooth(sec, 19.34, 20.07),
      expose = smooth(sec, 19.75, 20.05),
      fade = 1 - smooth(sec, 21.82, 22.14),
      shock = Math.exp(-Math.abs(sec - 20.01) * 6);
    key.intensity = (expose * 2.15 + shock * 6) * fade;
    back.intensity = (smooth(sec, 19, 19.99) * 4 + shock * 9) * fade;
    fill.intensity = expose * 0.95 * fade;
    cam.rotation.z = shock * 0.022 * Math.sin(sec * 122);
    cam.position.x = shock * 0.042 * Math.cos(sec * 79);

    units.forEach(({ model, power, x, y, roll, start }, i) => {
      const wake = smooth(sec, start, start + 0.18) * fade;
      model.visible = wake > 0;
      if (!model.visible) return;
      const depth = i
        ? 37 - 19 * smooth(sec, start, 20)
        : (16 -
            4 * smooth(sec, start, 19.34) -
            7.75 * rush -
            2.7 * smooth(sec, 21.05, 22.14)) *
          Math.max(1, 1.55 / frameAspect);
      model.position.set(
        x * depth * 0.51 * frameAspect,
        y * depth * 0.5 * (i ? 1 : 1 - rush) + Math.sin(sec * 1.76 + i) * 0.12,
        -depth,
      );
      model.rotation.set(
        0.072,
        -x * 0.43,
        roll + Math.sin(sec * 1.8 + i) * 0.075,
      );
      power(wake * (i ? 0.76 : 1), expose * fade);
    });
    renderer.render(scene, cam);
  };
}
