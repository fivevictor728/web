// ==============================
// 1. 聖誕倒數計時器（不受遊戲暫停影響）
// ==============================
function updateCountdown() {
  const now = new Date();
  let year = now.getFullYear();
  let christmas = new Date(year, 11, 25, 0, 0, 0);

  if (now > christmas) {
    christmas = new Date(year + 1, 11, 25, 0, 0, 0);
  }

  const diff = christmas - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ==============================
// 2. Canvas 下雪動畫（持續運作）
// ==============================
const canvas = document.getElementById("snowCanvas");
const ctx = canvas.getContext("2d");

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

const snowflakes = Array.from({ length: 110 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  r: Math.random() * 3.5 + 1,
  speedY: Math.random() * 1.5 + 0.5,
  speedX: Math.random() * 0.8 - 0.4,
  opacity: Math.random() * 0.6 + 0.3,
}));

function drawSnow() {
  ctx.clearRect(0, 0, width, height);
  snowflakes.forEach((flake) => {
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
    ctx.fill();

    flake.y += flake.speedY;
    flake.x += flake.speedX;

    if (flake.y > height) {
      flake.y = -5;
      flake.x = Math.random() * width;
    }
    if (flake.x > width) flake.x = 0;
    if (flake.x < 0) flake.x = width;
  });
  requestAnimationFrame(drawSnow);
}

drawSnow();

// ==============================
// 3. Web Audio 合成背景音樂 & 鈴鐺音效
// ==============================
let audioCtx = null;
let bgmEnabled = true;
let sfxEnabled = true;
let bgmTimer = null;
let noteIndex = 0;

const jingleNotes = [
  659.25, 659.25, 659.25, 0,
  659.25, 659.25, 659.25, 0,
  659.25, 783.99, 523.25, 587.33,
  659.25, 0, 0, 0,
];

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playBellSound(isBomb = false) {
  if (!sfxEnabled) return;
  ensureAudioContext();

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  if (isBomb) {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.25);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(1046.5, now);
    osc.frequency.setValueAtTime(1318.5, now + 0.05);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }
}

function playBgmStep() {
  if (!bgmEnabled || !audioCtx || audioCtx.state !== "running") return;
  const freq = jingleNotes[noteIndex % jingleNotes.length];
  noteIndex++;

  if (freq > 0) {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

function startBgmLoop() {
  if (bgmTimer) return;
  bgmTimer = setInterval(playBgmStep, 340);
}

const bgmToggleBtn = document.getElementById("bgmToggleBtn");
const sfxToggleBtn = document.getElementById("sfxToggleBtn");

bgmToggleBtn.addEventListener("click", () => {
  bgmEnabled = !bgmEnabled;
  if (bgmEnabled) {
    ensureAudioContext();
    startBgmLoop();
    bgmToggleBtn.textContent = "🎵 背景音樂：開";
    bgmToggleBtn.classList.remove("is-off");
  } else {
    bgmToggleBtn.textContent = "🎵 背景音樂：關";
    bgmToggleBtn.classList.add("is-off");
  }
});

sfxToggleBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  if (sfxEnabled) {
    ensureAudioContext();
    sfxToggleBtn.textContent = "🔔 鈴鐺音效：開";
    sfxToggleBtn.classList.remove("is-off");
  } else {
    sfxToggleBtn.textContent = "🔔 鈴鐺音效：關";
    sfxToggleBtn.classList.add("is-off");
  }
});

// ==============================
// 4. 全螢幕掉落鈴鐺（經過面板時在上方）與狀態控制
// ==============================
const gameArea = document.getElementById("gameArea");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const statusBadge = document.getElementById("statusBadge");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

let gameState = "idle"; // 'idle' | 'playing' | 'paused'
let score = 0;
let highScore = Number(localStorage.getItem("xmas_high_score")) || 0;
highScoreEl.textContent = highScore;

const itemTypes = [
  { type: "bronze", emoji: "🔔", className: "bell-bronze", points: 10, color: "#d49a6a", speed: 2, weight: 30 },
  { type: "silver", emoji: "🔔", className: "bell-silver", points: 20, color: "#bde0fe", speed: 3, weight: 20 },
  { type: "gold", emoji: "🔔", className: "bell-gold", points: 30, color: "#ffd166", speed: 4, weight: 10 },
  { type: "magic", emoji: "🔔", className: "bell-magic", points: 100, color: "#ff99ff", speed: 10, weight: 5 },
  { type: "bomb", emoji: "💣", className: "bomb", points: -50, color: "#ff4d6d", speed: 2.5, weight: 20 },
];

function pickRandomItem() {
  const totalWeight = itemTypes.reduce((sum, item) => sum + item.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const item of itemTypes) {
    if (rand < item.weight) return item;
    rand -= item.weight;
  }
  return itemTypes[0];
}

function showFloatingText(x, y, text, color) {
  const floatEl = document.createElement("div");
  floatEl.className = "floating-text";
  floatEl.textContent = text;
  floatEl.style.left = `${x}px`;
  floatEl.style.top = `${y}px`;
  floatEl.style.color = color;
  document.body.appendChild(floatEl);
  setTimeout(() => floatEl.remove(), 800);
}

function updateStatusUI() {
  if (gameState === "idle") {
    statusBadge.textContent = "狀態：待機中（鈴鐺持續掉落，按「開始遊戲」計分）";
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = "暫停";
  } else if (gameState === "playing") {
    statusBadge.textContent = "狀態：遊戲進行中！滑鼠碰到鈴鐺即可得分";
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    pauseBtn.textContent = "暫停";
  } else if (gameState === "paused") {
    statusBadge.textContent = "狀態：已暫停（鈴鐺掉落已暫停，可按「繼續」或「歸零重玩」）";
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    pauseBtn.textContent = "繼續";
  }
}

function spawnItem() {
  if (gameState === "paused") return;

  const config = pickRandomItem();
  const el = document.createElement("div");
  el.className = `falling-item ${config.className}`;
  el.textContent = config.emoji;

  const startX = Math.random() * (window.innerWidth - 60) + 10;
  let posY = -60;
  el.style.left = `${startX}px`;
  el.style.top = `${posY}px`;
  gameArea.appendChild(el);

  let collected = false;

  el.addEventListener("mouseenter", (e) => {
    if (collected || gameState !== "playing") return;
    collected = true;

    playBellSound(config.type === "bomb");

    score += config.points;
    if (score < 0) score = 0;

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("xmas_high_score", highScore);
      highScoreEl.textContent = highScore;
    }

    scoreEl.textContent = score;
    const sign = config.points > 0 ? `+${config.points}` : `${config.points}`;
    showFloatingText(e.clientX, e.clientY, sign, config.color);

    el.remove();
  });

  function fall() {
    if (collected) return;

    if (gameState !== "paused") {
      posY += config.speed;
      el.style.top = `${posY}px`;
    }

    if (posY > window.innerHeight + 60) {
      el.remove();
    } else {
      requestAnimationFrame(fall);
    }
  }

  requestAnimationFrame(fall);
}

setInterval(spawnItem, 650);

startBtn.addEventListener("click", () => {
  ensureAudioContext();
  if (bgmEnabled) startBgmLoop();
  gameState = "playing";
  updateStatusUI();
});

pauseBtn.addEventListener("click", () => {
  if (gameState === "playing") {
    gameState = "paused";
  } else if (gameState === "paused") {
    ensureAudioContext();
    if (bgmEnabled) startBgmLoop();
    gameState = "playing";
  }
  updateStatusUI();
});

resetBtn.addEventListener("click", () => {
  score = 0;
  scoreEl.textContent = score;
  gameState = "idle";
  gameArea.innerHTML = "";
  updateStatusUI();
});

updateStatusUI();