import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const brave = "/Applications/Brave Origin.app/Contents/MacOS/Brave Origin";
const b = await chromium.launch({
  ...(existsSync(brave) ? { executablePath: brave } : {}),
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1120, height: 690 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.log(m.text().slice(0, 200));
      errors.push(m.text());
    }
  });
  // Exercise actual combat and movement with a test-only controller.
  await p.route("**/main.js*", async (route) => {
    let response = await route.fetch();
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        `
 window.exercise=(scenario)=>{
 const stage=goal
 for(let i=0;i<3500&&mode==='play';i++){
 if(scenario==='advance'){
 if(goal!==stage)return goal
 let dest=enemies.slice().sort((a,b)=>a.m.position.distanceTo(player)-b.m.position.distanceTo(player))[0]?.m.position||world.sites[goal]
 let next=world.clear(player,dest,.84)?dest:world.directions(player,dest)[1]
 yaw=Math.atan2(player.x-next.x,player.z-next.z)
 if(!world.clear(player,dest)||!enemies.length||Math.hypot(player.x-dest.x,player.z-dest.z)>16)keys.add('ArrowUp')
 else keys.delete('ArrowUp')
 if(!enemies.length&&Math.hypot(player.x-dest.x,player.z-dest.z)<1.2)keys.delete('ArrowUp')
 keys.add('Enter');fire=!!enemies.length
 }
 t+=.04;combat(.04)
 }
 return [mode,goal,hp,player.x,player.z,enemies.length,objectiveTip,people.filter(a=>a.follow&&!a.safe).map(a=>[a.m.position.x,a.m.position.z]),elapsed]
 }
 window.rescueTest=()=>{
 deploy()
 cam.position.copy(player);cam.rotation.set(0,0,0);cam.updateMatrixWorld();world.route(player)
 const nurse=people[3],bot=enemies[0]
 enemies=[bot]
 function resetDistance(){
   nurse.m.position.set(1.4,0,45)
   bot.m.position.set(0,0,45)
   bot.cd=bot.aggro=0
 }
 function tick(count){for(let i=0;i<count;i++){t+=.04;advance(.04)}}
 resetDistance()
 tick(10)
 const warning=bot.victim===nurse && bot.wind>0
 target=bot
 bot.p=aimAt(bot.m.position,1.6)
 shoot()
 tick(16)
 const interrupted=nurse.health===3&&!bot.wind&&!bot.victim&&bot.aggro>0
 for(let i=0;i<3;i++){
   resetDistance()
   tick(23)
   if(i<2)tick(54)
 }
 tick(30)
 const result={warning,interrupted,health:nurse.health,losses:casualties,dead:!!nurse.dead}
 deploy()
 return result
 }
 window.check=()=>[mode,selected,third,hp,goal,elapsed,intro.currentTime]
 `,
    });
  });
  await p.goto("http://127.0.0.1:5173/");
  const press = (k) => p.keyboard.press(k);
  await p.waitForFunction(() => window.check !== undefined, null, {
    timeout: 5500,
  });
  assert.equal((await p.evaluate(() => check()))[0], "intro");
  await p.waitForTimeout(280);
  if (await p.isVisible("#enable")) await press("Space");
  await p.waitForTimeout(600);
  assert.ok((await p.evaluate(() => check()))[6] > 0);
  await press("Enter");
  await press("ArrowRight");
  await p.waitForTimeout(200);
  await p.screenshot({ path: "/tmp/maha.jpg" });
  await press("Enter");
  await p.waitForSelector("#hud");
  await p.waitForTimeout(240);
  await p.screenshot({ path: "/tmp/ahnew.jpg" });
  await press("v");
  await p.waitForTimeout(500);
  assert.deepEqual((await p.evaluate(() => check())).slice(0, 3), [
    "play",
    1,
    false,
  ]);
  await press("Escape");
  await press("Enter");
  console.log("game over", await p.evaluate(() => exercise("idle")));
  assert.equal(await p.locator("#outcome").textContent(), "Game over");
  await press("Enter");
  await press("v");
  assert.deepEqual((await p.evaluate(() => check())).slice(3, 5), [100, 0]);
  for (let viewIndex = 0; viewIndex < 2; viewIndex++) {
    if (viewIndex) {
      await press("Escape");
      await press("ArrowRight");
      await press("v");
      await press("Enter");
    }
    for (let i = 0; i < 9; i++) {
      let state = await p.evaluate(() => exercise("advance"));
      console.log("objective", i + 1, state);
      if (i < 8) assert.equal(state, i + 1);
    }
    assert.equal(await p.locator("#outcome").textContent(), "Hospital secured");
  }
  const scenario = await p.evaluate(() => rescueTest());
  console.log("Civilian protection", scenario);
  assert.deepEqual(scenario, {
    warning: true,
    interrupted: true,
    health: 0,
    losses: 1,
    dead: true,
  });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
