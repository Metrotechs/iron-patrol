'use strict';
/* IRON PATROL — physics.js */
// ================================================================
// COLLISION HELPERS
// ================================================================
function collideCircle(p, r, isEnemy){
  p.x=clamp(p.x,-ARENA+r,ARENA-r);
  p.z=clamp(p.z,-ARENA+r,ARENA-r);
  for(const o of obstacles){
    if(!o.alive||!o.block) continue;
    const cx=clamp(p.x,o.x-o.hw,o.x+o.hw);
    const cz=clamp(p.z,o.z-o.hd,o.z+o.hd);
    let dx=p.x-cx, dz=p.z-cz;
    const d2=dx*dx+dz*dz;
    if(d2 < r*r){
      if(d2>1e-9){
        const d=Math.sqrt(d2), push=(r-d)/d;
        p.x+=dx*push; p.z+=dz*push;
      }else{ // center inside box: push out along min axis
        const ex=o.hw-Math.abs(p.x-o.x)+r, ez=o.hd-Math.abs(p.z-o.z)+r;
        if(ex<ez) p.x += (p.x>o.x?ex:-ex); else p.z += (p.z>o.z?ez:-ez);
      }
    }
  }
}
function segmentHitsBox(x0,z0,x1,z1,o){
  let tmin=0,tmax=1; const dx=x1-x0,dz=z1-z0;
  if(Math.abs(dx)<1e-9){ if(x0<o.x-o.hw||x0>o.x+o.hw) return false; }
  else{ let t1=(o.x-o.hw-x0)/dx,t2=(o.x+o.hw-x0)/dx;
    if(t1>t2){const t=t1;t1=t2;t2=t;} tmin=Math.max(tmin,t1); tmax=Math.min(tmax,t2);
    if(tmin>tmax) return false; }
  if(Math.abs(dz)<1e-9){ if(z0<o.z-o.hd||z0>o.z+o.hd) return false; }
  else{ let t1=(o.z-o.hd-z0)/dz,t2=(o.z+o.hd-z0)/dz;
    if(t1>t2){const t=t1;t1=t2;t2=t;} tmin=Math.max(tmin,t1); tmax=Math.min(tmax,t2);
    if(tmin>tmax) return false; }
  return true;
}
function losBlocked(x0,z0,x1,z1){
  for(const o of obstacles){
    if(!o.alive||!o.block) continue;
    if(o.kind==='barrel') continue; // barrels don't block sight
    if(segmentHitsBox(x0,z0,x1,z1,o)) return true;
  }
  return false;
}

