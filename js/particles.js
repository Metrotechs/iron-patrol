'use strict';
/* IRON PATROL — particles.js */
// ================================================================
// PARTICLES
// ================================================================
const spritePool=[];
function getSprite(){
  for(const s of spritePool) if(!s.visible) return s;
  const mat=new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,fog:false});
  const s=new THREE.Sprite(mat);
  scene.add(s);
  spritePool.push(s);
  return s;
}
function burst(x,z,n,color,speed,life,style,size){
  for(let i=0;i<n;i++){
    const s=getSprite();
    s.visible=true;
    s.material.blending = (style==='fire'||style==='spark')?THREE.AdditiveBlending:THREE.NormalBlending;
    s.material.color.setHex(color);
    s.material.opacity=1;
    const a=rnd(0,TAU), sp=rnd(speed*0.3,speed);
    s.position.set(x+rnd(-0.3,0.3), rnd(0.3, style==='smoke'?1.2:0.8), z+rnd(-0.3,0.3));
    const sz=(size||1)*rnd(0.5,1.2)*(style==='smoke'?rnd(0.8,1.6):1);
    s.scale.set(sz,sz,1);
    particles.push({
      s, style,
      vx:Math.cos(a)*sp, vz:Math.sin(a)*sp,
      vy: style==='smoke'? rnd(0.8,2) : rnd(1,5),
      grav: style==='spark'?-14:(style==='smoke'?0.5:-2),
      life, maxLife:life,
      grow: style==='smoke'? rnd(0.3,0.7) : 0
    });
  }
}
function muzzleFlash(x,z,h,dirSign){
  const s=getSprite();
  s.visible=true;
  s.material.blending=THREE.AdditiveBlending;
  s.material.color.setHex(0xffd77a); s.material.opacity=1;
  s.position.set(x,1.0,z);
  const sz=rnd(1.1,1.6);
  s.scale.set(sz,sz,1);
  particles.push({s,style:'flash',vx:Math.sin(h)*2,vz:Math.cos(h)*2,vy:0,grav:0,life:0.09,maxLife:0.09,grow:6});
}
const blastLights=[];
function blastLight(x,z,intensity){
  let L=null;
  for(const l of blastLights) if(!l.userData.on){L=l;break;}
  if(!L){
    if(blastLights.length>=6) return;
    L=new THREE.PointLight(0xffa040,0,26,2);
    L.userData={on:false,t:0};
    scene.add(L); blastLights.push(L);
  }
  L.position.set(x,2.5,z);
  L.userData.on=true; L.userData.t=0.28; L.userData.i=intensity;
}
function updateParticles(dt){
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.life-=dt;
    if(p.life<=0){ p.s.visible=false; particles.splice(i,1); continue; }
    p.vy+=p.grav*dt;
    p.s.position.x+=p.vx*dt;
    p.s.position.y+=p.vy*dt;
    p.s.position.z+=p.vz*dt;
    if(p.s.position.y<0.05) p.s.position.y=0.05;
    const t=p.life/p.maxLife;
    p.s.material.opacity = p.style==='smoke'? t*0.45 : t;
    if(p.grow) {
      const g=1+p.grow*(1-t);
      p.s.scale.x*=Math.pow(g,dt*3); p.s.scale.y=p.s.scale.x;
    }
  }
  for(const L of blastLights){
    if(L.userData.on){
      L.userData.t-=dt;
      L.intensity=L.userData.i*Math.max(L.userData.t/0.28,0);
      if(L.userData.t<=0){L.userData.on=false;L.intensity=0;}
    }
  }
}

