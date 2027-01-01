import { MathUtils } from "three";
import { pose } from "./actors";

const smooth = MathUtils.smoothstep;
export const closingStart = 2.3,
  closingLength = 16.75;

function salute(model, time, hand, turn) {
  pose(model, time, 0);
  const weapon = model.getObjectByName("weapon");
  if (weapon) weapon.visible = false;
  const neck = model.getObjectByName("neck");
  neck.rotation.y = turn;
  const response = hand > 0 ? time - 1.16 : time;
  const lift =
    smooth(response, 0.28, 1.26) * (1 - smooth(response, 3.25, 4.65));
  neck.rotation.x += 0.21 * Math.sin(Math.PI * smooth(response, 0.88, 2.06));
  for (const j of [-1, 1]) {
    const arm = model.getObjectByName("arm" + j),
      elbow = model.getObjectByName("elbow" + j);
    const up = hand === j ? lift : 0;
    arm.rotation.x = -0.11 - 0.63 * up;
    arm.rotation.z = j * (0.18 - 0.27 * up);
    elbow.rotation.x = -0.16 - 1.97 * up;
    elbow.rotation.z = -j * 0.97 * up;
  }
}
function dispatchSignal(g, x, y, w, t) {
  const size = Math.min(w * 0.57, 420);
  for (let i = -32; i <= 32; i++) {
    const peak = Math.exp(-0.019 * (i - 23 * Math.sin(t * 2.7)) ** 2);
    const height = 1.6 + (3 + peak * 19) * Math.abs(Math.sin(i * 57.3 + t * 8));
    g.fillStyle = peak > 0.17 ? "#ffbd67" : "#65cddb";
    g.fillRect(
      x + (i * size) / 65,
      y - height,
      Math.max(2, size / 140),
      height * 2,
    );
  }
}
export function victoryFrame({
  g,
  cam,
  hero,
  medic,
  time,
  rescued,
  lostFamily,
}) {
  const { width: w, height: h } = g.canvas;
  const narrow = cam.aspect < 1;
  const transition = 4.95,
    dispatch = 9.78;
  const conversation = time >= transition && time < dispatch;
  hero.visible = medic.visible = conversation;
  g.save();
  g.clearRect(0, 0, w, h);
  g.textAlign = "center";
  g.textBaseline = "middle";
  function write(text, y, size, color, font, limit = 0.9) {
    g.fillStyle = color;
    g.font = font.replace("SIZE", size + "px");
    g.fillText(text, w / 2, h * y, w * limit);
  }
  const label = '600 SIZE "IBM Plex Mono"';
  const headline = 'italic 800 SIZE "Barlow Condensed"';
  const caption = "600 SIZE Arial";
  const small = Math.min(h * 0.024, w * 0.032);
  const big = Math.min(h * 0.093, w * 0.093);
  let line = "";
  if (time < transition) {
    const d = time;
    cam.fov = narrow ? 78 : 57;
    cam.position.set(0, 5.55 + d * 0.96, -38 - d * d * 1.16);
    cam.lookAt(0, 1.25, -61 - d * d * 1.58);
    if (d > closingStart + 0.1) line = "The convoy’s clear. We’re safe.";
  } else if (conversation) {
    const a = time - transition,
      pan = smooth(a, 0, 5);
    hero.position.set(-0.72, 0, 35.1);
    hero.rotation.set(0, 0.92, 0);
    medic.position.set(0.72, 0, 35.07);
    medic.rotation.set(0, -0.91, 0);
    salute(hero, a, 1, 0.38);
    salute(medic, a, -1, -0.36);
    cam.fov = 39;
    cam.position.set(
      -0.38 + pan * 0.77,
      1.46 + 0.06 * pan,
      35.15 + Math.max(3.15 - 0.82 * pan, 3.21 / cam.aspect),
    );
    cam.lookAt(0, 1.39, 35.15);
    // Cut to the defender as they acknowledge the medic.
    if (a > 2.09) {
      cam.fov = narrow ? 48 : 34;
      cam.position.set(0.37, 1.635, 36.42 - 0.22 * pan);
      cam.lookAt(-0.53, 1.568, 35.1);
    }
    if (a < 3.38 && !lostFamily)
      line = "Those families are together tonight because of you.";
    if (a >= 3.64) line = "Thank you.";
  } else {
    const a = time - dispatch;
    cam.fov = 51;
    cam.position.set(4 + a, 14 + a * 0.58, -53 - a * 2.3);
    cam.lookAt(0, 16, -135);
    g.fillStyle = "#020b19c5";
    g.fillRect(0, 0, w, h);
    dispatchSignal(g, w / 2, h * 0.34, w, a);
    write("DISPATCH    /    NEXT MISSION", 0.425, small, "#85e7ec", label);
    write("DISTRESS SIGNAL", 0.52, big, "#fff", headline);
    write(
      "TRACING SOURCE" + ".".repeat(1 + (Math.floor(a * 3) % 3)),
      0.626,
      small,
      "#ffb350",
      label,
    );
    line =
      a < 3.18
        ? "Dispatch is picking up another distress call."
        : "Stand by while we trace the signal.";
  }
  cam.updateProjectionMatrix();
  const fade = g.createLinearGradient(0, h * 0.6, 0, h);
  fade.addColorStop(0, "#03091500");
  fade.addColorStop(0.81, "#020a17ed");
  g.fillStyle = fade;
  g.fillRect(0, h * 0.6, w, h * 0.4);
  g.fillStyle = "#030915";
  g.fillRect(0, 0, w, h * 0.055);
  g.fillRect(0, h * 0.945, w, h * 0.055);
  if (time < transition) {
    write(
      "AMERICAN HOSPITAL    /    " + rescued + " RESCUED",
      0.709,
      small,
      "#ffc56c",
      label,
    );
    write("EVACUATION COMPLETE", 0.79, big, "white", headline);
  } else if (conversation) {
    write("AMERICAN HOSPITAL    /    MEDIC", 0.813, small, "#ffbe69", label);
  }
  if (line)
    write(line, 0.886, Math.min(w * 0.037, h * 0.033), "white", caption, 0.91);
  g.textAlign = "right";
  g.fillStyle = "#e7edfaba";
  g.font = "600 " + Math.max(10, small * 0.71) + 'px "IBM Plex Mono"';
  g.fillText("SKIP   ESC", w * 0.965, h * 0.972);
  g.fillStyle =
    "rgba(3,8,16," +
    Math.max(
      0,
      1 - Math.abs(time - transition) * 4.6,
      1 - Math.abs(time - dispatch) * 3.8,
      smooth(time, 16.16, closingLength),
    ) +
    ")";
  g.fillRect(0, 0, w, h);
  g.restore();
}
