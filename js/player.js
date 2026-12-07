'use strict';
/* IRON PATROL — player.js */
// ---------------- player ----------------
const player = {
  pos:new THREE.Vector3(0,0,0),
  vel:new THREE.Vector3(),
  h:0, aimH:0,
  hp:100, maxHp:100,
  cd:0, cdMax:0.26,
  alive:true,
  deathT:0,
  graceT:0,
  dustT:0,
  mesh:null,
  // armory / firepower
  dmgMul:1,        // global damage multiplier (overcharge, AP tiers)
  cdMul:1,         // global reload multiplier (<1 = faster guns)
  mgT:0,           // coax MG cooldown timer
  mortarT:0,       // mortar barrage cooldown timer
  extras:null      // group of unlocked weapon meshes on the turret
};
function spawnPlayer(){
  const m=makeTank(PLAYER_COLS);
  player.mesh=m.group;
  player.turretMesh=m.turret;
  scene.add(player.mesh);
  // commander bead + white star marker on hull
  const star=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.02,0.5),
    new THREE.MeshBasicMaterial({color:0xdfe8cf}));
  star.position.set(0,0.9,0.6); player.mesh.add(star);
}

// ================================================================
// PLAYER UPDATE
// ================================================================
const tmpV=new THREE.Vector3();
function updatePlayer(dt){
  if(!player.alive){
    player.deathT-=dt;
    return;
  }
  // driving
  const turn=(keys.KeyA||keys.ArrowLeft?1:0)+(keys.KeyD||keys.ArrowRight?-1:0);
  const thr=(keys.KeyW||keys.ArrowUp?1:0)+(keys.KeyS||keys.ArrowDown?-1:0);
  player.h+=turn*2.4*dt;
  const fx=Math.sin(player.h), fz=Math.cos(player.h);
  const accel= thr>0?14:(thr<0?8:0);
  player.vel.x+=fx*accel*thr*dt;
  player.vel.z+=fz*accel*thr*dt;
  // friction
  const fr=Math.pow(0.2,dt);
  player.vel.x*=fr; player.vel.z*=fr;
  // clamp speed
  const sp=Math.hypot(player.vel.x,player.vel.z);
  const maxS=8.2;
  if(sp>maxS){ player.vel.x*=maxS/sp; player.vel.z*=maxS/sp; }
  player.pos.x+=player.vel.x*dt;
  player.pos.z+=player.vel.z*dt;
  collideCircle(player.pos,TANK_R,false);
  // separation from enemies
  for(const e of enemies){
    const dx=player.pos.x-e.x, dz=player.pos.z-e.z;
    const d=Math.hypot(dx,dz), min=TANK_R+TANK_R*e.scale;
    if(d<min&&d>0.001){ player.pos.x+=dx/d*(min-d)*0.6; player.pos.z+=dz/d*(min-d)*0.6; collideCircle(player.pos,TANK_R,false); }
  }
  player.graceT=Math.max(0,player.graceT-dt);

  // turret aim
  computeAim();
  const want=Math.atan2(aimPoint.x-player.pos.x, aimPoint.z-player.pos.z);
  player.aimH=angLerp(player.aimH,want,dt*14);

  // fire — main gun + unlocked armory systems
  player.cd-=dt; player.mgT-=dt; player.mortarT-=dt;
  const trig=firing||keys.Space;
  const hasW=id=>state.loadout.indexOf(id)>=0;
  const h=player.aimH;
  if(trig && player.cd<=0){
    player.cd=player.cdMax*player.cdMul;
    const fX=Math.sin(h), fZ=Math.cos(h);
    const rX=Math.sin(h+Math.PI/2), rZ=Math.cos(h+Math.PI/2);
    const heavy=hasW('heavy');
    const shellDmg=12*player.dmgMul*(heavy?1.8:1);
    // main cannon: 1 shell by default, twin/quad adds parallel barrels
    let offs=[0];
    if(hasW('twin')) offs=[-0.34,0.34];
    if(hasW('quad')) offs=[-0.34,-0.68,0.34,0.68];
    const pierce=hasW('pierce')?3:0;
    for(const off of offs){
      fireBullet(player.pos.x+fX*2.3+rX*off, player.pos.z+fZ*2.3+rZ*off, h+rnd(-0.02,0.02), 34, shellDmg, true,
        {size:heavy?1.5:1, pierce});
    }
    // side blasters: angled shots flanking the main gun
    if(hasW('side')){
      for(const s of [-1,1]){
        const a=h+s*0.3+rnd(-0.03,0.03);
        fireBullet(player.pos.x+fX*2.0+rX*0.85*s, player.pos.z+fZ*2.0+rZ*0.85*s, a, 30, shellDmg*0.7, true, {size:0.85});
      }
    }
    const mx=player.pos.x+fX*2.3, mz=player.pos.z+fZ*2.3;
    muzzleFlash(mx,mz,h);
    burst(mx, mz, 2, 0x8a8f96, 2, 0.5, 'smoke', 0.7);
    sfxShoot();
    if(heavy) state.shake=Math.min(state.shake+0.1,1.2);
    // recoil nudge
    player.vel.x-=Math.sin(player.aimH)*0.6;
    player.vel.z-=Math.cos(player.aimH)*0.6;
  }
  // coax MG: rapid tracer fire on its own timer
  if(hasW('mg') && trig && player.mgT<=0){
    const gat=hasW('gatling');
    player.mgT=(gat?0.06:0.1)*player.cdMul;
    const fX=Math.sin(h), fZ=Math.cos(h);
    const rX=Math.sin(h+Math.PI/2), rZ=Math.cos(h+Math.PI/2);
    fireBullet(player.pos.x+fX*1.9-rX*0.75, player.pos.z+fZ*1.9-rZ*0.75,
      h+rnd(-0.05,0.05), 30, (gat?5:2)*player.dmgMul, true, {size:0.6, color:gat?0xfff2b0:0xffe9a0});
    sfxMG();
  }
  // mortar barrage: lobbed HE shells that blast everything nearby
  if(hasW('mortar') && trig && player.mortarT<=0){
    player.mortarT=2.5*player.cdMul;
    const a=h+rnd(-0.04,0.04);
    fireBullet(player.pos.x+Math.sin(a)*2.2, player.pos.z+Math.cos(a)*2.2, a, 16, 30*player.dmgMul, true,
      {size:2.1, ttl:3.0, color:0xffb347, mortar:true});
    sfxMortar();
  }

  // engine dust
  player.dustT-=dt;
  if(sp>2.5&&player.dustT<=0){
    player.dustT=0.09;
    burst(player.pos.x-fx*1.4,player.pos.z-fz*1.4,1,0x8a8062,1.2,0.5,'smoke',0.8);
  }

  // sync mesh
  player.mesh.position.set(player.pos.x,0,player.pos.z);
  player.mesh.rotation.y=player.h;
  player.turretMesh.rotation.y=player.aimH-player.h;

  // engine audio
  if(AU.engineGain&&AU.ctx&&!AU.muted){
    const f=sp/maxS;
    AU.engineGain.gain.value=lerp(AU.engineGain.gain.value,0.04+f*0.05,dt*8);
    AU.engineOsc.frequency.value=36+f*42;
  }
}

