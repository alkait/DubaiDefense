import * as T from "three";

// Each flame column is rooted at a real opening in the vehicle. Small-scale
// turbulence runs upward faster than the broad roll of the plume.
const bytes = Uint8Array.from({ length: 256 * 256 }, () => Math.random() * 256);
const turbulence = new T.DataTexture(bytes, 256, 256, T.RedFormat);
turbulence.wrapS = turbulence.wrapT = T.RepeatWrapping;
turbulence.magFilter = turbulence.minFilter = T.LinearFilter;
turbulence.needsUpdate = true;

function plume(smoke, seeds, uniforms) {
  const quad = new T.PlaneGeometry(1, 1);
  const geo = new T.InstancedBufferGeometry();
  geo.index = quad.index;
  geo.attributes = quad.attributes;
  geo.setAttribute(
    "vent",
    new T.InstancedBufferAttribute(new Float32Array(seeds.flat()), 4),
  );
  geo.instanceCount = seeds.length;
  const mat = new T.ShaderMaterial({
    uniforms,
    defines: smoke ? { SMOKE: 1 } : {},
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time, burst, heat, since;
      attribute vec4 vent;
      varying vec2 p;
      varying float id, strength;
      void main(){
        id=vent.w;
        vec3 base=vent.xyz;
        float ignite = smoothstep(id*.036-.19,id*.036+.21,since);
        strength= id<2. ? heat : ignite;
        p=uv;
        #ifdef SMOKE
          float age=fract(id*.618+time*.315);
          float rise=age*min(14.,2.+max(0.,since)*8.);
          base+=vec3(.16*rise+.36*sin(time+id),rise,.16*rise);
          float width=(2.35+age*5.6)*(.64+.5*heat)+1.6*burst;
          vec2 size=vec2(width,width*.95);
          strength*=smoothstep(0.,.19,age)*(1.-smoothstep(.62,1.,age));
        #else
          float w=(1.7+.53*sin(id*5.6))*(.68+heat*.48)+burst*4.;
          float h=(2.6+.86*cos(id*2.)+.42*sin(time*6.+id*3.))*(.23+strength)+burst*5.;
          base.y+=h*.413;
          vec2 size=vec2(w,h);
          strength=max(strength,burst);
        #endif
        vec4 mv=modelViewMatrix*vec4(base,1.);
        mv.xy+=position.xy*size;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform float time,burst;
      uniform sampler2D field;
      varying vec2 p;
      varying float id,strength;
      float n(vec2 q){return texture2D(field,q/256.).r;}
      float fbm(vec2 q){return .5*n(q)+.26*n(q*2.1)+.15*n(q*4.28)+.09*n(q*9.1);}
      void main(){
        if(strength<.002)discard;
        vec2 q=vec2(p.x*2.-1.,p.y);
        #ifdef SMOKE
          vec2 pos=(p-.5)*2.;
          vec2 sampleAt=pos*3.2+vec2(id*21.,id-time*.72);
          float v=fbm(sampleAt+fbm(sampleAt*.65+time*.34)*2.);
          float cloud=smoothstep(.02,.64,1.-length(pos)+(v-.6)*1.3);
          vec3 color=mix(vec3(.043,.046,.064),vec3(.32,.29,.27),v*v);
          gl_FragColor=vec4(color+vec3(.3,.1,.02)*burst,strength*cloud*.79*(1.-smoothstep(.78,1.,length(pos))));
        #else
          vec2 uv=vec2(q.x*2.7+17.1*id,p.y*4.86-time*3.7+id);
          q.x-=p.y*.17+.56*(fbm(uv*.43)-.5);
          float flame=fbm(uv+vec2(fbm(uv*1.15+time)*1.68,0.));
          float fuel=1.1-q.y*1.12-abs(q.x)*(.65+q.y*.5)+(flame-.5)*1.52;
          float fade=smoothstep(0.,.16,p.y)*(1.-smoothstep(.75,1.,p.y))*(1.-smoothstep(.56,1.,abs(p.x*2.-1.)));
          vec3 color=mix(vec3(.74,.062,.004),vec3(1.,.42,.024),smoothstep(.14,.6,fuel));
          color=mix(color,vec3(1.,.98,.67),smoothstep(.49,1.,fuel+burst*.29));
          gl_FragColor=vec4(color,fade*strength*smoothstep(.03,.42,fuel));
        #endif
      }`,
  });
  const m = new T.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = smoke ? 2 : 3;
  return m;
}

export function vehicleFire(
  { set, disposables, finishes, updates },
  vehicle,
  at,
  side,
  leak,
) {
  const fire = new T.Group();
  fire.position.copy(vehicle.position);
  set.add(fire);
  const flash = new T.PointLight(0xff8423, 0, 15);
  flash.position.set(2 * side, 1.66, 1.7);
  fire.add(flash);
  const uniforms = {
    time: { value: 0 },
    since: { value: 0 },
    burst: { value: 0 },
    heat: { value: 0 },
    field: { value: turbulence },
  };
  const vents = [
    [1.66, 0.18, 1.48, 0],
    [1.39, 0.28, 2.28, 1],
    [1.69, 1.1, 0.7, 2],
    [1.68, 1.91, -0.4, 3],
    [0.65, 0.77, 3.69, 4],
    [-0.75, 1.95, 3.63, 5],
    [-1.66, 1, 1.36, 6],
    [1.51, 0.33, -1.56, 7],
    [1.31, 1.82, -2.2, 8],
    [0.9, 2.87, 0.35, 9],
    [0.48, 2.98, 2.8, 10],
    [-0.66, 3.08, 1.41, 11],
    [-1.48, 0.5, -1.49, 12],
    [0.18, 1.26, -3.3, 13],
  ];
  const smoke = plume(
    true,
    Array.from({ length: 18 }, (_, i) => [
      0.8 * Math.cos(i * 7),
      2.85,
      1.35 + Math.sin(i * 2.4),
      i,
    ]),
    uniforms,
  );
  const flames = plume(false, vents, uniforms);
  for (const mesh of [smoke, flames]) {
    fire.add(mesh);
    disposables.push(mesh.material, mesh.geometry);
  }
  const paint = new Map();
  vehicle.traverse((m) => {
    if (m.isMesh && !m.material.transparent)
      paint.set(m.material, m.material.color.clone());
  });
  const door = vehicle.getObjectByName("sliding-door");
  const home = door.position.clone();
  const latch = vehicle.getObjectByName("door-latch");
  const visible = latch.visible;
  finishes.push(() => {
    for (const [mat, color] of paint) mat.color.copy(color);
    door.position.copy(home);
    door.rotation.set(0, 0, 0);
    latch.visible = visible;
  });

  const fragments = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial(),
    152,
  );
  fragments.frustumCulled = false;
  fire.add(fragments);
  disposables.push(fragments, fragments.geometry, fragments.material);
  const m = new T.Object3D();
  const sparks = Array.from({ length: fragments.count }, (_, i) => {
    const speed = 2 + Math.random() * 9,
      a = i * 2.4;
    const glass = i < 34;
    fragments.setColorAt(
      i,
      new T.Color(
        glass ? (i % 3 ? 0x263042 : 0xaecac9) : i % 3 ? 0xffcc58 : 0xff5918,
      ),
    );
    return {
      vx: Math.cos(a) * speed,
      vz: Math.sin(a) * speed,
      vy: 3 + Math.random() * 9,
      glass,
      seed: Math.random(),
    };
  });
  updates.push((t) => {
    const dt = t - at;
    const u = Math.max(0, dt),
      burst = dt < 0 ? 0 : Math.exp(-u * 4.38);
    const heat = dt < 0 ? (leak ? 0.29 + 0.41 * t : 0) : 1;
    uniforms.heat.value = heat;
    uniforms.time.value = t;
    uniforms.since.value = dt;
    uniforms.burst.value = burst;
    const kick = Math.exp(-u * 4.8) * Math.sin(u * 14);
    vehicle.rotation.z =
      side * (0.16 * kick + 0.036 * T.MathUtils.smoothstep(u, 0.22, 0.66));
    vehicle.position.y = Math.max(0, 0.42 * kick);
    flash.intensity =
      heat * (86 + Math.sin(t * 24) * 19 + Math.sin(t * 47) * 10) +
      burst * 1780;
    for (const [mat, color] of paint)
      mat.color
        .copy(color)
        .multiplyScalar(1 - 0.899 * T.MathUtils.smoothstep(u, 0.08, 1.7));
    if (dt >= 0) {
      latch.visible = false;
      const f = Math.min(1, u / 0.83);
      door.position.set(
        home.x + 3.89 * f,
        home.y + 2.48 * f - 4.04 * f * f,
        home.z + 1.9 * f,
      );
      door.rotation.set(0, -f * 0.72, -f * Math.PI * 0.5, "YXZ");
    }
    fragments.visible = dt >= 0;
    if (dt < 0) return;
    sparks.forEach(({ vx, vy, vz, glass, seed }, i) => {
      const lift = !glass && i > 96;
      const age = lift ? (u + seed * 2) % 1.65 : u;
      const y = lift ? age * 4.8 : 1.78 + vy * age - 8.32 * age * age;
      const flight = Math.min(age, (vy + Math.sqrt(vy * vy + 59.24)) / 16.64);
      m.position.set(
        (lift ? 0.12 : 1) * flight * vx + 1,
        Math.max(0.064, y),
        1.53 + flight * vz * (lift ? 0.15 : 1),
      );
      if (glass) {
        m.rotation.set(flight * vx, flight * vy, flight * vz);
        m.scale.set(0.078 + seed * 0.19, 0.052, 0.043 + seed * 0.083);
      } else {
        m.rotation.set(
          lift ? 0 : Math.atan2(vz, vy - 16.64 * age),
          0,
          lift ? 0.23 : -Math.atan2(vx, vy - 16.64 * age),
        );
        const size = y < 0.05 ? 0 : 0.018 + seed * 0.019;
        m.scale.set(size, size * (lift ? 2.4 : 8.2), size);
      }
      m.updateMatrix();
      fragments.setMatrixAt(i, m.matrix);
    });
    fragments.instanceMatrix.needsUpdate = true;
  });
}

// Fuel-fed fires shared by the destructible vehicles at Last Exit.
export function fuelFire() {
  const group = new T.Group();
  const uniforms = {
    time: { value: 0 },
    since: { value: 0 },
    burst: { value: 0 },
    heat: { value: 1 },
    field: { value: turbulence },
  };
  for (const smoke of [true, false]) {
    const vents = Array.from({ length: 15 }, (_, i) => [
      ((i % 3) - 1) * 1.32,
      smoke ? 2.6 : 0.22 + (i % 2) * 1.7,
      Math.sin(i * 7) * 3.2,
      i,
    ]);
    group.add(plume(smoke, vents, uniforms));
  }
  group.visible = false;
  return {
    group,
    animate(age) {
      group.visible = age >= 0;
      uniforms.time.value = uniforms.since.value = age;
      uniforms.burst.value = Math.exp(-Math.max(age, 0) * 3.45);
    },
  };
}
