import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { promise } from "./navigation";
import { paint } from "./scenery";

const at = promise.length / 2;

// Loop the shackle around the upper steel cable on the west rail.
export function hangPadlock(root) {
  const lock = new T.Group();
  const point = promise.at(at, -3.43);
  lock.position.set(point.x, 0.838, point.z);
  lock.rotation.y = promise.angle + Math.PI / 2;
  root.add(lock);
  const brass = new T.MeshStandardMaterial({
    color: 0xe99c39,
    roughness: 0.4,
    metalness: 0.35,
  });
  const body = new T.Mesh(
    new RoundedBoxGeometry(0.27, 0.19, 0.152, 4, 0.021),
    brass,
  );
  const shackle = new T.CatmullRomCurve3(
    [
      [0, 0.08, 0.047],
      [0, 0.169, 0.047],
      [0, 0.212, 0.037],
      [0, 0.222, 0],
      [0, 0.212, -0.037],
      [0, 0.169, -0.047],
      [0, 0.08, -0.047],
    ].map((p) => new T.Vector3(...p)),
  );
  lock.add(
    body,
    new T.Mesh(
      new T.TubeGeometry(shackle, 36, 0.015, 12, false),
      new T.MeshStandardMaterial({
        color: 0xc5cfd8,
        metalness: 0.42,
        roughness: 0.28,
      }),
    ),
  );
  const enamel = paint(640, 384, (g, w, h) => {
    const wash = g.createLinearGradient(0, 0, w, h);
    wash.addColorStop(0, "#273836");
    wash.addColorStop(0.6, "#0c201f");
    wash.addColorStop(1, "#14494d");
    g.fillStyle = wash;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e4ab63";
    g.lineWidth = 5;
    g.strokeRect(11, 11, w - 22, h - 22);
    g.fillStyle = "#f9be6c";
    g.textAlign = "center";
    g.font = "bold 42px monospace";
    g.fillText("HAMAD   ×   NASSER", 320, 83);
    g.font = "italic bold 106px Georgia";
    g.fillStyle = "#ffe7b6";
    g.fillText("Fridays", 320, 199);
    g.fillText("off.", 320, 307);
    g.fillStyle = "#e4ab63";
    g.fillRect(197, 340, 246, 4);
  });
  const plate = new T.Mesh(
    new T.PlaneGeometry(0.239, 0.146),
    new T.MeshBasicMaterial({ map: enamel }),
  );
  plate.position.z = 0.0765;
  lock.add(plate);
  const stud = new T.Mesh(new T.SphereGeometry(0.004, 10, 8), brass);
  for (const x of [-0.106, 0.106])
    for (const y of [-0.058, 0.058]) {
      const rivet = stud.clone();
      rivet.position.set(x, y, 0.077);
      lock.add(rivet);
    }
}

export function lockShot(cam, f) {
  const eye = promise.at(at + 0.38 - f * 0.29, -2.56 - 0.27 * f);
  const aim = promise.at(at + 0.29 * (1 - f), -3.36);
  cam.position.set(eye.x, 0.93 + f * 0.05, eye.z);
  cam.lookAt(aim.x, 0.92, aim.z);
  cam.fov = 42;
}
