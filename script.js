const WORDS = [
  "BANANA", "OCEAN", "DESERT", "PYTHON", "ENGINE", "PENCIL", "ROBOT", "LADDER", "PLANET",
  "CANDLE", "BOTTLE", "LANTERN", "SCHOOL", "ISLAND", "BRIDGE", "BUTTON", "MAGNET", "BICYCLE",
  "ELEPHANT", "WINDOW", "LIZARD", "KEYBOARD", "BACKPACK", "TUNNEL", "RACKET", "ZEBRA", "DRAGON",
  "KANGAROO", "TRIANGLE", "SHELTER", "DINOSAUR", "CLOUD", "BROOM", "CIRCUS", "TEAPOT", "SOCKET",
  "GIRAFFE", "SPACESHIP", "PILLOW", "FARMER", "TROPHY", "BASKET", "VAMPIRE", "CASTLE", "LANTERN",
  "COWBOY", "MARKET", "WIZARD", "PUMPKIN", "BATTERY", "SHOVEL", "LADYBUG", "RAINDROP", "ANCHOR",
  "FURNACE", "PLASTIC", "SAXOPHONE", "JUNGLE", "MONKEY", "SANDWICH", "LADDER", "BUBBLE", "GOBLIN",
  "PIGEON", "MOUNTAIN", "SPONGE", "CANYON", "CLOVER", "MIRROR", "FOSSIL", "CRYSTAL", "PENCIL",
  "BALLOON", "OCTOPUS", "FURNITURE", "LANTERN", "PYRAMID", "TORNADO", "PINEAPPLE", "ZOMBIE",
  "VILLAGER", "SQUIRREL", "COCONUT", "RULER", "SANDAL", "NOTEBOOK", "MATTRESS", "BRACELET",
  "TADPOLE", "NEEDLE", "CAMOUFLAGE", "CHIMNEY", "DOORWAY", "HAMMER", "CUPCAKE", "CLOSET",
  "TRAMPOLINE", "IGLOO", "TISSUE", "BULLET", "SCARECROW", "RACCOON"
];


const heartFrames = [
  "./images/health/breakAnimation/h1.png",
  "./images/health/breakAnimation/h2.png",
  "./images/health/breakAnimation/h3.png",
  "./images/health/breakAnimation/h4.png",
  "./images/health/breakAnimation/h5.png",
  "./images/health/breakAnimation/h6.png",
  "./images/health/breakAnimation/h7.png"
];

const manWaveFrames = Array.from({length:15}, (_,i) => `./images/man/waveAnimation/f${i+1}.png`);
const manDeathFrames = Array.from({length:15}, (_,i) => `./images/man/deathAnimation/f${i+1}.png`);
const manFinalDeathImage = "./images/man/deadman.png";
const defaultManImage = "./images/man/man.png";
const heartFrameInterval = 80;
const waveFrameInterval = 200;
const manFrameInterval = 250;
const playWaveEvery = 10000;

const btns = document.querySelectorAll(".letterBtn");
const man = document.querySelector(".man");
const healthBar = document.querySelector(".healthBar");
const wordEl = document.querySelector(".word");
const splashEffect = document.getElementById("bloodScreen");

[...heartFrames, ...manWaveFrames, ...manDeathFrames].forEach(src => {
  const img = new Image();
  img.src = src;
});

let secretWord = "";
let revealed = [];
let manDeathPlayed = false;
let isWaveAnimating = false;
let waveIntervalId = null;

function pickWord() {
  secretWord = WORDS[Math.floor(Math.random() * WORDS.length)].toUpperCase();
  revealed = Array.from(secretWord).map(ch => ch === " " ? true : false);
}

function renderWord() {
  const out = Array.from(secretWord).map((ch, i) => {
    return revealed[i] ? ch : "_";
  }).join(" ");
  wordEl.textContent = out;
}

function allHeartsEmpty() {
  const hearts = document.querySelectorAll(".healthBar > *");
  if (hearts.length === 0) return false;
  return Array.from(hearts).every(h => h.classList.contains("hEmpty"));
}

function allHeartsFull() {
  const hearts = document.querySelectorAll(".healthBar > *");
  if (hearts.length === 0) return false;
  return Array.from(hearts).every(h => h.classList.contains("hFull"));
}

function revealLetter(letter) {
  let changed = false;
  Array.from(secretWord).forEach((ch, i) => {
    if (ch === letter && !revealed[i]) {
      revealed[i] = true;
      changed = true;
    }
  });
  renderWord();
  return changed;
}

function checkWin() {
  return revealed.every(v => v === true);
}

function damageOneHeart() {
  const fullHearts = Array.from(document.querySelectorAll(".healthBar > .hFull"));
  if (fullHearts.length === 0) return;
  const heart = fullHearts[fullHearts.length - 1];
  if (heart.classList.contains("hEmpty") || heart.dataset.animating === "true") return;
  heart.dataset.animating = "true";
  let i = 0;
  const animation = setInterval(() => {
    if (i < heartFrames.length) {
      heart.style.backgroundImage = `url(${heartFrames[i]})`;
      i++;
    } else {
      clearInterval(animation);
      heart.dataset.animating = "false";
      heart.classList.remove("hFull");
      heart.classList.add("hEmpty");
      heart.style.backgroundImage = "url(./images/health/dead.png)";
      if (allHeartsEmpty()) {
        playManDeath();
      }
    }
  }, heartFrameInterval);
}

function resetHearts() {
  const hearts = Array.from(document.querySelectorAll(".healthBar > *"));
  hearts.forEach(h => {
    h.classList.remove("hEmpty");
    h.classList.add("hFull");
    h.style.backgroundImage = "url(./images/health/full.png)";
    delete h.dataset.animating;
  });
  manDeathPlayed = false;
  man.classList.remove("dead");
  man.style.backgroundImage = `url(${defaultManImage})`;
}

function disableAllButtons(val = true) {
  btns.forEach(b => {
    b.disabled = val;
    if (val) b.classList.add("pressed");
    else b.classList.remove("pressed");
  });
}

function playManWaveOnce() {
  if (isWaveAnimating || !allHeartsFull() || manDeathPlayed) return;
  isWaveAnimating = true;
  let i = 0;
  const timer = setInterval(() => {
    if (!allHeartsFull() || manDeathPlayed) {
      clearInterval(timer);
      man.style.backgroundImage = `url(${defaultManImage})`;
      isWaveAnimating = false;
      return;
    }
    if (i < manWaveFrames.length) {
      man.style.backgroundImage = `url(${manWaveFrames[i]})`;
      i++;
    } else {
      clearInterval(timer);
      man.style.backgroundImage = `url(${defaultManImage})`;
      isWaveAnimating = false;
    }
  }, waveFrameInterval);
}

function playManWavePeriodic() {
  if (waveIntervalId) clearInterval(waveIntervalId);
  waveIntervalId = setInterval(playManWaveOnce, playWaveEvery);
}

function playManDeath() {
  if (manDeathPlayed) return;
  if (!allHeartsEmpty()) return;
  manDeathPlayed = true;
  if (waveIntervalId) { clearInterval(waveIntervalId); waveIntervalId = null; }
  let i = 0;
  const timer = setInterval(() => {
    if (i < manDeathFrames.length) {
      man.style.backgroundImage = `url(${manDeathFrames[i]})`;
      i++;
    } else {
      clearInterval(timer);
      if (allHeartsEmpty()) {
        man.style.backgroundImage = `url(${manFinalDeathImage})`;
        man.classList.add("dead");
        showLose();
      } else {
        man.style.backgroundImage = `url(${defaultManImage})`;
      }
    }
  }, manFrameInterval);
}

function createResultOverlay(text) {
  let existing = document.querySelector(".result");
  if (existing) existing.remove();
  const div = document.createElement("div");
  div.className = "result";
  div.style.position = "fixed";
  div.style.left = "50%";
  div.style.top = "50%";
  div.style.transform = "translate(-50%, -50%)";
  div.style.display = "flex";
  div.style.flexDirection = "column";
  div.style.justifyContent = "center";
  div.style.alignItems = "center";
  div.style.background = "rgba(255,255,255,0.98)";
  div.style.border = "6px solid #333";
  div.style.borderRadius = "20px";
  div.style.padding = "30px";
  div.style.zIndex = "9999";
  const p = document.createElement("div");
  p.style.fontSize = "48px";
  p.style.marginBottom = "20px";
  p.textContent = text;
  div.appendChild(p);
  const btn = document.createElement("button");
  btn.textContent = "Play again";
  btn.style.fontSize = "36px";
  btn.style.padding = "10px 24px";
  btn.style.borderRadius = "12px";
  btn.style.cursor = "pointer";
  btn.addEventListener("click", () => {
    div.remove();
    resetGame();
  });
  div.appendChild(btn);
  document.body.appendChild(div);
  return div;
}

function handleGuess(letter) {
  if (manDeathPlayed) return;
  letter = letter.toUpperCase();
  const btn = Array.from(btns).find(b => b.textContent.trim().toUpperCase() === letter);
  if (btn) {
    btn.classList.add("pressed");
    btn.disabled = true;
  }
  const correct = revealLetter(letter);
  if (correct) {
    if (checkWin()) {
      setTimeout(() => {
        disableAllButtons(true);
        createResultOverlay(`You won Word: ${secretWord}`);
      }, 150);
    }
  } else {
    damageOneHeart();
  }
}

function showLose() {
  disableAllButtons(true);
  if (splashEffect) {
    splashEffect.classList.add("active");
    setTimeout(() => splashEffect.classList.remove("active"), 1200);
  }
  
}

function resetGame() {
  resetHearts();
  pickWord();
  renderWord();
  btns.forEach(b => { b.disabled = false; b.classList.remove("pressed"); });
  manDeathPlayed = false;
  man.style.backgroundImage = `url(${defaultManImage})`;
  playManWavePeriodic();
}

btns.forEach(btn => {
  btn.addEventListener("click", () => {
    const letter = btn.textContent.trim();
    handleGuess(letter);
  });
});



document.querySelectorAll(".hFull").forEach(h => {
  h.addEventListener("click", () => {
    if (h.classList.contains("hFull")) damageOneHeart();
  });
});

if (healthBar) {
  const observer = new MutationObserver(() => {
    if (allHeartsEmpty()) playManDeath();
  });
  observer.observe(healthBar, { attributes: true, subtree: true, attributeFilter: ['class'] });
}

resetGame();
