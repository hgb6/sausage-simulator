
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 20, 65);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xffffff, 0x665544, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(10, 20, 10);
sun.castShadow = true;
scene.add(sun);

// FLOOR
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0xc9ad83 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// WALLS
function wall(x, y, z, sx, sy, sz, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    new THREE.MeshStandardMaterial({ color })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  scene.add(mesh);
}

wall(0, 5, -20, 40, 10, 1, 0xe6dfcf);
wall(-20, 5, 0, 1, 10, 40, 0xe6dfcf);
wall(20, 5, 0, 1, 10, 40, 0xe6dfcf);

// SAUSAGE PLAYER
const player = new THREE.Group();
scene.add(player);

const sausage = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.55, 1.4, 8, 16),
  new THREE.MeshStandardMaterial({
    color: 0xb94b20,
    roughness: 0.35
  })
);

sausage.rotation.z = Math.PI / 2;
sausage.castShadow = true;
player.add(sausage);

// EYES
function createEye(x) {
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xffffff })
  );
  eye.position.set(x, 0.25, 0.4);
  player.add(eye);

  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x111111 })
  );
  pupil.position.set(x, 0.27, 0.49);
  player.add(pupil);
}

createEye(-0.25);
createEye(0.25);

player.position.set(0, 1, 0);

// CHEF
const chef = new THREE.Group();
scene.add(chef);

const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.8, 1.5, 6, 12),
  new THREE.MeshStandardMaterial({ color: 0xffffff })
);
body.position.y = 1.5;
chef.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.65, 20, 20),
  new THREE.MeshStandardMaterial({ color: 0xffc99c })
);
head.position.y = 3;
chef.add(head);

const hat = new THREE.Mesh(
  new THREE.CylinderGeometry(0.45, 0.65, 0.8, 16),
  new THREE.MeshStandardMaterial({ color: 0xffffff })
);
hat.position.y = 3.8;
chef.add(hat);

chef.position.set(8, 0, -8);

// FORKS
const obstacles = [];

function makeFork(x, z) {
  const group = new THREE.Group();

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 1.7),
    new THREE.MeshStandardMaterial({
      color: 0x888888,
      metalness: 0.8
    })
  );
  group.add(handle);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.18, 0.25),
    new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      metalness: 0.9
    })
  );
  head.position.y = 0.9;
  group.add(head);

  group.position.set(x, 1, z);
  scene.add(group);
  obstacles.push(group);
}

makeFork(5, -3);
makeFork(-7, 4);
makeFork(8, 8);

// COLLECTIBLES
const items = [];

function spawnItem() {
  const color = Math.random() < 0.5 ? 0xffcc00 : 0xff2222;

  const item = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 16, 16),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.2
    })
  );

  item.position.set(
    Math.random() * 24 - 12,
    0.5,
    Math.random() * 24 - 12
  );

  scene.add(item);
  items.push(item);
}

for (let i = 0; i < 12; i++) spawnItem();

// GAME VARIABLES
const keys = {};
let score = 0;
let health = 3;
let gameOver = false;
let playing = false;
let yaw = 0;
let pitch = 0.2;
let invulnerable = 0;

document.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
});

document.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

document.addEventListener("mousemove", e => {
  if (document.pointerLockElement === renderer.domElement) {
    yaw -= e.movementX * 0.003;
    pitch = Math.max(-0.2, Math.min(0.7,
      pitch - e.movementY * 0.002
    ));
  }
});

renderer.domElement.addEventListener("click", () => {
  if (playing && !gameOver) {
    renderer.domElement.requestPointerLock();
  }
});

function updateUI() {
  document.getElementById("score").textContent = score;
  document.getElementById("health").textContent =
    "❤️".repeat(Math.max(0, health));
}

function damage() {
  if (invulnerable > 0 || gameOver) return;

  health--;
  invulnerable = 1.5;
  updateUI();

  player.position.set(0, 1, 0);

  if (health <= 0) {
    gameOver = true;
    document.exitPointerLock?.();
    document.getElementById("finalScore").textContent = score;
    document.getElementById("gameOver").classList.remove("hidden");
  }
}

function resetGame() {
  score = 0;
  health = 3;
  gameOver = false;
  playing = true;
  invulnerable = 0;

  player.position.set(0, 1, 0);
  chef.position.set(8, 0, -8);

  items.forEach(item => scene.remove(item));
  items.length = 0;

  for (let i = 0; i < 12; i++) spawnItem();

  updateUI();

  document.getElementById("gameOver").classList.add("hidden");
  document.getElementById("startScreen").classList.add("hidden");
}

document.getElementById("startButton").onclick = resetGame;
document.getElementById("restartButton").onclick = resetGame;

// GAME LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);

  if (playing && !gameOver) {
    invulnerable = Math.max(0, invulnerable - dt);

    const forward = new THREE.Vector3(
      -Math.sin(yaw), 0, -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
      Math.cos(yaw), 0, -Math.sin(yaw)
    );

    const movement = new THREE.Vector3();

    if (keys["w"] || keys["arrowup"]) movement.add(forward);
    if (keys["s"] || keys["arrowdown"]) movement.sub(forward);
    if (keys["d"] || keys["arrowright"]) movement.add(right);
    if (keys["a"] || keys["arrowleft"]) movement.sub(right);

    if (movement.length() > 0) {
      movement.normalize();
      player.position.addScaledVector(movement, 5 * dt);
      player.rotation.y = Math.atan2(-movement.x, -movement.z);
    }

    player.position.x = Math.max(-17, Math.min(17, player.position.x));
    player.position.z = Math.max(-17, Math.min(17, player.position.z));

    sausage.position.y = Math.sin(Date.now() * 0.009) * 0.08;

    // CHEF CHASE
    const direction = new THREE.Vector3(
      player.position.x - chef.position.x,
      0,
      player.position.z - chef.position.z
    );

    const distance = direction.length();

    if (distance > 0.1) {
      direction.normalize();
      chef.position.addScaledVector(direction, 2.2 * dt);
      chef.rotation.y = Math.atan2(-direction.x, -direction.z);
    }

    if (distance < 1.5) damage();

    // FORK COLLISIONS
    obstacles.forEach(f => {
      f.rotation.y += dt;

      if (player.position.distanceTo(f.position) < 1.1) {
        damage();
        f.position.x += 4;
      }
    });

    // COLLECTIBLES
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      item.rotation.y += dt * 2;
      item.position.y = 0.5 + Math.sin(Date.now() * 0.004 + i) * 0.15;

      if (player.position.distanceTo(item.position) < 1.2) {
        scene.remove(item);
        items.splice(i, 1);
        score += 10;
        updateUI();
        spawnItem();
      }
    }
  }

  // CAMERA
  const target = player.position.clone();
  target.y += 1;

  const offset = new THREE.Vector3(
    Math.sin(yaw) * 9,
    5 + pitch * 4,
    Math.cos(yaw) * 9
  );

  camera.position.lerp(target.clone().add(offset), 0.08);
  camera.lookAt(target);

  renderer.render(scene, camera);
}

updateUI();
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
