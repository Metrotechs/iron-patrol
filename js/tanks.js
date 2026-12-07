'use strict';
/* IRON PATROL — tanks.js */
// ================================================================
// TANKS
// ================================================================
function makeTank(colors){
  // model faces local +Z. heading h => forward = (sin h, 0, cos h)
  const g=new THREE.Group();
  const hullMat=new THREE.MeshLambertMaterial({color:colors.hull});
  const darkMat=new THREE.MeshLambertMaterial({color:colors.dark});
  const trackMat=new THREE.MeshLambertMaterial({color:0x2c2c30});

  const hull=new THREE.Mesh(new THREE.BoxGeometry(1.85,0.5,2.6),hullMat);
  hull.position.y=0.62; hull.castShadow=true; g.add(hull);

  const nose=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.34,0.7),hullMat);
  nose.position.set(0,0.55,1.55); nose.castShadow=true; g.add(nose);

  for(const s of [-1,1]){
    const tr=new THREE.Mesh(new THREE.BoxGeometry(0.52,0.56,2.95),trackMat);
    tr.position.set(s*1.05,0.42,0); tr.castShadow=true; g.add(tr);
    // track detail blocks
    for(let i=-2;i<=2;i++){
      const t2=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.1,0.18),darkMat);
      t2.position.set(s*1.05,0.73,i*0.6); g.add(t2);
    }
  }

  const turret=new THREE.Group();
  turret.position.set(0,1.05,-0.15);
  const dome=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.7,0.42,10),darkMat);
  dome.castShadow=true; turret.add(dome);
  const mantlet=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.3,0.4),darkMat);
  mantlet.position.set(0,0,0.6); turret.add(mantlet);
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,1.7,8),trackMat);
  barrel.rotation.x=Math.PI/2;
  barrel.position.set(0,0.02,1.45); barrel.castShadow=true; turret.add(barrel);
  const muzzleBrake=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,0.24,8),trackMat);
  muzzleBrake.rotation.x=Math.PI/2; muzzleBrake.position.set(0,0.02,2.2); turret.add(muzzleBrake);
  g.add(turret);

  return {group:g, turret, barrel, muzzleTip:muzzleBrake};
}

const PLAYER_COLS={hull:0x4f6b3a, dark:0x3b5230};
const ENEMY_COLS ={hull:0x7c5240, dark:0x5c3c2e};
const HEAVY_COLS ={hull:0x5a5f6d, dark:0x42464f};

