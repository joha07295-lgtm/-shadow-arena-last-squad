import * as THREE from 'three';
import './style.css';

const root=document.querySelector('#root');
root.innerHTML=`
<div class="hud">
 <div class="top"><div class="brand"><span>SHADOW</span> ARENA <small>LAST SQUAD</small></div><div class="stats"><b id="alive">10</b><small>ALIVE</small></div><div class="zone">SAFE ZONE <b id="zone">100%</b></div></div>
 <div class="bars"><div>HP <span id="hp">100</span><i><em id="hpbar"></em></i></div><div>ARMOR <span id="armor">50</span><i><em id="armorbar"></em></i></div><div class="ammo">AMMO <b id="ammo">30</b> / 120</div></div>
 <div class="center-msg" id="message">ELIMINATE THE ENEMY SQUAD</div>
 <div class="bottom"><div class="stick" id="stick"><div class="knob" id="knob"></div></div><div class="actions"><button id="reload">RELOAD</button><button id="sprint">SPRINT</button><button id="fire">FIRE</button></div></div>
 <div class="aimstick" id="aimstick"><div class="aimknob" id="aimknob"></div><small>AIM</small></div><div class="crosshair">+</div><div class="hint">DRAG LEFT TO MOVE · TAP FIRE TO SHOOT</div>
</div>`;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x111a22);scene.fog=new THREE.Fog(0x111a22,28,95);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,200);
const renderer=new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb7d8ff,0x30301e,2));
const sun=new THREE.DirectionalLight(0xffe1b2,2.4);sun.position.set(18,30,12);sun.castShadow=true;scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(110,110),new THREE.MeshStandardMaterial({color:0x354238,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(100,50,0x65745d,0x465346);grid.position.y=.025;scene.add(grid);
function box(x,y,z,sx,sy,sz,color){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshStandardMaterial({color,roughness:.8}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
for(let i=0;i<34;i++){let x=(Math.random()-.5)*82,z=(Math.random()-.5)*82;if(Math.abs(x)<7&&Math.abs(z)<7)continue;let h=1+Math.random()*3;box(x,h/2,z,1.5+Math.random()*3,h,1.5+Math.random()*3,[0x4b514b,0x55594e,0x625744][i%3]);}
const ring=new THREE.Mesh(new THREE.RingGeometry(27.5,28,.9,128),new THREE.MeshBasicMaterial({color:0x45c9ff,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;scene.add(ring);
function fighter(color){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color,roughness:.65});const dark=new THREE.MeshStandardMaterial({color:0x20262b});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.7,4,8),mat);body.position.y=1.15;body.castShadow=true;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),new THREE.MeshStandardMaterial({color:0xc58d65}));head.position.y=1.85;g.add(head);const gun=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.9),dark);gun.position.set(.38,1.35,.4);g.add(gun);scene.add(g);return g;}
const player=fighter(0x2678db);player.position.set(0,0,0);
const enemies=[];for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const g=fighter([0xb84b42,0xc18a35,0x7650a9][i%3]);g.position.set(Math.cos(a)*13,0,Math.sin(a)*13);enemies.push({g,hp:100,alive:true,wait:Math.random()*2});}
const pickups=[];for(let i=0;i<9;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(.55,.55,.55),new THREE.MeshStandardMaterial({color:i%2?0x48d58a:0xe4c84b,emissive:i%2?0x124b2c:0x493b0b}));p.position.set((Math.random()-.5)*42,.5,(Math.random()-.5)*42);scene.add(p);pickups.push(p);}
let hp=100,armor=50,ammo=30,zone=28,alive=9,move={x:0,y:0},aim={x:0,y:0},sprinting=false,gameOver=false,fireCooldown=0,zoneTick=0,firing=false;
const $=id=>document.getElementById(id);
function updateHud(){ $('hp').textContent=hp;$('armor').textContent=armor;$('ammo').textContent=ammo;$('alive').textContent=alive+1;$('zone').textContent=Math.round(zone/28*100)+'%';$('hpbar').style.width=hp+'%';$('armorbar').style.width=armor*2+'%';}
function damageEnemy(e,d){e.hp-=d;if(e.hp<=0&&e.alive){e.alive=false;scene.remove(e.g);alive--;if(alive===0)end(true);updateHud();}}
function end(win){gameOver=true;$('message').textContent=win?'VICTORY — LAST SQUAD!':'ELIMINATED — TRY AGAIN';$('message').classList.add('show');}
function shoot(){if(gameOver||fireCooldown>0)return;if(ammo<=0){$('message').textContent='OUT OF AMMO — RELOAD';return;}ammo--;fireCooldown=.22;let target=null,best=18;for(const e of enemies){if(!e.alive)continue;const d=player.position.distanceTo(e.g.position);if(d<best){const dir=e.g.position.clone().sub(player.position);const forward=new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion);if(forward.dot(dir.normalize())>.45){best=d;target=e;}}}if(target)damageEnemy(target,35);updateHud();}
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();firing=true;shoot();});$('fire').addEventListener('pointerup',()=>firing=false);$('fire').addEventListener('pointercancel',()=>firing=false);$('fire').addEventListener('pointerleave',()=>firing=false);$('reload').onclick=()=>{ammo=30;updateHud();};$('sprint').onpointerdown=()=>sprinting=true;$('sprint').onpointerup=()=>sprinting=false;$('sprint').onpointerleave=()=>sprinting=false;
const stick=$('stick'),knob=$('knob');let active=false,start={x:0,y:0};
stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);const r=stick.getBoundingClientRect();start={x:r.left+r.width/2,y:r.top+r.height/2};});
stick.addEventListener('pointermove',e=>{if(!active)return;let dx=e.clientX-start.x,dy=e.clientY-start.y,len=Math.hypot(dx,dy),k=Math.min(1,len/45);move={x:dx/(len||1)*k,y:dy/(len||1)*k};knob.style.transform=`translate(${move.x*35}px,${move.y*35}px)`;});
function stop(){active=false;move={x:0,y:0};knob.style.transform='translate(0,0)';}stick.addEventListener('pointerup',stop);stick.addEventListener('pointercancel',stop);\nconst aimstick=$('aimstick'),aimknob=$('aimknob');let aimActive=false,aimStart={x:0,y:0};aimstick.addEventListener('pointerdown',e=>{aimActive=true;aimstick.setPointerCapture(e.pointerId);const r=aimstick.getBoundingClientRect();aimStart={x:r.left+r.width/2,y:r.top+r.height/2};});aimstick.addEventListener('pointermove',e=>{if(!aimActive)return;const dx=e.clientX-aimStart.x,dy=e.clientY-aimStart.y,len=Math.hypot(dx,dy),k=Math.min(1,len/34);aim={x:dx/(len||1)*k,y:dy/(len||1)*k};if(len>5)player.rotation.y=Math.atan2(aim.x,-aim.y);aimknob.style.transform=\`translate(\u0024{aim.x*23}px,\u0024{aim.y*23}px)\`;});function stopAim(){aimActive=false;aim={x:0,y:0};aimknob.style.transform='translate(0,0)';}aimstick.addEventListener('pointerup',stopAim);aimstick.addEventListener('pointercancel',stopAim);
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;fireCooldown=Math.max(0,fireCooldown-dt);if(!gameOver){const speed=sprinting?9:5.5;player.position.x+=move.x*speed*dt;player.position.z+=move.y*speed*dt;if(Math.hypot(move.x,move.y)>.1&&!aimActive)player.rotation.y=Math.atan2(move.x,-move.y);player.position.x=THREE.MathUtils.clamp(player.position.x,-45,45);player.position.z=THREE.MathUtils.clamp(player.position.z,-45,45);
for(const e of enemies){if(!e.alive)continue;e.wait-=dt;const dir=player.position.clone().sub(e.g.position);const d=dir.length();if(d>9){dir.normalize();e.g.position.addScaledVector(dir,dt*(1.35+Math.random()*.2));e.g.rotation.y=Math.atan2(dir.x,dir.z);}else{e.g.rotation.y=Math.atan2(-dir.x,-dir.z);}if(d<24&&e.wait<=0){e.wait=1.15+Math.random()*1.1;if(Math.random()>.28){const hit=5+Math.floor(Math.random()*7);if(armor>0)armor=Math.max(0,armor-hit);else hp=Math.max(0,hp-hit);if(hp<=0)end(false);updateHud();}}}
for(let i=pickups.length-1;i>=0;i--){if(player.position.distanceTo(pickups[i].position)<1.5){if(i%2){hp=Math.min(100,hp+25);}else{armor=Math.min(100,armor+25);}scene.remove(pickups[i]);pickups.splice(i,1);updateHud();}}
zoneTick+=dt;if(zoneTick>12){zoneTick=0;zone=Math.max(9,zone-2);ring.scale.set(zone/28,zone/28,1);$('message').textContent='SAFE ZONE IS SHRINKING';setTimeout(()=>{if(!gameOver)$('message').textContent='ELIMINATE THE ENEMY SQUAD';},1800);}
if(Math.hypot(player.position.x,player.position.z)>zone){hp=Math.max(0,hp-10*dt);if(hp<=0)end(false);updateHud();}
}
if(firing)shoot();const forward=new THREE.Vector3(0,0,1).applyQuaternion(player.quaternion);const desired=player.position.clone().add(new THREE.Vector3(0,7,0)).addScaledVector(forward,11);camera.position.lerp(desired,.12);camera.lookAt(player.position.x,1.3,player.position.z);renderer.render(scene,camera);}
requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});updateHud();
