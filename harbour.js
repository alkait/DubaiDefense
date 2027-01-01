import * as T from "three";
import { assembly, shell } from "./geometry";

function launch(stripe) {
  const boat = new T.Group();
  // The keel, flared gunwales and a pointed bow follow the same stations.
  assembly(
    boat,
    "launch",
    [0, 0, 0],
    ({ add, round, pipe, cylinder, oval }) => {
      const frames = [
        [-3.46, 0.02, 0.02, 0.31],
        [-3.4, 1.01, 0.46, 0.12],
        [-2.44, 1.16, 0.57, 0.19],
        [0.33, 1.23, 0.61, 0.21],
        [1.95, 0.87, 0.53, 0.38],
        [3.21, 0.31, 0.37, 0.64],
        [3.62, 0, 0, 0.85],
      ];
      add(
        0xf1f4f1,
        shell(
          frames.map(([z, w, h, y]) => [z, w, h, -y]),
          0.67,
        ),
        0,
        0,
        0,
        Math.PI / 2,
      );
      for (const j of [-1, 1]) {
        pipe(
          stripe,
          0.098,
          frames.slice(1).map(([z, w, h, y]) => [w * j, y + h * 0.28, z]),
        );
        pipe(
          0x223349,
          0.042,
          frames
            .slice(1)
            .map(([z, w, h, y]) => [w * j * 0.95, y + h * 0.68, z]),
        );
        pipe(0xe2ebea, 0.021, [
          [j, 1.05, 0.95],
          [0.85 * j, 1.21, 1.99],
          [j * 0.45, 1.36, 2.94],
          [0, 1.34, 3.32],
        ]);
        round(0x192638, 0.56 * j, 0.253, -3.63, 0.58, 0.84, 0.63, 0.16);
        round(0x174263, 0.869 * j, 1.56, -0.16, 0.06, 0.61, 1.66, 0.03);
        for (const z of [-0.81, 0.06, 0.85])
          round(0xf9f7ec, 0.902 * j, 1.555, z, 0.054, 0.67, 0.082);
        oval(0xf2f7ff, 0.78 * j, 0.47, 2.05, 0.17, 0.09, 0.26);
      }
      round(0xe8ebe6, 0, 1.12, -0.24, 1.81, 0.74, 2.88, 0.22);
      round(0x254764, 0, 1.59, -0.285, 1.74, 0.64, 2.49, 0.15);
      round(0x1c384d, 0, 1.614, 1.007, 1.65, 0.707, 0.34, 0.12, -0.53);
      round(0xf6f1df, 0, 1.958, -0.31, 2.01, 0.17, 2.92, 0.085);
      cylinder(0x394963, 0, 2.39, -0.8, 0.036, 0.84);
      oval(0xf9ffff, 0, 2.161, -0.12, 0.475, 0.32, 0.5);
      round(stripe, 0, 2.602, -0.84, 0.64, 0.078, 0.096);
    },
  );
  return boat;
}

export function harbour(root, { box, glass, lit, stone, random }) {
  const water = new T.Mesh(
    new T.PlaneGeometry(580, 580),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
      fragmentShader: `uniform float time;
    varying vec3 world;
    float hash(vec2 p){return fract(sin(dot(p,vec2(12.7,67.1)))*1334.53);}
    float noise(vec2 p){
      vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
      return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),mix(hash(i+vec2(0,1)),hash(i+1.),q.x),q.y);
    }
    void main(){
      vec2 p=world.xz;
      float t=time*.68;
      vec3 eye=normalize(cameraPosition-world);
      float n=noise(p*vec2(.38,2.3)+t)+.53*noise(p*vec2(1.,6.)-t*1.25);
      float streak=smoothstep(1.15,1.45,n);
      float sun=pow(max(0.,dot(normalize(-eye.xz),normalize(vec2(.36,-1.)))),62.);
      vec3 sea=mix(vec3(.008,.077,.116),vec3(.021,.29,.345),n*.52);
      sea+=vec3(.14,.35,.4)*streak+sun*vec3(.91,.436,.165)*(.2+streak*3.3);
      gl_FragColor=vec4(sea,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  water.name = "channel";
  water.rotation.x = -Math.PI / 2;
  water.position.y = -1;
  root.add(water);
  // Continuous city blocks beyond both banks of the channel. Each tower
  // sits back from a seawall, a walkway and a two-storey street frontage.
  const deck = 0xc3b6a0,
    concrete = 0x586173;
  const sides = [-1, 1];
  for (const j of sides) {
    box(j * 188, -1.2, 0, 180, 3.2, 560, deck);
    box(j * 98, -0.53, 0, 1, 2.54, 560, concrete);
    box(j * 98, 0.81, 0, 1.28, 0.18, 560, 0xffca87, lit);
    if (j > 0) box(0, -1.2, 184, 196, 3.2, 170, deck);
    else for (const k of sides) box(k * 54.5, -1.2, -204, 87, 3.2, 120, deck);
    const z = j < 0 ? -144 : 99;
    for (const k of sides) {
      const start = j < 0 ? 11 : 0;
      box((k * (98 + start)) / 2, -0.53, z, 98 - start, 2.54, 1, concrete);
      box(
        (k * (98 + start)) / 2,
        0.81,
        z,
        98 - start,
        0.18,
        1.25,
        0xffca87,
        lit,
      );
    }
    // Tie the road into the new bank instead of terminating in a raised slab.
    for (let i = 0; i < 16; i++) {
      const x = j * (12.8 + i * 5.49);
      box(x, 1.65, z + j * 2, 0.12, 2.55, 0.12, 0x324253);
      box(x, 2.96, z + j * 2, 0.26, 0.46, 0.26, 0xffe1af, lit);
      if (i % 2 === 0) box(x, 1.18, z + j * 3.4, 4.3, 1.56, 1.79, 0x2c674b);
    }
    for (let i = -9; i <= 8; i++) {
      box(j * 101, 1.65, i * 11, 0.13, 2.55, 0.13, 0x324253);
      box(j * 101, 2.96, i * 11, 0.26, 0.46, 0.26, 0xffe1af, lit);
      box(j * 102, 1.05, i * 11 + 3, 2, 1.3, 8, 0x396249);
    }
  }
  function tower(x, z, depth) {
    const h = 11 + random() * 34 + depth * 17,
      w = 11 + random() * 6,
      d = 11 + random() * 6;
    const tint = [0xb7cadd, 0x95b5c7, 0xe0cfc8, 0xbcbac8][
      Math.floor(random() * 4)
    ];
    box(x, 2.63, z, 19, 4.6, 19, stone);
    box(x, 2.56, z, 19.12, 2.88, 19.12, 0x94acbb, glass);
    box(x, 5.1, z, 19.47, 0.55, 19.47, deck);
    box(x, 5.34 + h * 0.5, z, w, h, d, tint, glass);
    for (const j of sides) {
      for (const k of sides)
        box(
          x + j * (w * 0.5 - 0.38),
          5.4 + h * 0.5,
          z + k * (d * 0.5 - 0.43),
          0.96,
          h + 0.46,
          1.28,
          stone,
        );
      box(x + j * w * 0.5, 5.4 + h * 0.5, z, 0.24, h, 0.17, 0xffd691, lit);
      box(x, 5.4 + h * 0.5, z + j * d * 0.5, 0.17, h, 0.24, 0xffc688, lit);
    }
    for (let k = 7; k < h; k += 10)
      box(x, 5 + k, z, w + 0.24, 0.36, d + 0.24, stone);
    box(x, 5.69 + h, z, w + 0.44, 0.76, d + 0.52, stone);
    box(x, 6.6 + h, z, w * 0.79, 1.62, d * 0.75, concrete);
    if (random() < 0.48) {
      box(x, h + 10, z, 0.17, 6, 0.17, concrete);
      box(x, h + 13, z, 0.23, 0.25, 0.23, 0xff3816, lit);
    }
  }
  for (const j of sides) {
    for (let i = -6; i <= 4; i++) {
      tower(j * 117, i * 22, 0);
      tower(j * 145, i * 22 + 9, 1);
    }
    for (let i = -4; i <= 4; i++) {
      if (i === 0 && j < 0) continue;
      tower(i * 22, j < 0 ? -162 : 116, 0);
      tower(i * 22 + (j < 0 ? 0 : 6), j < 0 ? -190 : 146, 1);
    }
  }
  const wakes = new T.MeshBasicMaterial({
    transparent: true,
    color: 0xcffcff,
    opacity: 0.52,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const wakeShape = new T.BufferGeometry();
  const triangles = [];
  for (const side of sides)
    for (let i = 0; i < 52; i++) {
      const z = -2 - random() * 11;
      const x = (0.53 - z * 0.24 + random() * 0.77) * side;
      triangles.push(
        x,
        0,
        z,
        x + side * 0.34,
        0,
        z - 0.19,
        x + side * 0.57,
        0,
        z - 0.8 - random(),
      );
    }
  wakeShape.setAttribute(
    "position",
    new T.Float32BufferAttribute(triangles, 3),
  );
  const base = launch(0xbd2a23),
    blue = launch(0x104496);
  const fleet = [
    [46, -105, 23, 15, 0, 1.33],
    [-43, -109, 22, 18, 3.3, 1.04],
    [-81, -1, 6, 61, 1.3, 1.15],
    [81, 0, 6, 58, 2.5, 1.26],
    [-3, 81, 58, 6, 4.9, 1.23],
  ].map(([x, z, rx, rz, phase, scale], i) => {
    const hull = (i % 2 ? base : blue).clone();
    hull.name = "harbour-launch";
    hull.scale.setScalar(scale);
    const foam = new T.Mesh(wakeShape, wakes);
    foam.position.y = 0.051;
    hull.add(foam);
    root.add(hull);
    return { x, z, rx, rz, phase, hull, foam };
  });
  let time = 0;
  return (dt) => {
    time += dt;
    water.material.uniforms.time.value = time;
    for (const { x, z, rx, rz, phase, hull, foam } of fleet) {
      const angle = phase + (time * 4.9) / Math.max(rx, rz);
      hull.position.set(
        x + rx * Math.sin(angle),
        -0.99 + Math.sin(time * 2.25 + phase) * 0.042,
        z + rz * Math.cos(angle),
      );
      hull.rotation.set(
        0.016 * Math.sin(time * 2.37),
        Math.atan2(rx * Math.cos(angle), -rz * Math.sin(angle)),
        0.026 * Math.cos(time * 1.88 + phase),
        "YXZ",
      );
      foam.scale.z = 0.92 + 0.06 * Math.sin(time * 5 + phase);
      foam.position.y = -0.945 - hull.position.y;
    }
  };
}
