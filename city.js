export function city(id) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  c.width = 2400;
  c.height = 1200;
  let s = 283 + id,
    r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rect = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  function line(x, y, X, Y, color, w = 1) {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
  }
  function circle(x, y, d, color, w) {
    g.beginPath();
    g.arc(x, y, d, 0, 7);
    if (w) {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.stroke();
    } else {
      g.fillStyle = color;
      g.fill();
    }
  }
  function grad(y, Y, ...colors) {
    let a = g.createLinearGradient(0, y, 0, Y);
    colors.forEach((v, i) => a.addColorStop(i / (colors.length - 1), v));
    return a;
  }
  const palette = [
    ["#183858", "#797997", "#fc8861", "#ffcf72"],
    ["#123550", "#308daa", "#fdaca4", "#fff2ae"],
    ["#100f34", "#422885", "#aa4787", "#ff7168"],
  ][id];
  rect(0, 0, 2400, 750, grad(0, 740, ...palette));
  let sx = id === 1 ? 1500 : 1530,
    sy = 457;
  let halo = g.createRadialGradient(sx, sy, 60, sx, sy, 650);
  halo.addColorStop(0, "#ffefadcf");
  halo.addColorStop(0.35, "#ff975c55");
  halo.addColorStop(1, "#ff884400");
  rect(0, 0, 2400, 750, halo);
  for (let j = 0; j < 90; j++) {
    let x = r() * 2400,
      y = r() * 490;
    for (let i = 0; i < 23; i++)
      rect(x + r() * 195, y + r() * 15, 5 + r() * 135, r() * 4, "#ffd5ad0c");
  }
  for (let i = 0; i < 450; i++)
    rect(r() * 2400, r() * 380, r() * 2, 1.5, "#ffffff77");
  circle(sx, sy, id === 2 ? 42 : 92, "#fffbd4");
  for (let i = 0; i < 5; i++)
    rect(sx - 100, 490 + i * 14, 200, i + 1, "#ffa25355");
  function tower(x, y, w, h, col, detail) {
    rect(x, y, w, h, col);
    rect(x, y, w * 0.24, h, "#ffae7238");
    rect(x, y, 2, h, "#ffcd87aa");
    rect(x + w * 0.75, y, w * 0.25, h, "#07112744");
    if (!detail) return;
    for (let a = 3; a < w - 2; a += 5) rect(x + a, y, 1, h, "#ffc4a722");
    for (let b = 4; b < h; b += 6) {
      rect(x, y + b, w, 1, "#0b16296b");
      for (let a = 3; a < w - 3; a += 5)
        if (r() < 0.23)
          rect(x + a, y + b, 3, 2, r() < 0.5 ? "#ffd791b0" : "#8adcff99");
    }
  }
  for (let k = 0; k < 3; k++)
    for (let x = -20; x < 2400;) {
      let w = 17 + r() * 65,
        h = 28 + r() * (k == 1 ? 276 : 185);
      if (x > 1160 && x < 1690) h *= 0.5;
      let y = 726 - h,
        col = ["#ab666f", "#474567", "#242d49"][k];
      tower(x + w * 0.2, y - 15, w * 0.6, 18, col, false);
      if (r() < 0.5) {
        line(x + w / 2, y, x + w / 2, y - 48, col, 2);
        circle(x + w / 2, y - 48, 2, "#ff563d");
      }
      tower(x, y, w, h, col, k > 0);
      if (k && r() < 0.45)
        rect(x + 3, y, 2, h, r() < 0.5 ? "#ff885c" : "#58c9fd");
      x += w + r() * 28;
    }
  if (id === 0) {
    let X = 1300;
    line(X, 70, X, 688, "#243043", 4);
    circle(X, 69, 3, "#ff4226");
    for (let i = 0; i < 16; i++) {
      let y = 153 + i * 35,
        w = 6 + i * 5.7,
        x = X - w / 2 + (i % 2 ? 3 : -3);
      tower(x, y, w, 719 - y, "#23304b", true);
      rect(x + w * 0.22, y, 2, 719 - y, "#ffd18a");
      rect(x + w * 0.65, y, 2, 719 - y, "#79c5ed");
      rect(x, y, w, 3, "#f6c189");
    }
    for (let i = 0; i < 5; i++)
      tower(
        X - 78 + i * 33,
        633 - Math.sin(i * 0.8) * 75,
        30,
        100 + Math.sin(i * 0.8) * 75,
        "#162a43",
        true,
      );
  } else if (id === 1) {
    g.fillStyle = "#e5d9c9";
    g.beginPath();
    g.moveTo(1410, 231);
    g.quadraticCurveTo(1165, 442, 1202, 700);
    g.lineTo(1410, 700);
    g.fill();
    for (let i = 0; i < 16; i++) {
      let t = i / 16;
      line(
        1410 - 490 * t + 282 * t * t,
        231 + 422 * t + 47 * t * t,
        1414,
        231 + 422 * t + 47 * t * t,
        "#697690",
        4,
      );
    }
    line(1410, 163, 1410, 704, "#283e58", 14);
    line(1410, 245, 1490, 718, "#364661", 12);
    rect(1350, 307, 128, 21, "#2a4351");
    rect(1190, 703, 330, 25, "#152a3c");
  } else {
    for (let i = 0; i < 62; i++) {
      let a = (i * Math.PI) / 31,
        x = 1350 + 237 * Math.cos(a),
        y = 470 + 237 * Math.sin(a);
      line(1350, 470, x, y, "#fac8ff77", 2);
      circle(x, y, 7, "#fcdeff");
    }
    for (let d of [219, 234]) circle(1350, 470, d, "#ff80dc", 6);
    for (let x of [1260, 1440]) line(1350, 470, x, 735, "#efbaff", 15);
  }
  rect(0, 725, 2400, 12, "#172435");
  for (let i = 0; i < 600; i++)
    rect(r() * 2400, 725 + r() * 8, r() * 10, 3, "#ffcc8abb");
  for (let y = 737; y < 1200; y++) {
    let d = y - 737;
    g.drawImage(
      c,
      (r() - 0.5) * (10 + d * 0.21),
      735 - d,
      2400,
      1,
      0,
      y,
      2400,
      1,
    );
  }
  rect(0, 737, 2400, 470, grad(737, 1200, "#091a3766", "#051228ed"));
  for (let i = 0; i < 8000; i++)
    rect(
      r() * 2400,
      737 + r() * 463,
      r() * 65,
      1 + r() * 2,
      r() < 0.5 ? "#f8c49b22" : "#050a2066",
    );
  return c;
}
