import * as T from "three";
import { watcher } from "./models";
const lines = [
  [
    0.08,
    "Dubai, 2049",
    "We raced into the future, faster than we could control it.",
  ],
  [4.88, "Access granted", "We gave AI the keys to our city."],
  [9.35, "Blackout", "Last night, it turned every machine against us."],
  [
    14.25,
    "Hospital breach",
    "They’re inside the hospital. Get those people out. Now!",
  ],
];
const smooth = T.MathUtils.smoothstep;
export function opening() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(55, 1, 0.05, 90);
  scene.background = new T.Color(0x010205);
  const key = new T.DirectionalLight(0xb3d9ff),
    back = new T.DirectionalLight(0xff1607),
    fill = new T.HemisphereLight(0x6d89b8, 0x2a1229);
  key.position.set(-3, 5, 2);
  back.position.set(1, -1, -2);
  scene.add(key, back, fill);
  const units = [
    [0, 0.49, 0, 15.5],
    [-0.58, 0.37, 0.19, 11.4],
    [0.54, 0.34, -0.18, 12.4],
    [-0.81, -0.32, 0.1, 13.3],
    [0.75, -0.44, -0.22, 14.8],
  ].map(([x, y, roll, start], i) => {
    let m = watcher.clone();
    scene.add(m);
    m.traverse((obj) => {
      if (obj.material) obj.material = obj.material.clone();
    });
    return { m, x, y, roll, start };
  });
  const $ = (id) => document.getElementById(id);
  return function render(renderer, aspect, sec) {
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    const [at, title, words] = lines.findLast((a) => a[0] <= sec) || lines[0];
    const local = sec - at;
    $("headline").textContent = title.slice(
      0,
      Math.max(0, 1 + Math.floor(local / 0.071)),
    );
    $("words").textContent = words.slice(
      0,
      Math.max(0, 1 + Math.floor((local - 0.84) / 0.047)),
    );
    $("signal").style.opacity = 1 - smooth(sec, 17.68, 18.44);
    $("endtitle").style.opacity = smooth(sec, 20.44, 20.79);
    $("intro").style.setProperty("--alert", smooth(sec, 10, 19));
    let hit = smooth(sec, 18.65, 19.04),
      fade = 1 - smooth(sec, 20.16, 20.48),
      shock = Math.exp(-Math.abs(sec - 19.04) * 6);
    key.intensity = (hit * 1.65 + shock * 6) * fade;
    back.intensity = (smooth(sec, 17, 19) * 4 + shock * 9) * fade;
    fill.intensity = hit * 0.84 * fade;
    cam.rotation.z = shock * 0.022 * Math.sin(sec * 122);
    cam.position.x = shock * 0.042 * Math.cos(sec * 79);
    units.forEach(({ m, x, y, roll, start }, i) => {
      let wake = smooth(sec, start, start + 0.22) * fade;
      m.visible = wake > 0;
      if (!m.visible) return;
      let rush = i ? 0 : smooth(sec, 18.51, 19.08);
      let depth = i
        ? 17 - 0.46 * (sec - start)
        : 13 - rush * 9.05 - Math.max(0, sec - 19.08) * 0.53;
      m.position.set(
        x * depth * 0.51 * aspect,
        y * depth * 0.5 * (i ? 1 : 1 - rush) + Math.sin(sec * 1.76 + i) * 0.12,
        -depth,
      );
      m.rotation.set(0.072, -x * 0.43, roll + Math.sin(sec * 1.8 + i) * 0.075);
      m.traverse((o) => {
        if (o.isSprite) o.material.opacity = wake * (0.72 + shock * 0.28);
        if (o.material?.isMeshBasicMaterial)
          o.material.color
            .copy(watcher.children[m.children.indexOf(o)].material.color)
            .multiplyScalar(wake * (i ? 0.62 : 1));
      });
    });
    renderer.render(scene, cam);
  };
}
