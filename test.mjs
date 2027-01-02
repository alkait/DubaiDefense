import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const brave = "/Applications/Brave Origin.app/Contents/MacOS/Brave Origin";
const b = await chromium.launch({
  ...(existsSync(brave) ? { executablePath: brave } : {}),
  // Keep the media clock running even on hosts without a working audio sink.
  args: ["--enable-unsafe-swiftshader", "--disable-audio-output"],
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
 if(goal!==stage)return goal
 if(scenario==='advance' && !cutaway){
 let dest=enemies.slice().sort((a,b)=>a.m.position.distanceTo(player)-b.m.position.distanceTo(player))[0]?.m.position||world.sites[goal]
 let next=world.clear(player,dest,.84)?dest:world.directions(player,dest)[1]
 yaw=Math.atan2(player.x-next.x,player.z-next.z)
 if(!world.clear(player,dest)||!enemies.length||Math.hypot(player.x-dest.x,player.z-dest.z)>16)keys.add('ArrowUp')
 else keys.delete('ArrowUp')
 if(!enemies.length&&Math.hypot(player.x-dest.x,player.z-dest.z)<1.2)keys.delete('ArrowUp')
 // Keep moving to clear a bystander blocking the line of fire.
 if(target?.civil && enemies.length && !closeEnough){
   yaw+=.84
   keys.add('ArrowUp')
   keys.delete('Space')
 }else if(enemies.length||closeEnough) keys.add('Space'); else keys.delete('Space')
 }
 t+=.04;combat(.04)
 }
 return [mode,goal,hp,player.x,player.z,enemies.length,objectiveTip,people.filter(a=>a.follow&&!a.safe).map(a=>[a.m.position.x,a.m.position.z]),elapsed]
 }
window.exitRun=()=>{
 const stage=goal;
 for(let i=0;i<1550&&mode==="play";i++){
   if(stage!==goal)break
   if(!finished&&!incident&&!cutaway){
     let dest=world.sites[goal]
     const bot=enemies.filter(e=>world.clear(player,e.m.position,.18)).sort((a,b)=>player.distanceTo(a.m.position)-player.distanceTo(b.m.position))[0]
     keys.clear()
     if(bot&&(bot.m.position.distanceTo(player)<16||!goal||goal===7)&&!(zone.visible&&closeEnough)&&goal!==2){
       dest=bot.m.position
       keys.add("Space")
       if(bot.m.position.distanceTo(player)>17&&goal!==7)keys.add("ArrowUp")
     }else{
       if(Math.hypot(dest.x-player.x,dest.z-player.z)>1.25)keys.add("ArrowUp")
       if(closeEnough)keys.add("Space")
     }
     if(goal===7&&bot&&!bot.open){
       dest={x:player.x+(player.x<7?8:-8),z:player.z}
       if(bot.timer>.8||bot.rushing)keys.add("ArrowUp")
       keys.delete("Space")
     }
     const next=world.clear(player,dest,.84)?dest:world.directions(player,dest)[1]
     yaw=Math.atan2(player.x-next.x,player.z-next.z)
   }
   t+=.04;combat(.04)

 }
 return [goal,mode,finished,rescued,casualties,hp]
}
window.combatChanges=()=>{
  deploy()
  const person=people[3]
  const runner=(second?world.runners:evacuees.runners)[0]
  const z=second?-96:58,dir=second?1:-1
  player.set(0,1.76,z)
  yaw=second?Math.PI:0
  cam.position.copy(player)
  cam.rotation.set(0,yaw,0)
  cam.updateMatrixWorld()
  for(const a of civilians)a.m.visible=false
  for(const a of [person,runner]){
    a.m.visible=true
    a.m.position.set(0,0,z+dir*4)
    target=inSights(null)
    if(target!==a)throw Error("Missed civilian directly in sights")
    const before=a.health
    shoot()
    if(a.health>=before||!a.injury)throw Error("No friendly fire reaction")
    if(!a.dead){target=inSights(null);shoot()}
    if(!a.dead||inSights(null))throw Error("Invalid civilian death")
  }
  if(casualties!==1||bystandersLost!==1)throw Error("Civilian counts mixed")
  deploy()
  if(runner.dead||bystandersLost||casualties)throw Error("Casualty on replay")
  if(!second)return true
  for(const [x,z] of [[-117,-15],[-117,3],[71,54]]){
    if(world.blocked(x,z))throw Error("Blocked arcade at "+x+","+z)
  }
  for(const e of enemies)dyn.remove(e.m)
  enemies=[]
  goal=7; player.set(0,1.8,-26)
  bots([[0,-33,4]])
  const e=enemies[0]
  Object.assign(e,{arrived:true,rushing:true})
  e.m.rotation.y=0
  for(let i=0;i<10;i++)combat(.04)
  if(!thrown || hp!==69 || hero.position.y<1 || player.z<-25)throw Error("Bulldozer did not launch player")
  for(let i=0;i<40;i++)combat(.04)
  if(thrown||kneel||hero.position.y||world.blocked(player.x,player.z))throw Error("Invalid landing")
  deploy()
  goal=2
  const dx=-39.1/Math.hypot(39.1,25.1), dz=25.1/Math.hypot(39.1,25.1)
  const run=(s)=>player.set(-34.9+dx*s,1.76,-3+dz*s)
  run(.2)
  world.chaseBridge(player,feedback,()=>{})
  let hits=0
  for(let i=0;i<46;i++){
    run(.2+8.8*.04*i)
    world.update(2,.04,0,player,false,n=>{damage(n);hits++})
  }
  if(hits!==1 || hp!==81)throw Error("Aimed drone strike must hit once")
  for(let i=0;i<8;i++){
    deploy(); goal=i;startIncident()
    for(const seconds of [.9,1.5,1.4])combat(.04,seconds)
    if(!incident || $("failureCaption").textContent!==exit.losses[i])throw Error("Missing Last Exit incident "+i)
  }
  deploy()
  return !incident && hp===100
}
// Exercise both PA paths, timing bonus, cinematic branches and lock aim.
window.storyTest=()=>{
 const check=(ok,msg)=>{ if (!ok) throw Error(msg) };
 const hold=(key,n)=>{keys.add(key);for(let i=0;i<n&&!cutaway;i++)mission(.04);keys.clear()};
 function startAt(stage,x,z){
   deploy();if(introTime!==null) finishIntro();
   for(const e of enemies)dyn.remove(e.m);
   enemies=[];goal=stage;
   player.set(x??world.sites[goal].x,1.8,z??world.sites[goal].z);
   elapsed=17;yaw=Math.PI;wave();
 }
 const cameraBefore=third;
 startAt(3);
 hold("Space",8);mission(.04);
 check(!cutaway && !story.linked,"Early release took the PA");
 for(let i=0;i<6;i++)mission(.04);
 hold("Space",26);mission(.04);
 check(story.linked && cutaway?.stage===3,"PA did not link");
 combat(.04,2.6);
 const e=enemies[0];e.wind=.7;e.victim=people[0];
 target=e;
 e.p={x:w/2,y:h/2,point:e.m.position.clone()};
 shoot();
 check(e.stun===4 && !e.victim && !e.wind,"Stand-down failed");
 const ready=story.nextPulse;
 elapsed+=1;useBroadcast();
 check(story.nextPulse===ready,"Early PA recharge");
 player.set(-44,1.8,74.2);hold("Space",34);mission(.04);
 check(story.surge && cutaway?.stage===4, "Breaker timing");
 combat(.04,2.35);
 check(goal===5 && enemies.length>0 && enemies.every(e=>e.stun===5),"Surge failed");
 check(voice===hamad && message.classList.contains("recording"), "Missing replay");
 startAt(7,4,-18);story.linked=true;
 const boss=enemies[0];useBroadcast();
 check(!boss.open,"Premature PA boss hit");
 boss.arrived=boss.rushing=true;useBroadcast();
 check(!boss.rushing && boss.open===4,"Boss override");
 for(const pov of [false,true]){
   third=pov;startAt(5,40,69);
   for(const e of enemies)dyn.remove(e.m);
   enemies=[];
   for (const a of world.runners) a.m.visible=false;
   for (const bolt of world.bolts) {
     yaw=Math.atan2(player.x-bolt.m.position.x,player.z-bolt.m.position.z);
     combat(.04);
     check(target===bolt,"No lock in camera "+pov);
     if(!pov) {
       const a=people[0], v=a.m.position.clone();
       a.m.position.lerpVectors(player,bolt.m.position,.5);a.m.position.y=0;
       check(inSights(bolt)===a, "Civilian ignored by shutter aim");
       a.m.position.copy(v);
     }
     shoot();check(bolt.broken,"Lock did not break");
   }
   combat(.04);check(cutaway?.stage===5 && goal===6,"Roxy did not open");
 }
 third=cameraBefore;
 const outcomes=new Set();
 for(const linked of [false,true])for(const mask of [0,1,2,3]){
   startAt(7);story.linked=linked;world.linkCamera(linked);
   people[0].dead=mask&1;people[4].dead=mask&2;
   casualties=Number(!!people[0].dead)+Number(!!people[4].dead);
   finishMission();combat(.04,1);
   check(world.reunion.children.length===2-casualties,"Wrong family at pickup");
   check(mask===3 || voice===(mask===2?hamad:nasser),"Wrong speaker at pickup");
   combat(.04,13.3);combat(.04,7);
   check(mode==="result","Missing ending");
   outcomes.add($("afterword").textContent);
 }
 startAt(3);hold("Space",41);
 check(!story.linked && cutaway?.stage===3,"Space did not cut PA");
 deploy();
 check(!story.linked&&!story.surge&&world.bolts.every(b=>!b.broken) && !world.reunion.children.length,"Retry retained story");
 check(outcomes.size===8, "Duplicate ending");
 return outcomes.size;
}
window.lastExitActions=()=>{
 deploy()
 player.set(0,1.8,-66)
 mission(.04)
 const combatOnly=goal===0&&!zone.visible&&enemies.length===4&&Number.isFinite(reachDeadline)
 for(const e of enemies)dyn.remove(e.m)
 enemies=[]
 mission(.04)
 const leak=goal===1&&cutaway?.stage===0
 combat(.04,2.1)
 for(const e of enemies)dyn.remove(e.m)
 enemies=[]
 player.set(-17,1.8,-47)
 for(let i=0;i<20;i++)mission(.04)
 const waits=goal===1&&zone.visible&&interact===0&&Number.isFinite(reachDeadline)
 keys.add("Space")
 for(let i=0;i<24;i++)mission(.04)
 keys.clear()
 for(let i=0;i<21;i++)mission(.04)
 const release=goal===1&&interact===0
 keys.add("Space")
 for(let i=0;i<56;i++)mission(.04)
 const closed=goal===2&&rescued===4&&!zone.visible
 deploy()
 return {combatOnly,leak,waits,release,closed}
}
window.crossingTest=()=>{
 deploy()
 const plan=world.sites.map((s,i)=>{
   const from=i?world.sites[i-1]:player
   world.useReturnBridge(i>=3)
   const path=world.directions(from,s)
   return path.every((n,k)=>!k||world.clear(path[k-1],n,.82))
 })
 goal=2
 wave()
 for(const e of enemies)dyn.remove(e.m)
 enemies=[]
 player.set(-51,1.8,7.35)
 for(let i=0;i<175;i++)combat(.04)
 const fell=!!incident
 deploy()
 return [plan.every(Boolean),fell,!incident&&world.blocked(0,14,.5)&&!world.blocked(-51,7.35),people.length]
}

 window.controls=()=>[yaw,player.x,player.z,delay,keys.size]
 window.hospitalTest=()=>{
   deploy()
   const models=evacuees.root.children.filter(m=>m.isGroup)
   const starts=models.map(m=>m.position.clone())
   const moved=starts.map(()=>false)
   for(let i=0;i<750;i++){
     evacuees.step(.08,player,enemies)
     models.forEach((m,k)=>{
       const {x,z}=m.position
       if(world.blocked(x,z,.37))throw Error("Blocked evacuation route "+k+" at "+x+","+z)
       if(m.position.distanceTo(starts[k])>4)moved[k]=true
     })
   }
   if(models.length<10 || !moved.every(Boolean))throw Error("Stationary evacuees")
   if(!comms || !world.nodes.every(n=>n.next))throw Error("Missing radio or disconnected hospital")
   let seed=5001
   const random=()=> (seed=seed*16807%2147483647)/2147483647
   for(const [i,n] of [3,4,5,5,5,3,4,0].entries()){
     const origin=i?world.sites[i-1]:player, entries=new Set()
     for(let run=0;run<30;run++){
       const rows=approaches(world,i,origin,people,[],undefined,random)
       if(rows.length!==n)throw Error("Short wave "+i)
       if(rows.filter(row=>row[2]===2).length!==Number(i===6))throw Error("Wrong Warden count")
       for(const [x,z] of rows){
         if(world.blocked(x,z,.78)||!world.closest({x,z}).next || Math.hypot(x-origin.x,z-origin.z)<12)
           throw Error("Invalid robot at "+x+","+z)
       }
       if(n)entries.add(rows[0].slice(0,2).map(v=>Math.round(v/4)).join(","))
       const plan=encounterPlan(random)
       if(plan.reduce((count,g)=>count+g.count,0)!==12||plan.some((g,k)=>g.at>=32||(k&&g.at<=plan[k-1].at)))
         throw Error("Invalid reinforcement schedule")
     }
     if(n && entries.size<3)throw Error("Predictable wave "+i)
   }
   deploy()
   return evacuees.root.visible && !wounds.drops.count
 }
 window.robotTest=()=>{
   // Regression for the wall pocket on either side of the backup generator.
   for(const [x,z] of [[-30,-12],[-28,-8.5],[-26,-11]]){
     deploy()
     goal=2; enemies=[]; wave()
     world.update(goal,1,0)
     player.set(x,1.8,z)
     world.route(player)
     protectedUntil=100
     for(const e of enemies)e.aggro=100
     for(let i=0;i<380;i++)advance(.04)
     if(enemies.some((e,i)=>{
       const v=e.m.position
       return world.blocked(v.x,v.z,robotRadius) || Math.hypot(v.x-x,v.z-z)>2.5 ||
         enemies.slice(0,i).some(other=>v.distanceTo(other.m.position)<.7)
     }))return false
   }
   return true
 }
 window.warningTest=()=>{
   deploy()
   const bot=enemies[0]
   enemies=[bot]; player.set(0,1.8,48)
   function warning(z,wait=13){
     voice?.pause()
     message.hidden=true
     elapsed+=wait
     reachDeadline=Infinity
     bot.m.position.set(0,0,z)
     warnOfRobots()
     return message.hidden? null:message.textContent
   }
   const rear=warning(54),cooldown=warning(54,1),next=warning(54),front=warning(45)
   const correct=(group,line)=>proximityCalls[group].some(row=>row[2]===line)
   return !cooldown && correct(0,rear) && correct(0,next) && rear!==next && correct(1,front) && voice===field
 }
 window.spaceTest=()=>{
   for(let i=0;i<tasks.length;i++){
     deploy()
     goal=i;wave()
     const site=world.sites[i]
     player.set(site.x,1.8,site.z)
     keys.add("Space");combat(.04)
     const act=i!==5 && i!==6
     if(charging!==act || (delay>0)===act)throw Error("Unexpected Space action at goal "+i)
   }
   deploy();enemies=[]
   player.z=38
   keys.add("Space")
   for(let i=0;i<55;i++)combat(.04)
   return goal===1 && !keys.has("Space") && delay<=0 && !charging
 }
 window.pursuitTest=()=>{
   function setup(distance){
     deploy()
     keys.clear()
     player.set(4,1.8,54)
     const bot=enemies[0]
     enemies=[bot]
     bot.m.position.set(4,0,54+distance)
     bot.aggro=5
     bot.cd=0
     return bot
   }
   function tick(n){for(let i=0;i<n;i++){t+=.02; combat(.02)}}
   const pursuer=setup(5)
   keys.add("ArrowUp")
   tick(53)
   const gap=pursuer.m.position.z-player.z
   const gained=pursuer.pursuit>0 && gap<3.5 && player.z<46
   tick(45)
   const caught=hp<100
   const attacker=setup(-2.2)
   yaw=Math.PI/2 // Already facing across the line of attack.
   tick(12)
   const committed=!!attacker.line
   keys.add("ArrowUp")
   tick(13)
   const dodged=hp===100 && !attacker.wind && attacker.cd>0
   setup(-2.2)
   tick(25)
   const hit=hp===86
   deploy()
   return {gained,caught,committed,dodged,hit}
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
 const result={warning,interrupted,health:nurse.health,losses:casualties,dead:!!nurse.dead,blood:wounds.drops.count>0}

 deploy()
 result.cleanRetry=wounds.drops.count===0
 return result
 }
 window.check=()=>[mode,selected,third,hp,goal,elapsed,intro.currentTime]
 window.briefingPlaying=()=>voice===briefing&&!briefing.paused&&briefing.currentTime>0
 window.seekIntro=sec=>{intro.currentTime=sec}
 window.ambienceState=()=>[ambience.paused,ambience.muted,ambience.loop,ambience.currentTime]
 window.captionTest=()=>[0,5,8,11.5,13.8].map(briefCaption)
 window.interactionTest=()=>{
   deploy()
   const tick=count=>{for(let i=0;i<count;i++){t+=.04;combat(.04)}}
   enemies=[]
   player.z=38
   keys.add("Space")
   tick(25)
   const halfway=charging && !$("charging").hidden && $("charging").textContent==="50%"
   keys.delete("Space")
   tick(5)
   const stopped= !charging && $("charging").hidden && interact<1
   keys.add("Space")
   tick(40)
   keys.clear()
   const released=goal===1 && cutaway?.stage===0 && people[0].evacuating && !people[0].follow && !charging && voice===power
   enemies=[]
   tick(160)
   const inside=people[0].safe && people[0].m.position.z<1.5 && player.z===38
   goal=3
   wave()
   enemies=[]
   player.set(-17,1.76,-2)
   tick(3)
   const locked=world.blocked(-20,-5) && people.slice(6,10).every(a=>!a.follow && a.m.position.z < -5)
   keys.add("Space")
   tick(51)
   keys.clear()
   enemies=[]
   tick(85)
   const out=world.loungeOpen() && people.slice(6,10).every(a=>a.follow && !a.exiting && a.m.position.z > -5)
   deploy()
   return {halfway,stopped,released,inside,locked,out,reset:!world.loungeOpen() && !charging}
 }
 window.guidanceTest=()=>{
   deploy()
   enemies=[]
   function step(seconds){
     voice?.pause() // Simulate the end of the previous transmission.
     combat(.04,seconds)
     return message.hidden ? null : message.textContent
   }
   step(.1)
   player.z-=4
   step(6)
   const moving=step(3)
   const first=step(5.1)
   const early=step(1)
   const gap=step(4)
   const ten=step(1)
   const tenAudio=voice===objectives&&!voice.paused
   const five=step(5)
   const critical=$("reach").classList.contains("critical")
   player.z=38
   const arrived=step(.1)
   const stopped=!$("reach") && voice.paused
   const alerts=[60,30,10].map(left=>{
     const text=step(missionLimit-elapsed-left)
     return [text,$("clock").textContent,voice===callouts&&!voice.paused]
   })
   step(10)
   return {moving,first,early,gap,ten,tenAudio,five,critical,arrived,stopped,alerts,mode,paused:ambience.paused}
 }
 window.circleTest=()=>{
   const checks=[]
   for(let i=0;i<tasks.length;i++){
     deploy()
     goal=i
     wave()
     enemies=[]
     if(i===5||i===6) {
       checks.push(reachDeadline===Infinity)
       continue
     }
     combat(.04,reachDeadline-15)
     const early=message.textContent.includes(risks[i].lines[0])
     combat(.04,5)
     const urgent=voice===objectives && message.textContent.includes(circleWarnings[recordingSlot()])
     combat(.04,5)
     const final=voice===objectives && message.textContent.includes("Five seconds")
     combat(.04,5)
     const cut=!!incident && mode==="play"
     combat(.04,2.6)
     const response=!$("failureCaption").hidden && $("failureCaption").textContent===risks[i].lines[3]
     combat(.04,2.6)
     checks.push(early && urgent && final && cut && response && mode==="result" && $("outcome").textContent===risks[i].title)
   }
   return checks
 }
 window.recoveryTest=()=>{
   deploy()
   enemies=[]
   damage(68)
   for(let i=0;i<28;i++)combat(.04)
   const braced=!!panting && kneel===braceTime && !gun.visible && !hero.getObjectByName("weapon").visible
   const z=player.z
   keys.add("ArrowUp")
   for(let i=0;i<25;i++)combat(.04)
   const running=!kneel && player.z<z-2 && hero.getObjectByName("weapon").visible
   deploy()
   return {braced,running,reset:!kneel && hp===100}

 }
 window.checkConvoy=()=>{
   const vans=world.root.children.filter(o=>o.name==="evacuation-ambulance")
   const ground=world.root.children.filter(o=>o.isInstancedMesh)
   world.root.updateMatrixWorld(true)
   return vans.map(van=>{
     const box=new T.Box3().setFromObject(van)
     const center=box.getCenter(new T.Vector3())
     const ray=new T.Raycaster(new T.Vector3(center.x,1,center.z),new T.Vector3(0,-1,0))
     return [center.z < -70,ray.intersectObjects(ground)[0]?.point.y >= 0]
   })
 }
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
  await p.waitForFunction(() => check()[6] > 0);
  assert.equal(await p.locator("#headline").textContent(), "Dubai 2049");
  await p.evaluate(() => seekIntro(3.4));
  await p.waitForFunction(() =>
    document
      .querySelector("#words")
      .textContent.includes("stopped taking orders"),
  );
  await p.evaluate(() => seekIntro(5.5));
  await p.waitForFunction(() =>
    document.querySelector("#words").textContent.includes("fatal mistake"),
  );
  await p.evaluate(() => seekIntro(20.3));
  await p.waitForFunction(() =>
    document.querySelector("#words").textContent.includes("last line"),
  );
  await p.evaluate(() => seekIntro(25.8));
  await p.waitForFunction(
    () => document.querySelector("#endtitle").style.opacity === "1",
  );
  await p.waitForSelector("#menu");
  assert.match(await p.locator(".brief h2").textContent(), /American Hospital/);
  assert.equal(await p.locator("#viewmode,.brief p").count(), 0);
  assert.match(await p.locator("#deploy").textContent(), /START/);
  assert.equal(await p.locator("#plan,#legs,#stops").count(), 0);
  const captions = await p.evaluate(() => captionTest());
  assert.match(captions[0], /survivors/);
  assert.match(captions[1], /gold circle/);
  assert.match(captions[2], /Space.*circle.*Space/);
  assert.match(captions[3], /convoy/);
  assert.match(captions[4], /survivors/);
  await p.click("#briefing");
  await p.waitForFunction(() => briefingPlaying());
  await press("Escape");
  await p.waitForFunction(() => check()[0] === "intro" && check()[6] < 1);
  await press("Escape");
  await press("Enter");
  assert.equal((await p.evaluate(() => check()))[0], "menu");
  await press("ArrowRight");
  await p.waitForSelector("#scan", { state: "visible" });
  await p.waitForSelector("#scan", { state: "hidden" });
  await p.screenshot({ path: join(tmpdir(), "maha.jpg") });
  await press("Space");
  await p.waitForSelector("#hud");
  await p.waitForTimeout(240);
  await p.screenshot({ path: join(tmpdir(), "ahnew.jpg") });
  for (const k of ["w", "s", "a", "d", "Enter"]) await p.keyboard.down(k);
  await p.mouse.move(410, 310);
  await p.mouse.down();
  await p.mouse.move(563, 382, { steps: 4 });
  await p.waitForTimeout(110);
  const controls = await p.evaluate(() => window.controls());
  assert.deepEqual(controls.slice(0, 3), [0, 0, 58]);
  assert.ok(controls[3] <= 0 && controls[4] === 0);
  await p.mouse.up();
  for (const k of ["w", "s", "a", "d", "Enter"]) await p.keyboard.up(k);
  await press("v");
  await p.waitForTimeout(500);
  assert.deepEqual((await p.evaluate(() => check())).slice(0, 3), [
    "play",
    1,
    false,
  ]);
  await press("Escape");
  const paused = await p.evaluate(() => check()[5]);
  assert.deepEqual((await p.evaluate(() => ambienceState())).slice(0, 3), [
    true,
    false,
    true,
  ]);
  await p.click("#audio");
  assert.equal(await p.evaluate(() => ambienceState()[1]), true);
  await p.click("#audio");
  assert.equal(await p.evaluate(() => check()[5]), paused);
  await press("Space");
  await p.waitForFunction(() => !ambienceState()[0] && ambienceState()[3] > 0);
  console.log("game over", await p.evaluate(() => exercise("idle")));
  assert.equal(await p.locator("#outcome").textContent(), "Game over");
  assert.deepEqual(await p.evaluate(() => recoveryTest()), {
    braced: true,
    running: true,
    reset: true,
  });
  assert.ok(
    await p.evaluate(() => spaceTest()),
    "Space should never fire in an action circle",
  );
  assert.ok(await p.evaluate(() => hospitalTest()));
  assert.ok(
    await p.evaluate(() => robotTest()),
    "Robots should reach and surround the player",
  );
  assert.ok(
    await p.evaluate(() => warningTest()),
    "Proximity warnings should respect facing, cooldown and variety",
  );
  assert.equal(await p.evaluate(() => combatChanges()), true);
  assert.deepEqual(await p.evaluate(() => interactionTest()), {
    halfway: true,
    stopped: true,
    released: true,
    inside: true,
    locked: true,
    out: true,
    reset: true,
  });
  assert.deepEqual(await p.evaluate(() => circleTest()), Array(8).fill(true));
  const guidance = await p.evaluate(() => guidanceTest());
  assert.equal(guidance.moving, null);
  assert.match(guidance.first, /ambulance/);
  assert.match(guidance.early, /Fuel is leaking/);
  assert.equal(guidance.gap, null);
  assert.match(guidance.ten, /Ten seconds! Get to the ambulance/);
  assert.ok(guidance.tenAudio);
  assert.match(guidance.five, /Five seconds!/);
  assert.ok(guidance.critical);
  assert.ok(guidance.stopped);
  assert.equal(guidance.arrived, null);
  assert.deepEqual(guidance.alerts, [
    ["One minute left. Make it count!", "01:00", true],
    ["Thirty seconds! We're running out of time!", "00:30", true],
    ["Ten seconds! Move!", "00:10", true],
  ]);
  assert.equal(guidance.mode, "result");
  assert.ok(guidance.paused);
  assert.equal(await p.locator("#outcome").textContent(), "Time's up");
  await press("Space");
  await p.waitForFunction(
    () => document.querySelector("#clock").textContent === "04:00",
  );
  await press("v");
  assert.deepEqual((await p.evaluate(() => check())).slice(3, 5), [100, 0]);
  for (let viewIndex = 0; viewIndex < 2; viewIndex++) {
    if (viewIndex) {
      await press("Escape");
      await press("ArrowRight");
      await press("Space");
      await press("v");
    }
    for (let i = 0; i < 8; i++) {
      let state = await p.evaluate(() => exercise("advance"));
      console.log("objective", i + 1, state);
      if (i < 7) assert.equal(state, i + 1);
    }
    assert.equal(await p.locator("#outcome").textContent(), "Hospital secured");
    assert.ok(await p.locator("#nextMission").isVisible());
    assert.deepEqual(await p.evaluate(() => checkConvoy()), [
      [true, true],
      [true, true],
    ]);
  }
  // The completed hospital leads to the second briefing, with an
  // independent retry path and the same defender and camera controls.
  await press("Space");
  await p.waitForSelector("#menu");
  assert.match(await p.locator(".brief h2").textContent(), /Last Exit/);
  assert.equal(await p.locator("#limit").textContent(), "05:00");
  await press("Space");
  await p.waitForFunction(() => document.body.dataset.screen === "play");
  assert.equal(await p.locator("#hud").isVisible(), false);
  await press("Space");
  await p.waitForSelector("#hud");
  assert.equal(await p.evaluate(() => combatChanges()), true);
  assert.equal(await p.evaluate(() => storyTest()), 8);
  assert.deepEqual(await p.evaluate(() => lastExitActions()), {
    combatOnly: true,
    leak: true,
    waits: true,
    release: true,
    closed: true,
  });
  assert.deepEqual(await p.evaluate(() => crossingTest()), [
    true,
    true,
    true,
    8,
  ]);
  for (let stage = 0; stage < 8; stage++) {
    const state = await p.evaluate(() => exitRun());
    console.log("Last Exit", stage + 1, state);
    if (stage < 7) assert.equal(state[0], stage + 1);
    else {
      assert.equal(state[1], "result");
      assert.equal(state[2], true);
      assert.equal(state[3] + state[4], 8);
    }
  }
  assert.equal(await p.locator("#outcome").textContent(), "Last Exit secured");
  await press("Escape");
  await press("ArrowUp");
  assert.equal(await p.locator("#limit").textContent(), "04:00");
  await press("Space");
  const pursuit = await p.evaluate(() => pursuitTest());
  console.log("Pursuit and evasion", pursuit);
  assert.deepEqual(pursuit, {
    gained: true,
    caught: true,
    committed: true,
    dodged: true,
    hit: true,
  });
  const scenario = await p.evaluate(() => rescueTest());
  console.log("Civilian protection", scenario);
  assert.deepEqual(scenario, {
    warning: true,
    interrupted: true,
    health: 0,
    losses: 1,
    dead: true,
    blood: true,
    cleanRetry: true,
  });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
