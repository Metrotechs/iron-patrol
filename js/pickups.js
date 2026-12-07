'use strict';
/* IRON PATROL — pickups.js */
// ================================================================
// PICKUPS
// ================================================================
const pickGeo=new THREE.BoxGeometry(0.75,0.5,0.75);
const pickMat=new THREE.MeshLambertMaterial({color:0x2f9e44,emissive:0x0c3a16});
function dropPickup(x,z){
  const m=new THREE.Mesh(pickGeo,pickMat);
  m.castShadow=true;
  const cross=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.06,0.16),new THREE.MeshBasicMaterial({color:0xffffff}));
  cross.position.y=0.28; m.add(cross);
  const cross2=cross.clone(); cross2.rotation.y=Math.PI/2; m.add(cross2);
  m.position.set(x,0.45,z);
  scene.add(m);
  pickups.push({mesh:m,x,z,t:rnd(0,TAU)});
}
function updatePickups(dt){
  for(let i=pickups.length-1;i>=0;i--){
    const p=pickups[i];
    p.t+=dt;
    p.mesh.rotation.y+=dt*2;
    p.mesh.position.y=0.45+Math.sin(p.t*3)*0.12;
    if(player.alive && Math.hypot(p.x-player.pos.x,p.z-player.pos.z)<TANK_R+0.6){
      player.hp=Math.min(player.hp+30,player.maxHp);
      state.score+=25;
      sfxPickup();
      burst(p.x,0.5,p.z,10,0x60e07a,4,0.5,'spark',0.6);
      scene.remove(p.mesh);
      pickups.splice(i,1);
    }
  }
}

