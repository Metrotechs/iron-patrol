'use strict';
/* IRON PATROL — scene.js */
// ================================================================
// RENDERER / SCENE
// ================================================================
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x262c38);
scene.fog = new THREE.Fog(0x262c38, 70, 170);

const camera = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, 0.1, 400);
const CAM_OFF = new THREE.Vector3(0, 40, 17);
const camTarget = new THREE.Vector3();
camera.position.set(CAM_OFF.x, CAM_OFF.y, CAM_OFF.z);
camera.lookAt(0,0,0);

const hemi = new THREE.HemisphereLight(0x8fa3c8, 0x3a3f2e, 0.75);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe8c0, 1.15);
sun.position.set(45,70,25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-75; sun.shadow.camera.right=75;
sun.shadow.camera.top=75; sun.shadow.camera.bottom=-75;
sun.shadow.camera.near=10; sun.shadow.camera.far=220;
sun.shadow.bias=-0.0006;
scene.add(sun);

addEventListener('resize', ()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});

