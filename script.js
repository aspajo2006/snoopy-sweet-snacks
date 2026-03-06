const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function isMobile() { 
  return /Mobi|Android/i.test(navigator.userAgent); 
}

// --- IMÁGENES ---
const backgroundImg = new Image(); backgroundImg.src = "f1.jpg";
const snoopyImg = new Image(); snoopyImg.src = "i1.png";
const cherryImg = new Image(); cherryImg.src = "i2.jpeg";
const strawberryImg = new Image(); strawberryImg.src = "i3.jpeg";

// --- VARIABLES ---
let player, foods, keysPressed, score, misses, lastSpawn;
let gameStarted = false;
const maxFoods = 2, maxMisses = 5;
const foodSpeedBase = 3, foodSpeedMax = 8;
let foodSpeed = foodSpeedBase;
let spawnInterval = 1000;

function resizeCanvas() {
  if (isMobile()) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  } else {
    canvas.width = 700;
    canvas.height = 500;
  }
}

function resetGame() {
  resizeCanvas();
  const scale = canvas.width / 700;
  
  player = { 
    width: 90 * scale, 
    height: 90 * scale, 
    speed: 12 * scale,
    x: canvas.width / 2 - (45 * scale),
    y: isMobile() ? canvas.height - 180 : canvas.height - (110 * scale)
  };
  foods = [];
  keysPressed = { left: false, right: false };
  score = 0;
  misses = 0;
  lastSpawn = 0;
}

// --- CONTROLES ---
document.addEventListener("keydown", e => {
  if (e.code === "ArrowLeft") keysPressed.left = true;
  if (e.code === "ArrowRight") keysPressed.right = true;
});
document.addEventListener("keyup", e => {
  if (e.code === "ArrowLeft") keysPressed.left = false;
  if (e.code === "ArrowRight") keysPressed.right = false;
});

if (isMobile()) {
  document.getElementById("mobileControls").style.display = "flex";
  const setupBtn = (id, key) => {
    const btn = document.getElementById(id);
    btn.addEventListener("touchstart", (e) => { e.preventDefault(); keysPressed[key] = true; });
    btn.addEventListener("touchend", (e) => { e.preventDefault(); keysPressed[key] = false; });
  };
  setupBtn("leftBtn", "left");
  setupBtn("rightBtn", "right");
}

function collide(a, b) {
  return (a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y);
}

function gameLoop(timestamp) {
  if (!gameStarted) return;

  if (keysPressed.left && player.x > 0) player.x -= player.speed;
  if (keysPressed.right && player.x + player.width < canvas.width) player.x += player.speed;

  // Dificultad
  foodSpeed = Math.min(foodSpeedBase + score * 0.1, foodSpeedMax);
  let currentSpawnInterval = Math.max(400, 1000 - score * 10);

  if (timestamp - lastSpawn > currentSpawnInterval && foods.length < maxFoods) {
    let type = Math.random() < 0.15 ? { img: cherryImg, life: true } : { img: strawberryImg, life: false };
    let size = 45 * (canvas.width / 700);
    foods.push({
      x: Math.random() * (canvas.width - size),
      y: -size,
      width: size,
      height: size,
      image: type.img,
      life: type.life
    });
    lastSpawn = timestamp;
  }

  foods.forEach(f => f.y += foodSpeed);
  foods = foods.filter(f => {
    if (collide(player, f)) {
      if (f.life) {
        misses = Math.max(0, misses - 1);
      } else {
        score++;
      }
      return false;
    }
    if (f.y > canvas.height) {
      if (!f.life) misses++;
      return false;
    }
    return true;
  });

  if (misses >= maxMisses) {
    alert("💔 ¡Juego Terminado! Puntuación: " + score);
    resetGame();
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(backgroundImg, 0, 0, canvas.width, canvas.height);
  ctx.drawImage(snoopyImg, player.x, player.y, player.width, player.height);
  foods.forEach(f => ctx.drawImage(f.image, f.x, f.y, f.width, f.height));

  // UI
  const scaleUI = canvas.width / 700;
  ctx.fillStyle = "white";
  ctx.strokeStyle = "black";
  ctx.lineWidth = 2;
  ctx.font = `bold ${24 * scaleUI}px Arial`;
  ctx.fillText("Puntos: " + score, 20, 40 * scaleUI);
  ctx.fillText("Vidas: " + (maxMisses - misses), 20, 70 * scaleUI);

  requestAnimationFrame(gameLoop);
}

document.getElementById("btnStart").addEventListener("click", () => {
  document.getElementById("intro").style.display = "none";
  canvas.style.display = "block";
  resetGame();
  gameStarted = true;
  requestAnimationFrame(gameLoop);
});