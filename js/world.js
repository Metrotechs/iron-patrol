'use strict';
/* IRON PATROL — world.js */
let groundMesh=null;
function buildGround(){
  groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(300,300),
    new THREE.MeshLambertMaterial({map:groundTex})
  );
  groundMesh.rotation.x=-Math.PI/2;
  groundMesh.receiveShadow=true;
  worldGroup.add(groundMesh);
}

function addBlocker(x,z,hw,hd,h,kind,mesh,opts={}){
  const o = Object.assign({x,z,hw,hd,h,kind,mesh,block:true,alive:true},opts);
  obstacles.push(o);
  if(mesh) worldGroup.add(mesh);
  return o;
}

function buildWalls(){
  const mat = new THREE.MeshLambertMaterial({color:0xa89a72});
  const dark = new THREE.MeshLambertMaterial({color:0x8f8260});
  const T=2.4, H=2.2, L=ARENA*2+T*2;
  const mk=(w,d,x,z)=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),mat);
    m.position.set(x,H/2,z); m.castShadow=m.receiveShadow=true; worldGroup.add(m);
    // sandbag ridges on top
    const m2=new THREE.Mesh(new THREE.BoxGeometry(w*0.99,0.35,d*0.98),dark);
    m2.position.set(x,H+0.17,z); m2.receiveShadow=true; worldGroup.add(m2);
  };
  mk(L,T, 0,-(ARENA+T/2));
  mk(L,T, 0, (ARENA+T/2));
  mk(T,L, -(ARENA+T/2),0);
  mk(T,L,  (ARENA+T/2),0);
  const seg=ARENA*2+T*2;
  addBlocker(0,-(ARENA+T/2),seg/2,T/2,H,'wall',null,{block:true});
  addBlocker(0, (ARENA+T/2),seg/2,T/2,H,'wall',null,{block:true});
  addBlocker(-(ARENA+T/2),0,T/2,seg/2,H,'wall',null,{block:true});
  addBlocker( (ARENA+T/2),0,T/2,seg/2,H,'wall',null,{block:true});
}

const BUILD_COLS=[0x8d939c,0x9a8f78,0x7d8071,0x96776a,0x6f7683];
const roofMat = new THREE.MeshLambertMaterial({color:0x5f646c});

function placeClear(x,z,r){
  if(Math.abs(x)<7 && Math.abs(z)<7) return false;         // keep spawn clear
  for(const o of obstacles){
    if(Math.abs(x-o.x)<o.hw+r+2 && Math.abs(z-o.z)<o.hd+r+2) return false;
  }
  return true;
}

function buildBuildings(){
  let placed=0, guard=0;
  while(placed<12 && guard++<400){
    const w=rnd(3.2,6.5), d=rnd(3.2,6.5), h=rnd(2.6,4.8);
    const x=rnd(-ARENA+8,ARENA-8), z=rnd(-ARENA+8,ARENA-8);
    if(!placeClear(x,z,Math.max(w,d)/2)) continue;
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
      new THREE.MeshLambertMaterial({color:pick(BUILD_COLS)}));
    mesh.position.set(x,h/2,z); mesh.castShadow=mesh.receiveShadow=true;
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w*0.92,0.25,d*0.92),roofMat);
    roof.position.set(x,h+0.12,z); roof.receiveShadow=true; worldGroup.add(roof);
    addBlocker(x,z,w/2,d/2,h,'building',mesh);
    placed++;
  }
}

function buildRocks(){
  for(let i=0;i<10;i++){
    const s=rnd(0.9,2.1);
    const x=rnd(-ARENA+6,ARENA-6), z=rnd(-ARENA+6,ARENA-6);
    if(!placeClear(x,z,s)) continue;
    const mesh=new THREE.Mesh(
      new THREE.DodecahedronGeometry(s,0),
      new THREE.MeshLambertMaterial({color:0x777d84,flatShading:true}));
    mesh.position.set(x,s*0.55,z);
    mesh.rotation.set(rnd(0,TAU),rnd(0,TAU),0);
    mesh.scale.y=0.65;
    mesh.castShadow=mesh.receiveShadow=true;
    addBlocker(x,z,s*0.85,s*0.85,s,'rock',mesh);
  }
}

const barrelGeo = new THREE.CylinderGeometry(0.55,0.55,1.1,12);
const barrelMat = new THREE.MeshLambertMaterial({color:0xb0432e});
const barrelBand = new THREE.MeshLambertMaterial({color:0xd8d3c2});
function buildBarrels(){
  for(let i=0;i<14;i++){
    const x=rnd(-ARENA+6,ARENA-6), z=rnd(-ARENA+6,ARENA-6);
    if(!placeClear(x,z,1)) continue;
    const grp=new THREE.Group();
    const body=new THREE.Mesh(barrelGeo,barrelMat);
    body.position.y=0.55; body.castShadow=true;
    const band=new THREE.Mesh(new THREE.CylinderGeometry(0.57,0.57,0.16,12),barrelBand);
    band.position.y=0.72;
    grp.add(body); grp.add(band);
    grp.position.set(x,0,z);
    addBlocker(x,z,0.62,0.62,1.1,'barrel',grp,{block:true,barrel:true,hp:1});
  }
}

function buildWorld(){
  buildGround();
  buildWalls();
  buildBuildings();
  buildRocks();
  buildBarrels();
}


