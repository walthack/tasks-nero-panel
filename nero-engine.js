/**
 * Nero Claudius HD Animation Engine
 * Integrates 1280x1280 spritesheets into the task panel.
 */

const NERO_ENGINE = {
  basePath: 'nero-sprites/',
  sprites: {},
  state: {
    current: 'idle',
    frame: 0,
    lastTime: 0,
    cooldown: 0
  },
  defs: {
    idle: { name: 'idle_front', fps: 8, frames: 25 },
    thinking: { name: 'dance_front', fps: 10, frames: 25 },
    attack: { name: 'attack_front', fps: 12, frames: 35 },
    victory: { name: 'victory_front', fps: 8, frames: 25 },
    hit: { name: 'idle_front', fps: 8, frames: 25, filter: 'hue-rotate(180deg)' }
  },
  canvas: null,
  ctx: null
};

// Preload Logic
async function initNeroEngine() {
  NERO_ENGINE.canvas = document.getElementById('nero');
  NERO_ENGINE.ctx = NERO_ENGINE.canvas.getContext('2d');
  
  const promises = [];
  for (const key in NERO_ENGINE.defs) {
    const def = NERO_ENGINE.defs[key];
    const img = new Image();
    img.src = `${NERO_ENGINE.basePath}${def.name}/${def.name}_right.png`;
    promises.push(new Promise(r => {
      img.onload = () => { NERO_ENGINE.sprites[key] = img; r(); };
      img.onerror = r; // Don't block on error
    }));
  }
  await Promise.all(promises);
  console.log("⚔️ Nero Engine Loaded: HD Spritesheets Ready");
  requestAnimationFrame(renderNeroLoop);
}

// State Switcher with Cooldown
function setNeroState(newState) {
  if (NERO_ENGINE.state.current === newState) return;
  const now = Date.now();
  if (now - NERO_ENGINE.state.cooldown < 400) return; // 400ms Cooldown to prevent twitching

  NERO_ENGINE.state.current = newState;
  NERO_ENGINE.state.frame = 0;
  NERO_ENGINE.state.lastTime = now;
  NERO_ENGINE.state.cooldown = now;
  
  // Update Speech Bubble based on state
  const speech = document.getElementById('speech');
  if (speech) {
    if (newState === 'attack') speech.innerHTML = "Umu！看余这一剑！⚔️";
    else if (newState === 'victory') speech.innerHTML = "余乃最伟大！✨";
    else if (newState === 'thinking') speech.innerHTML = "御主，余正在思考…🧠";
    else speech.innerHTML = "Umu！余随时待命。";
  }
}

// Render Loop
function renderNeroLoop() {
  if (!NERO_ENGINE.ctx || !NERO_ENGINE.sprites[NERO_ENGINE.state.current]) {
    return requestAnimationFrame(renderNeroLoop);
  }

  const def = NERO_ENGINE.defs[NERO_ENGINE.state.current];
  const img = NERO_ENGINE.sprites[NERO_ENGINE.state.current];
  const now = performance.now();

  // Frame Update
  if (now - NERO_ENGINE.state.lastTime > 1000 / def.fps) {
    NERO_ENGINE.state.frame = (NERO_ENGINE.state.frame + 1) % def.frames;
    NERO_ENGINE.state.lastTime = now;
  }

  // Grid Calculation (5x5)
  const cols = Math.ceil(Math.sqrt(def.frames));
  const rows = Math.ceil(def.frames / cols);
  const frameW = img.width / cols;
  const frameH = img.height / rows;
  const col = NERO_ENGINE.state.frame % cols;
  const row = Math.floor(NERO_ENGINE.state.frame / cols);

  // Drawing
  NERO_ENGINE.ctx.clearRect(0, 0, NERO_ENGINE.canvas.width, NERO_ENGINE.canvas.height);
  
  // Apply Filters (e.g., Red flash on hit)
  if (def.filter) NERO_ENGINE.ctx.filter = def.filter;
  
  // Shake effect from global FSM
  const shakeX = (window.shakeX || 0) * 2;
  const shakeY = (window.shakeY || 0) * 2;

  // Draw Image scaled to canvas
  NERO_ENGINE.ctx.drawImage(
    img, 
    col * frameW, row * frameH, frameW, frameH,
    shakeX, shakeY, NERO_ENGINE.canvas.width, NERO_ENGINE.canvas.height
  );
  
  NERO_ENGINE.ctx.filter = 'none';
  requestAnimationFrame(renderNeroLoop);
}

// Expose to window for SSE handler
window.setNeroState = setNeroState;
window.initNeroEngine = initNeroEngine;
