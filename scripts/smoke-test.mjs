import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

const executable = source.replace(/^import .*;.*$/gm, '');
assert.doesNotThrow(() => new Function(executable), 'main.js must parse after bundler imports are removed');

const declaredIds = new Set([
  ...[...source.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]),
  ...[...source.matchAll(/\.id\s*=\s*['"]([^'"]+)['"]/g)].map(m => m[1])
]);
const queriedIds = new Set([...source.matchAll(/\$\(['"]([^'"]+)['"]\)/g)].map(m => m[1]));
const missing = [...queriedIds].filter(id => !declaredIds.has(id));
assert.deepEqual(missing, [], 'Every $() DOM reference must resolve to a declared or dynamically assigned element ID');

const staticButtons = [...source.matchAll(/<button\s+id=["']([^"']+)["']/g)].map(m => m[1]);
const unreferencedButtons = staticButtons.filter(id => !queriedIds.has(id));
assert.deepEqual(unreferencedButtons, [], 'Every static HUD button must be discoverable by the game code');

assert.ok(source.includes('function dropEnemyLoot(enemy)'), 'Enemy eliminations must be able to spawn supply drops');
assert.ok(source.includes('dropEnemyLoot(e);alive--;kills++;'), 'Enemy loot drop must be connected to the elimination flow');
assert.ok(source.includes("head.userData.hitZone='head'"), 'Enemy head mesh must have a head hitbox');
assert.ok(source.includes("body.userData.hitZone='body'"), 'Enemy body mesh must have a body hitbox');
assert.ok(source.includes('function raycastEnemyHit(start,direction,range)'), 'Player shots must use precise enemy mesh raycasts');
assert.ok(source.includes("enemyHit.zone==='head'?2.2"), 'Headshots must apply a distinct damage multiplier');
assert.ok(source.includes("function damageEnemy(e,d,zone='body')"), 'Damage reactions must receive the actual hit zone');
assert.ok(source.includes("e.hitPush=knockback.normalize().multiplyScalar(zone==='head'?3.4"), 'Hits must create zone-sensitive physical stagger');
assert.ok(source.includes("e.g.userData.head.rotation.x"), 'Headshots must trigger a visible head reaction');
assert.ok(source.includes("const hitArm=flinch&&e.hitZone==='limb'"), 'Limb hits must trigger a localized arm reaction');
assert.ok(source.includes('aimPitch=THREE.MathUtils.clamp(-aim.y*.34,-.34,.34)'), 'Vertical aim input must allow players to line up headshots');
assert.ok(source.includes('g.traverse(o=>{if(o.isMesh)o.userData.combatEnemy=enemy;})'), 'Enemy hit meshes must resolve back to their owning enemy');
assert.ok(source.includes('killStreakRewarded=0'), 'Kill streak reward milestones must reset for each new match');
for (const milestone of ['at:2,bonus:20', 'at:4,bonus:40', 'at:6,bonus:70', 'at:9,bonus:120']) {
  assert.ok(source.includes(milestone), 'Missing kill streak milestone: ' + milestone);
}
for (const feature of ['PRONE', 'FIRE', 'RELOAD', 'CROUCH', 'SPRINT', 'PING TARGET', 'QUEST']) {
  assert.ok(source.includes(feature), 'Expected control/feature missing: ' + feature);
}
assert.match(css, /\.actions\s*\{[^}]*overflow-y:auto/s, 'Mobile action tray must remain scrollable');
assert.match(css, /max-height:\s*38vh/, 'Action tray must be height-limited');

console.log('PASS: JavaScript syntax');
console.log('PASS: ' + queriedIds.size + ' DOM references resolve');
console.log('PASS: ' + staticButtons.length + ' static HUD buttons are referenced');
console.log('PASS: key controls and scrollable mobile HUD are present');

// CC0 character asset integration is bundled locally for offline Android play.
assert.match(source,/GLTFLoader/);
assert.match(source,/cloneSkeleton/);
assert.match(source,/shadow-soldier\.glb/);
assert.match(source,/characterMixers\.update|mixer\.update\(dt\)/);


// CC0 3D arena models are loaded from bundled local assets for offline play.
for (const asset of [
  'building-commercial-a.glb',
  'building-commercial-b.glb',
  'building-industrial-a.glb',
  'building-industrial-b.glb',
  'road-crossroad.glb',
  'road-straight.glb'
]) assert.ok(source.includes(asset), 'Missing arena asset integration: ' + asset);
assert.ok(source.includes('function loadArenaModel('), '3D arena models need a common loader');
assert.ok(source.includes('coverObjects.push(collider)'), 'Building models must participate in player collision');
