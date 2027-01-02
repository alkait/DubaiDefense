import { hangPadlock } from "./padlock";
import { finish, coat } from "./materials";
import * as T from "three";
import { diagonal, promise } from "./navigation";
import footprint from "./footprint.json";
import { assembly } from "../geometry";

export function lake(kit) {
  const { root, box, post, lit, beam, pool, sign, random, bulb } = kit;
  const shape = new T.Shape(
    [
      [-240, -210],
      [235, -210],
      [235, 196],
      [-240, 196],
    ].map(([x, z]) => new T.Vector2(x, -z)),
  );
  const edge = footprint.lake.map(([x, z]) => new T.Vector2(x, -z));
  shape.holes.push(new T.Path(edge));
  const base = new T.Mesh(
    new T.ShapeGeometry(shape),
    Object.assign(finish("paving"), { color: new T.Color(0xbeac96) }),
  );
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.015;
  root.add(base);
  const water = new T.Mesh(
    new T.ShapeGeometry(new T.Shape(edge)),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
      fragmentShader: `uniform float time;varying vec3 pos;
    float hash(vec2 p){return fract(sin(dot(p,vec2(37.47,14.21)))*22341.73);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    void main(){
      vec2 p=pos.xz; vec3 dir=normalize(pos-cameraPosition);
      vec2 along=normalize(dir.xz);
      vec2 q=vec2(dot(p,vec2(along.y,-along.x)),length(pos-cameraPosition));
      float n=noise(vec2(p.x*.97,q.y*6.)+time*.7)+.55*noise(p*vec2(1.3,4.)-time*.8);
      vec2 uv=along*40.+p*.17+(n-.75)*.95;
      float bands=pow(noise(uv*.8),5.)*smoothstep(.53,1.28,n);
      vec3 col=mix(vec3(.002,.024,.057),vec3(.009,.095,.12),n*.54);
      col+=mix(vec3(1.,.31,.042),vec3(.1,.48,1.),smoothstep(.57,.72,noise(uv*.14)))*bands*2.85;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.83;
  root.add(water);
  for (let i = 1; i < footprint.lake.length; i++) {
    const [x, z] = footprint.lake[i - 1],
      [u, v] = footprint.lake[i];
    const a = Math.atan2(z - v, u - x),
      w = Math.hypot(u - x, v - z);
    box(
      (x + u) / 2,
      -0.64,
      (z + v) / 2,
      w + 0.17,
      1.26,
      0.48,
      0x614949,
      undefined,
      a,
    );
    box(
      (x + u) / 2,
      -0.08,
      (z + v) / 2,
      w + 0.09,
      0.049,
      0.52,
      0xffb153,
      lit,
      a,
    );
    if (
      [diagonal, promise].some(
        (b) => Math.abs(b.across((x + u) / 2, (z + v) / 2)) < 6,
      )
    )
      continue;
    post(x, 0.58, z, 0.12, 1.16, 0x2b2321);
    bulb(x, 1.19, z, 0.119);
    for (const y of [0.45, 1.03]) beam([x, y, z], [u, y, v], 0.064, 0x452c25);
  }
  hangPadlock(root);
  const falling = [];
  for (const b of [diagonal, promise]) {
    const count = 15,
      len = b.length / count;
    const slab = new T.Group();
    assembly(
      slab,
      "boardwalk",
      [0, 0, 0],
      ({ round }) => {
        round(0x362322, 0, -0.245, 0, 7, 0.31, len + 0.02);
        for (let k = 0; k < 9; k++)
          round(
            k % 2 ? 0xaa7152 : 0xb98256,
            0,
            -0.05,
            ((k - 4) * len) / 9,
            7,
            0.114,
            len / 9 - 0.013,
            0.012,
          );
        for (const j of [-1, 1]) {
          round(0x251920, j * 3.43, 0.57, -len / 2, 0.103, 1.26, 0.11);
          round(0x694632, j * 3.43, 1.25, 0, 0.19, 0.114, len + 0.04);
          for (let k = 0; k < 5; k++)
            round(
              0x302427,
              j * 3.43,
              0.21 + k * 0.201,
              0,
              0.033,
              0.033,
              len + 0.03,
            );
          for (let k = 0; k < 11; k++) {
            const y = 0.39 + random() * 0.53,
              z = (random() - 0.5) * len,
              angle = random();
            // Leave room on the rail for the engraved lock at mid-span.
            if (b === promise && j < 0 && Math.abs(z) < 0.28) continue;
            round(
              [0xcd9d49, 0xb14234, 0x287885, 0xe4c284][k % 4],
              j * 3.4,
              y,
              z,
              0.14,
              0.18,
              0.119,
              0.018,
              angle,
            );
          }
        }
      },
      coat("wood"),
    );
    for (const j of [-1, 1]) {
      const strip = new T.Mesh(
        new T.BoxGeometry(0.088, 0.061, len),
        new T.MeshBasicMaterial({ color: 0xffbd6c }),
      );
      strip.position.set(j * 3.35, 0.12, 0);
      slab.add(strip);
    }
    for (let i = 0; i < count; i++) {
      const s = len * (i + 0.5),
        p = b.at(s);
      const section = slab.clone();
      section.position.set(p.x, 0, p.z);
      section.rotation.y = b.angle;
      root.add(section);
      if (b === diagonal) falling.push({ section, s });
      if (i % 4 === 0) pool(p.x, p.z, 7);
    }
  }
  // Windmill and the low, timber-framed restaurant pergolas at The Yard.
  const x = -35,
    z = -19;
  kit.wall(x, z, 5, 5);
  for (const j of [-1, 1]) {
    for (const k of [-1, 1])
      beam(
        [x + j * 2.6, 0, z + k * 2.6],
        [x + j * 0.6, 13, z + k * 0.6],
        0.24,
        0xaa7a43,
      );
    for (let i = 0; i < 4; i++) {
      const w = 2.6 - i * 0.5;
      beam(
        [x + j * w, i * 3, z + w],
        [x - j * (w - 0.5), 3 + i * 3, z + w - 0.5],
        0.115,
        0x996235,
      );
      beam(
        [x + w, i * 3, z + j * w],
        [x + w - 0.5, 3 + i * 3, z - j * (w - 0.5)],
        0.12,
        0x996235,
      );
    }
  }
  // Send water up along the two edges of each sinking deck panel.
  const droplets = Array.from({ length: 128 }, (_, i) => ({
    side: i % 2 ? 1 : -1,
    along: random() * 3 - 1.5,
    delay: 0.17 + random() * 0.31,
    lift: 3 + 6 * random(),
    speed: 1 + 5 * random(),
  }));
  const sprayGeo = new T.BufferGeometry();
  const positions = new T.BufferAttribute(
    new Float32Array(falling.length * droplets.length * 3),
    3,
  );
  sprayGeo.setAttribute("position", positions);
  const spray = new T.Points(
    sprayGeo,
    new T.PointsMaterial({
      color: 0xc7f1ff,
      size: 0.112,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  spray.frustumCulled = false;
  root.add(spray);
  const rotor = new T.Group();
  root.add(rotor);
  rotor.position.set(x, 13, z + 1.3);
  assembly(rotor, "windmill", [0, 0, 0], ({ round, cylinder, ring }) => {
    cylinder(0xaa3126, 0, 0, 0, 0.62, 0.8, "z");
    ring(0xd2b681, 0, 0, 0, 3.48, 0.075);
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI) / 9;
      round(
        0xe3ba81,
        Math.cos(a) * 2.6,
        Math.sin(a) * 2.6,
        0,
        3.9,
        0.59,
        0.088,
        0.025,
        0.45,
        0,
        a,
      );
    }
  });
  for (const x of [-13, 29]) {
    const z = x < 0 ? -23 : -56;
    for (let i = -2; i <= 2; i++)
      for (const side of [-1, 1])
        post(x + 3 * i, 2.2, z + side * 3.1, 0.23, 4.45, 0x70452a);
    for (let i = -12; i <= 12; i++)
      box(x + i * 0.58, 4.61, z, 0.24, 0.22, 7.5, 0x794724);
    for (const j of [-1, 1]) box(x, 4.37, z + j * 3, 14.3, 0.34, 0.3, 0x9b6d3f);
    kit.string([x - 6, z + 3], [x + 6, z + 3], 4.28);
    box(x, 1.03, z, 10, 2, 3.5, 0x82452b);
    kit.wall(x, z, 10, 3.5);
    sign(
      x,
      3,
      z + 2.98,
      7,
      0.99,
      x < 0 ? "THE   YARD" : "LAKESIDE",
      0,
      "#12403f",
    );
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(360, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 p;void main(){vec3 d=normalize(p);float m=distance(d,normalize(vec3(-.41,.32,1.)));
    vec3 c=mix(vec3(.148,.084,.18),vec3(.004,.008,.05),smoothstep(-.05,.44,d.y));
    c+=vec3(.51,.68,1.)*(.007/(m+.006)+1.-smoothstep(.039,.04,m));
    c+=step(.998,fract(sin(dot(floor(d*430.),vec3(3.72,17.62,57.01)))*4321.75))*.42;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`,
    }),
  );
  root.add(sky);
  return {
    sky,
    hit(s, j, time) {
      const panel = falling[Math.floor((s / diagonal.length) * falling.length)];
      if (panel) {
        panel.damage = 1;
        panel.side = j;
        panel.at = time;
      }
    },
    repair() {
      for (const panel of falling) panel.damage = panel.side = 0;
    },
    animate(time, gone) {
      rotor.rotation.z = time * 0.32;
      water.material.uniforms.time.value = time;
      let num = 0;
      for (const panel of falling) {
        const { section, s } = panel;

        if (panel.damage)
          panel.damage = 0.28 + 0.72 * Math.exp(-(time - panel.at) * 4);
        const tilt = (panel.damage || 0) * (panel.side || 0);
        const f = Math.max(0, (gone - s) / 5);
        section.visible = f < 1.5;
        section.position.y = -5 * f * f - 0.12 * Math.abs(tilt);
        section.rotation.x = f * 0.84;
        section.rotation.z = Math.sin(s) * f * 0.5 - tilt * 0.216;
        section.children[panel.side === 1 ? 2 : 1].visible = !panel.damage;
        if (!panel.damage) section.children[2].visible = true;
        if (f < 0.17 || f > 2) continue;
        for (const d of droplets) {
          const age = f - d.delay;
          const y = -0.83 + d.lift * age - 7.4 * age * age;
          if (y < -0.83) continue;
          const p = diagonal.at(s + d.along, d.side * (3 + age * d.speed));
          positions.setXYZ(num++, p.x, y, p.z);
        }
      }
      spray.visible = num > 0;
      sprayGeo.setDrawRange(0, num);
      if (num) positions.needsUpdate = true;
    },
  };
}
