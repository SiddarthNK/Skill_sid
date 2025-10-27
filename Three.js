// Three.js Spiderman 3D Swinging Starter
// Make sure to include <script src="https://cdn.jsdelivr.net/npm/three@0.153.0/build/three.min.js"></script> in your HTML

let scene, camera, renderer;
let player, webLine;
let buildings = [];
let keys = {};
let velocity = new THREE.Vector3();
let isSwinging = false;
let swingAnchor = null;

init();
animate();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
  camera.position.set(0, 10, 30);

  renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  // Lighting
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(10, 20, 10);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));

  // Player (Spiderman)
  const geometry = new THREE.SphereGeometry(1, 32, 32);
  const material = new THREE.MeshStandardMaterial({color: 0xff2222});
  player = new THREE.Mesh(geometry, material);
  player.position.set(0, 5, 0);
  scene.add(player);

  // Buildings
  for(let i=0;i<10;i++){
    const w = 3 + Math.random()*3;
    const h = 6 + Math.random()*10;
    const d = 3 + Math.random()*3;
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({color: 0x444488});
    const b = new THREE.Mesh(geo, mat);
    b.position.set(i*10, h/2-2, 0);
    scene.add(b);
    buildings.push(b);
  }

  // Web line (initially hidden)
  const webGeo = new THREE.BufferGeometry().setFromPoints([player.position, player.position]);
  const webMat = new THREE.LineBasicMaterial({color: 0xffffff});
  webLine = new THREE.Line(webGeo, webMat);
  scene.add(webLine);

  // Controls
  window.addEventListener('keydown', e => keys[e.code]=true);
  window.addEventListener('keyup', e => keys[e.code]=false);
  window.addEventListener('resize', onWindowResize);
}

function animate() {
  requestAnimationFrame(animate);
  updatePlayer();
  renderer.render(scene, camera);
}

function updatePlayer() {
  // Move forward
  if(keys['ArrowRight'] || keys['KeyD']) player.position.x += 0.2;
  if(keys['ArrowLeft'] || keys['KeyA']) player.position.x -= 0.2;
  // Jump
  if(keys['Space'] && player.position.y <= 1.1) velocity.y = 0.4;

  // Gravity
  velocity.y -= 0.015;
  player.position.y += velocity.y;
  if(player.position.y < 1) { player.position.y = 1; velocity.y = 0; }

  // Web swinging (hold W or Up to shoot web)
  if((keys['ArrowUp'] || keys['KeyW']) && !isSwinging) {
    // Find a building ahead to attach web
    let anchor = null;
    for(const b of buildings){
      if(b.position.x > player.position.x+2 && Math.abs(b.position.y+2 - player.position.y)<10) {
        anchor = new THREE.Vector3(b.position.x, b.position.y+b.geometry.parameters.height/2+2, 0);
        break;
      }
    }
    if(anchor) {
      isSwinging = true;
      swingAnchor = anchor;
      webLine.geometry.setFromPoints([player.position, swingAnchor]);
      webLine.visible = true;
      velocity.y = 0.2;
    }
  }
  // Release web (release W/Up)
  if(!(keys['ArrowUp'] || keys['KeyW']) && isSwinging) {
    isSwinging = false;
    swingAnchor = null;
    webLine.visible = false;
  }
  // If swinging, pull player toward anchor
  if(isSwinging && swingAnchor) {
    const dir = swingAnchor.clone().sub(player.position).normalize();
    player.position.add(dir.multiplyScalar(0.3));
    // Clamp to anchor
    if(player.position.distanceTo(swingAnchor)<1.5) {
      isSwinging = false;
      swingAnchor = null;
      webLine.visible = false;
    } else {
      webLine.geometry.setFromPoints([player.position.clone(), swingAnchor]);
    }
  }

  // Camera follows player
  camera.position.x = player.position.x + 5;
  camera.position.y = player.position.y + 5;
  camera.lookAt(player.position.x, player.position.y, 0);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
