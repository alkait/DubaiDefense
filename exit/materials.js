import * as T from "three";
import { paint } from "./scenery";

// Meter-scaled surfaces work on merged geometry and on differently sized instances.
const surfaces = {};
export function finish(type = "enamel") {
  if (surfaces[type]) return surfaces[type];
  let seed = 417;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wood = type === "wood",
    road = type === "road",
    brick = type === "paving",
    metal = type === "steel";
  const map = paint(512, 512, (g) => {
    const data = g.createImageData(512, 512);
    for (let i = 0; i < data.data.length; i += 4) {
      const x = (i >> 2) % 512,
        y = i >> 11;
      const vein =
        y +
        2 * Math.sin(x * 0.0368 + y * 0.05) +
        Math.sin(x * 0.0123 + y * 0.3) * 4;
      const grit = road ? 77 : wood ? 35 : brick ? 30 : metal ? 12 : 17;
      let intensity =
        244 -
        grit * rng() +
        (wood
          ? Math.sin(vein * 2) * 15 + Math.sin(vein * 0.7) * 19
          : metal
            ? 9 * Math.cos(y * 2.2)
            : 0);
      if (brick) {
        const row = y >> 5;
        const col = (x + 32 * (row % 2)) % 64;
        intensity +=
          13 * Math.cos(row * 7.1 + Math.floor((x + 32 * (row % 2)) / 64) * 35);
        if (y % 32 <= 1 || col < 2) intensity -= 82;
        else if (y % 32 == 2 || col === 2) intensity += 30;
      }
      if (wood && y % 64 < 3) intensity -= 92;
      data.data.set(
        [intensity, intensity, intensity, 255].map((x) => Math.min(255, x)),
        i,
      );
    }
    g.putImageData(data, 0, 0);
    for (let n = 0; n < (road ? 950 : 120); n++) {
      let x = rng() * 512,
        y = rng() * 512;
      g.fillStyle = rng() > 0.55 ? "#00000029" : "#ffffff6a";
      g.fillRect(
        x,
        y,
        wood || metal ? rng() * 83 : 1 + rng() * 3,
        0.3 + rng() * 2,
      );
    }
    if (road)
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        let x = rng() * 512,
          y = rng() * 512;
        g.moveTo(x, y);
        for (let k = 0; k < 18; k++)
          g.lineTo((x += rng() * 9 - 3), (y += rng() * 7));
        g.strokeStyle = "#19171a44";
        g.lineWidth = 1.4;
        g.stroke();
      }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const mat = new T.MeshStandardMaterial({
    map,
    roughness: metal ? 0.34 : wood ? 0.8 : 0.91,
    metalness: metal ? 0.34 : 0.04,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
  vec3 localP=position;
  #ifdef USE_INSTANCING
  localP*=vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  #endif
  vec3 N=abs(normal);
  vMapUv=(N.y>max(N.x,N.z)?localP.xz:(N.x>N.z?localP.zy:localP.xy))*${road ? ".16" : brick ? ".32" : ".63"};
  `,
    );
  };
  mat.customProgramCacheKey = () => type;
  return (surfaces[type] = mat);
}
export function coat(type) {
  const mat = finish(type).clone();
  mat.onBeforeCompile = finish(type).onBeforeCompile;
  mat.customProgramCacheKey = () => type + "Color";
  mat.vertexColors = true;
  return mat;
}
export function decal(
  parent,
  x,
  y,
  z,
  w,
  h,
  map,
  a = Math.PI / 2,
  light = true,
) {
  const C = light ? T.MeshBasicMaterial : T.MeshLambertMaterial;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new C({ map, alphaTest: 0.17, transparent: true, depthWrite: false }),
  );
  mesh.rotation.y = a;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
