'use strict';
/* IRON PATROL — enemies.js */
// ---------------- enemies ----------------
function spawnEnemy(wave){
  const heavy = wave>=3 && Math.random()<0.25;
  const m=makeTank(heavy?HEAVY_COLS:ENEMY_COLS);
  if(heavy){
    m.group.scale.setScalar(1.3);
    const beacon=new THREE.Mesh(new THREE.SphereGeometry(0.12,8,8),
      new THREE.MeshLambertMaterial({color:0xff3b25,emissive:0x901508}));
    beacon.position.set(0,1.38,-0.4); m.group.add(beacon);
  }
  // find spawn point far from player
  let x=0,z=0,ok=false;
  for(let t=0;t<30 && !ok;t++){
    const side=rndi(0,3);
    const a=rnd(-ARENA+5,ARENA-5);
    if(side===0){x=a;z=-ARENA+4;} else if(side===1){x=a;z=ARENA-4;}
    else if(side===2){x=-ARENA+4;z=a;} else {x=ARENA-4;z=a;}
    if(Math.hypot(x-player.pos.x,z-player.pos.z)>20) ok=true;
  }
  const baseHp=26+wave*5;
  const e={
    x, z, h:rnd(0,TAU), aimH:0,
    vel:new THREE.Vector3(),
    hp: heavy? baseHp*2.6 : baseHp,
    heavy,
    speed: heavy? rnd(2.6,3.2) : rnd(3.4,4.4)+Math.min(wave*0.08,1),
    turn: heavy?1.4:2.1,
    cd:rnd(0.8,2), cdMax: heavy?1.9:rnd(1.3,2.1),
    dmg: heavy?20:11,
    strafe: Math.random()<0.5?-1:1,
    strafeT:rnd(1,3),
    side:rnd(0,TAU), // bias for obstacle steering
    blockT:0,
    dustT:0,
    mesh:m.group, turret:m.turret, scale:heavy?1.3:1,
    dead:false
  };
  e.maxHp=e.hp;
  m.group.position.set(x,0,z);
  scene.add(m.group);
  enemies.push(e);
  // spawn puff
  burst(x,z,8,0x9aa27a,3,0.5,'smoke');
}

// ================================================================
// ENEMY UPDATE
// ================================================================
function updateEnemies(dt){
  for(const e of enemies){
    if(e.dead) continue;
    const dx=player.pos.x-e.x, dz=player.pos.z-e.z;
    const dist=Math.hypot(dx,dz);
    let dirX=0,dirZ=0;
    if(player.alive){
      const nx=dx/(dist||1), nz=dz/(dist||1);
      if(dist>16){ dirX=nx; dirZ=nz; }
      else if(dist<9){ dirX=-nx; dirZ=-nz; }
      else { dirX=-nz*e.strafe; dirZ=nx*e.strafe; }
      // separation
      for(const o of enemies){
        if(o===e||o.dead) continue;
        const ox=e.x-o.x, oz=e.z-o.z;
        const od=Math.hypot(ox,oz), min=TANK_R*2*e.scale;
        if(od<min&&od>0.01){ dirX+=ox/od*1.2; dirZ+=oz/od*1.2; }
      }
    }
    // obstacle avoidance probe
    const probeX=e.x+Math.sin(e.h)*2.6, probeZ=e.z+Math.cos(e.h)*2.6;
    let blocked=false;
    for(const o of obstacles){
      if(!o.alive||!o.block) continue;
      if(probeX>o.x-o.hw-TANK_R*0.5&&probeX<o.x+o.hw+TANK_R*0.5&&
         probeZ>o.z-o.hd-TANK_R*0.5&&probeZ<o.z+o.hd+TANK_R*0.5){ blocked=true; break; }
    }
    if(blocked||Math.abs(probeX)>ARENA-2||Math.abs(probeZ)>ARENA-2){
      e.blockT+=dt;
      if(e.blockT>1.1){ e.blockT=0; e.side=rnd(0,TAU); }
      const s=(e.side>Math.PI? 1:-1);
      const pa=e.h+s*1.4;
      dirX=Math.sin(pa); dirZ=Math.cos(pa);
    }else e.blockT=0;
    // strafe flip
    e.strafeT-=dt;
    if(e.strafeT<=0){ e.strafeT=rnd(1.5,3.5); if(Math.random()<0.5) e.strafe*=-1; }
    // steer
    const dl=Math.hypot(dirX,dirZ);
    if(dl>0.05){
      const want=Math.atan2(dirX,dirZ);
      e.h+=clamp(angDiff(e.h,want),-e.turn*dt,e.turn*dt);
      const fx=Math.sin(e.h), fz=Math.cos(e.h);
      e.vel.x=lerp(e.vel.x,fx*e.speed,dt*3);
      e.vel.z=lerp(e.vel.z,fz*e.speed,dt*3);
    }else{
      e.vel.x*=Math.pow(0.01,dt); e.vel.z*=Math.pow(0.01,dt);
    }
    e.x+=e.vel.x*dt; e.z+=e.vel.z*dt;
    const probe={x:e.x,z:e.z};
    collideCircle(probe,TANK_R*e.scale,true);
    e.x=probe.x; e.z=probe.z;

    // aim + fire
    if(player.alive){
      const wantAim=Math.atan2(dx,dz)+rnd(-0.05,0.05);
      e.aimH=angLerp(e.aimH,wantAim,dt*5);
      e.cd-=dt;
      if(e.cd<=0 && dist<34 && Math.abs(angDiff(e.h,e.aimH))<0.5 && !losBlocked(e.x,e.z,player.pos.x,player.pos.z)){
        e.cd=e.cdMax*rnd(0.85,1.25);
        const h=e.aimH+rnd(-0.045,0.045);
        const mx=e.x+Math.sin(h)*2.4*e.scale, mz=e.z+Math.cos(h)*2.4*e.scale;
        fireBullet(mx,mz,h,24,e.dmg,false);
        muzzleFlash(mx,mz,h);
        sfxEShoot();
      }
    }
    // dust
    const es=Math.hypot(e.vel.x,e.vel.z);
    e.dustT-=dt;
    if(es>2&&e.dustT<=0){
      e.dustT=0.12;
      burst(e.x-Math.sin(e.h)*1.4,e.z-Math.cos(e.h)*1.4,1,0x8a8062,1,0.4,'smoke',0.7*e.scale);
    }
    // sync
    e.mesh.position.set(e.x,0,e.z);
    e.mesh.rotation.y=e.h;
    e.turret.rotation.y=e.aimH-e.h;
  }
}

