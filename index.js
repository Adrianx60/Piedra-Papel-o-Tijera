console.log("✅ index.js cargado");

// ══════════════════════════════
//   SVGs DE MANOS
// ══════════════════════════════
const SVGS = {
    piedra: `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="72" width="40" height="30" rx="12" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="18" y="38" width="64" height="42" rx="18" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <ellipse cx="36" cy="40" rx="7" ry="5" fill="#F5C898"/>
        <ellipse cx="50" cy="37" rx="7" ry="5" fill="#F5C898"/>
        <ellipse cx="64" cy="40" rx="7" ry="5" fill="#F5C898"/>
        <ellipse cx="16" cy="55" rx="9" ry="13" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
    </svg>`,
    papel: `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg">
        <rect x="32" y="75" width="36" height="28" rx="12" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="22" y="48" width="56" height="34" rx="14" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="24" y="14" width="14" height="38" rx="7" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="40" y="10" width="14" height="42" rx="7" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="56" y="14" width="14" height="38" rx="7" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="71" y="22" width="11" height="30" rx="5.5" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="8" y="46" width="18" height="11" rx="5.5" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5" transform="rotate(-25 8 46)"/>
        <path d="M30 64 Q50 67 70 64" stroke="#F0B98A" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`,
    tijera: `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg">
        <rect x="32" y="75" width="36" height="28" rx="12" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="22" y="50" width="56" height="32" rx="14" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="26" y="12" width="14" height="42" rx="7" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="42" y="9" width="14" height="44" rx="7" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="58" y="46" width="13" height="18" rx="6" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="72" y="48" width="11" height="16" rx="5" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5"/>
        <rect x="8" y="48" width="18" height="11" rx="5.5" fill="#FDDBB4" stroke="#F0B98A" stroke-width="1.5" transform="rotate(-20 8 48)"/>
        <line x1="41" y1="18" x2="41" y2="52" stroke="#fff" stroke-width="2.5"/>
    </svg>`
};

// ══════════════════════════════
//   AUDIO (Web Audio API)
// ══════════════════════════════
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudio() {
    if (!audioCtx) audioCtx = new AudioCtx();
    return audioCtx;
}

function playSound(type) {
    try {
        const ctx = getAudio();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const configs = {
            win:   { freq: [440, 550, 660], dur: 0.12, wave: 'sine',     vol: 0.18 },
            lose:  { freq: [300, 250],       dur: 0.18, wave: 'sawtooth', vol: 0.12 },
            draw:  { freq: [370, 370],       dur: 0.15, wave: 'triangle', vol: 0.1  },
            click: { freq: [500],            dur: 0.06, wave: 'sine',     vol: 0.08 },
            start: { freq: [330, 440, 550],  dur: 0.1,  wave: 'sine',     vol: 0.15 },
        };

        const cfg = configs[type] || configs.click;
        gain.gain.setValueAtTime(cfg.vol, ctx.currentTime);
        osc.type = cfg.wave;

        cfg.freq.forEach((f, i) => {
            osc.frequency.setValueAtTime(f, ctx.currentTime + i * cfg.dur);
        });

        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + cfg.freq.length * cfg.dur + 0.1);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + cfg.freq.length * cfg.dur + 0.15);
    } catch(e) { /* silencioso si el navegador bloquea */ }
}

// ══════════════════════════════
//   CONFETI
// ══════════════════════════════
const canvas = document.getElementById("confettiCanvas");
const ctx2d  = canvas.getContext("2d");
let confettiParticles = [];
let confettiRunning = false;

function launchConfetti() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    confettiParticles = Array.from({ length: 120 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        w: Math.random() * 10 + 5,
        h: Math.random() * 6 + 3,
        color: ['#c3aee8','#a8e6cf','#87ceeb','#ffb3a7','#ffeaa7','#7b68ee'][Math.floor(Math.random()*6)],
        rot: Math.random() * 360,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 4 + 2,
        vr: (Math.random() - 0.5) * 6,
    }));
    confettiRunning = true;
    animateConfetti();
    setTimeout(() => { confettiRunning = false; ctx2d.clearRect(0, 0, canvas.width, canvas.height); }, 3000);
}

function animateConfetti() {
    if (!confettiRunning) return;
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    confettiParticles.forEach(p => {
        p.x  += p.vx;
        p.y  += p.vy;
        p.rot += p.vr;
        ctx2d.save();
        ctx2d.translate(p.x, p.y);
        ctx2d.rotate(p.rot * Math.PI / 180);
        ctx2d.fillStyle = p.color;
        ctx2d.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        ctx2d.restore();
    });
    requestAnimationFrame(animateConfetti);
}

// ══════════════════════════════
//   ESTADO DEL JUEGO
// ══════════════════════════════
let playerName   = "Jugador";
let roundsToPlay = 5;
let difficulty   = "facil";

let playerScore  = 0;
let computerScore= 0;
let draws        = 0;
let history      = [];
let moveCounts   = { piedra: 0, papel: 0, tijera: 0 };
let currentRound = 0;
let dotResults   = [];

// PC history para modo difícil
let pcHistory    = [];

// localStorage keys
const LS_RECORD = "ppt_record";
const LS_GLOBAL = "ppt_global";

// ══════════════════════════════
//   ELEMENTOS DEL DOM
// ══════════════════════════════
const screens       = { welcome: document.getElementById("screen-welcome"), game: document.getElementById("screen-game"), result: document.getElementById("screen-result") };
const startBtn      = document.getElementById("startBtn");
const resetBtn      = document.getElementById("resetBtn");
const playAgainBtn  = document.getElementById("playAgainBtn");
const goHomeBtn     = document.getElementById("goHomeBtn");
const playerNameInp = document.getElementById("playerName");
const roundOpts     = document.querySelectorAll(".round-opt");
const diffOpts      = document.querySelectorAll(".diff-opt");
const choices       = document.querySelectorAll(".choice");
const resultEl      = document.getElementById("result");
const vsDisplay     = document.getElementById("vsDisplay");
const userHandEl    = document.getElementById("userHand");
const pcHandEl      = document.getElementById("pcHand");
const countdown     = document.getElementById("countdown");
const countdownNum  = document.getElementById("countdownNum");

// ══════════════════════════════
//   NAVEGACIÓN DE PANTALLAS
// ══════════════════════════════
function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove("active"));
    screens[name].classList.add("active");
}

// ══════════════════════════════
//   PANTALLA BIENVENIDA
// ══════════════════════════════

// Selector de rondas
roundOpts.forEach(btn => {
    btn.addEventListener("click", () => {
        roundOpts.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        roundsToPlay = parseInt(btn.dataset.rounds);
        playSound("click");
    });
});

// Selector de dificultad
diffOpts.forEach(btn => {
    btn.addEventListener("click", () => {
        diffOpts.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        difficulty = btn.dataset.diff;
        playSound("click");
    });
});

// Mostrar récord guardado
function loadRecord() {
    const rec = JSON.parse(localStorage.getItem(LS_RECORD) || "null");
    const recDiv = document.getElementById("savedRecord");
    if (rec) {
        recDiv.style.display = "block";
        document.getElementById("recordText").textContent =
            `🏅 Mejor racha: ${rec.winRate}% victorias (${rec.name}, ${rec.rounds} rondas, ${rec.diff})`;
    } else {
        recDiv.style.display = "none";
    }
}

document.getElementById("clearRecord").addEventListener("click", () => {
    localStorage.removeItem(LS_RECORD);
    loadRecord();
    playSound("click");
});

loadRecord();

// Botón EMPEZAR
startBtn.addEventListener("click", () => {
    playerName   = playerNameInp.value.trim() || "Jugador";
    playSound("start");
    startGame();
});

// ══════════════════════════════
//   INICIAR JUEGO
// ══════════════════════════════
function startGame() {
    // Actualizar UI con nombre y dificultad
    document.getElementById("displayName").textContent  = playerName;
    document.getElementById("vsUserLabel").textContent  = playerName;
    document.getElementById("scoreNameLabel").textContent = playerName.substring(0,6).toUpperCase();
    document.getElementById("diffBadge").textContent    = difficulty === "facil" ? "😊 Fácil" : "😈 Difícil";

    resetGameState();
    buildDots();
    showScreen("game");
}

function resetGameState() {
    playerScore    = 0;
    computerScore  = 0;
    draws          = 0;
    currentRound   = 0;
    history        = [];
    moveCounts     = { piedra: 0, papel: 0, tijera: 0 };
    dotResults     = [];
    pcHistory      = [];

    document.getElementById("playerScore").textContent = "0";
    document.getElementById("pcScore").textContent     = "0";
    document.getElementById("drawScore").textContent   = "0";
    resultEl.textContent  = "Elige tu jugada 👇";
    resultEl.className    = "result-box";
    vsDisplay.style.display = "none";
    userHandEl.innerHTML  = "";
    pcHandEl.innerHTML    = "";
    document.getElementById("history").innerHTML = "";
    updateStats();
    updateProgress();
    updateRoundCounter();
    setChoicesDisabled(false);
}

// ══════════════════════════════
//   DOTS (bolitas de rondas)
// ══════════════════════════════
function buildDots() {
    const dotsEl = document.getElementById("roundDots");
    dotsEl.innerHTML = "";
    for (let i = 0; i < roundsToPlay; i++) {
        const d = document.createElement("div");
        d.className = "dot";
        d.id = `dot-${i}`;
        dotsEl.appendChild(d);
    }
}

function updateDot(index, outcome) {
    const d = document.getElementById(`dot-${index}`);
    if (d) {
        d.classList.remove("win", "lose", "draw");
        d.classList.add(outcome);
    }
}

// ══════════════════════════════
//   IA DE LA PC
// ══════════════════════════════
const BEATS = { piedra: "papel", papel: "tijera", tijera: "piedra" };
const OPTIONS = ["piedra", "papel", "tijera"];

function getPCChoice() {
    if (difficulty === "facil" || pcHistory.length < 3) {
        return OPTIONS[Math.floor(Math.random() * 3)];
    }
    // Modo difícil: analiza la jugada más frecuente del jugador y la contrarresta
    const freq = { piedra: 0, papel: 0, tijera: 0 };
    pcHistory.forEach(m => freq[m]++);
    const mostUsed = Object.entries(freq).sort((a,b) => b[1]-a[1])[0][0];
    // 70% de probabilidad de contrarrestar, 30% aleatorio
    return Math.random() < 0.70 ? BEATS[mostUsed] : OPTIONS[Math.floor(Math.random() * 3)];
}

// ══════════════════════════════
//   CUENTA REGRESIVA → JUGADA
// ══════════════════════════════
function startCountdown(userChoice) {
    setChoicesDisabled(true);
    vsDisplay.style.display = "none";
    countdown.style.display = "block";

    let n = 3;
    countdownNum.textContent = n;
    playSound("click");

    const interval = setInterval(() => {
        n--;
        if (n > 0) {
            countdownNum.textContent = n;
            playSound("click");
        } else {
            clearInterval(interval);
            countdown.style.display = "none";
            playRound(userChoice);
        }
    }, 600);
}

// ══════════════════════════════
//   LÓGICA DE RONDA
// ══════════════════════════════
function playRound(userChoice) {
    const computerChoice = getPCChoice();
    pcHistory.push(userChoice); // guardamos jugada del jugador para el modo difícil

    let outcome, outcomeText;
    if (userChoice === computerChoice) {
        outcome = "draw"; outcomeText = "Empate 😐";
    } else if (
        (userChoice === "piedra"  && computerChoice === "tijera") ||
        (userChoice === "papel"   && computerChoice === "piedra") ||
        (userChoice === "tijera"  && computerChoice === "papel")
    ) {
        outcome = "win"; outcomeText = `¡Ganaste, ${playerName}! 🎉`;
    } else {
        outcome = "lose"; outcomeText = "Perdiste 😢";
    }

    // Actualizar contadores
    if (outcome === "win")       playerScore++;
    else if (outcome === "lose") computerScore++;
    else                         draws++;

    moveCounts[userChoice]++;
    dotResults.push(outcome);
    currentRound++;

    // Sonido
    playSound(outcome);

    // Resultado visual
    resultEl.textContent = `Tú: ${userChoice}  |  PC: ${computerChoice}  →  ${outcomeText}`;
    resultEl.className   = `result-box ${outcome}-result`;

    // Marcador
    animateScore(document.getElementById("playerScore"),  playerScore);
    animateScore(document.getElementById("pcScore"),      computerScore);
    animateScore(document.getElementById("drawScore"),    draws);

    // Actualizar dot
    updateDot(currentRound - 1, outcome);

    // Historial
    updateHistory(userChoice, computerChoice, outcomeText, outcome);

    // VS display con shake de PC
    showVSHands(userChoice, computerChoice, outcome);

    // Stats y progreso
    updateStats();
    updateProgress();
    updateRoundCounter();

    // Habilitar botones después de mostrar resultado
    setTimeout(() => setChoicesDisabled(false), 900);

    // Fin de partida
    if (currentRound >= roundsToPlay) {
        setTimeout(showFinalScreen, 1200);
    }
}

// ══════════════════════════════
//   VS DISPLAY
// ══════════════════════════════
function showVSHands(userChoice, computerChoice, outcome) {
    vsDisplay.style.display = "flex";
    userHandEl.innerHTML = SVGS[userChoice];
    userHandEl.className = "vs-hand";

    pcHandEl.innerHTML = SVGS["piedra"];
    pcHandEl.className = "vs-hand shaking";

    setTimeout(() => {
        pcHandEl.innerHTML = SVGS[computerChoice];
        pcHandEl.className = "vs-hand";

        if (outcome === "win") {
            userHandEl.classList.add("winner");
            pcHandEl.classList.add("loser");
        } else if (outcome === "lose") {
            pcHandEl.classList.add("winner");
            userHandEl.classList.add("loser");
        }
    }, 650);
}

// ══════════════════════════════
//   HISTORIAL
// ══════════════════════════════
function updateHistory(userChoice, computerChoice, outcomeText, outcome) {
    history.unshift({ userChoice, computerChoice, outcomeText, outcome, round: currentRound });
    if (history.length > 5) history.pop();

    const histDiv = document.getElementById("history");
    histDiv.innerHTML = "<h3>📋 Historial</h3><ul>" +
        history.map(h =>
            `<li class="${h.outcome === 'win' ? 'win-item' : h.outcome === 'lose' ? 'lose-item' : ''}">
             Ronda ${h.round}: Tú → ${h.userChoice} | PC → ${h.computerChoice} — ${h.outcomeText}
             </li>`
        ).join("") + "</ul>";
}

// ══════════════════════════════
//   STATS DE SESIÓN
// ══════════════════════════════
function updateStats() {
    const keys = ["piedra","papel","tijera"];
    const maxVal = Math.max(...keys.map(k => moveCounts[k]));
    keys.forEach(k => {
        const el = document.getElementById(`stat${k.charAt(0).toUpperCase()+k.slice(1)}`);
        el.textContent = moveCounts[k];
        el.parentElement.classList.toggle("favorite", moveCounts[k] === maxVal && maxVal > 0);
    });
}

// ══════════════════════════════
//   PROGRESO Y RONDA
// ══════════════════════════════
function updateProgress() {
    const pct = roundsToPlay > 0 ? (currentRound / roundsToPlay) * 100 : 0;
    document.getElementById("progressBar").style.width = pct + "%";
}

function updateRoundCounter() {
    const next = Math.min(currentRound + 1, roundsToPlay);
    document.getElementById("roundCounter").textContent =
        currentRound < roundsToPlay ? `Ronda ${next} de ${roundsToPlay}` : `¡Partida terminada!`;
}

// ══════════════════════════════
//   SCORE ANIMATION
// ══════════════════════════════
function animateScore(el, value) {
    el.textContent = value;
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
}

// ══════════════════════════════
//   PANTALLA RESULTADO FINAL
// ══════════════════════════════
function showFinalScreen() {
    const winRate = roundsToPlay > 0 ? Math.round((playerScore / roundsToPlay) * 100) : 0;

    // Emoji y mensaje
    let emoji, title, subtitle;
    if (playerScore > computerScore) {
        emoji = "🏆"; title = `¡Ganaste, ${playerName}!`; subtitle = "La máquina no pudo contigo.";
        launchConfetti();
        playSound("win");
    } else if (playerScore < computerScore) {
        emoji = "💻"; title = "La PC ganó"; subtitle = "¡Sigue practicando, puedes ganar!";
        playSound("lose");
    } else {
        emoji = "🤝"; title = "¡Empate!"; subtitle = "Ninguno pudo con el otro.";
        playSound("draw");
    }

    document.getElementById("finalEmoji").textContent       = emoji;
    document.getElementById("finalTitle").textContent       = title;
    document.getElementById("finalSubtitle").textContent    = subtitle;
    document.getElementById("finalPlayerName").textContent  = playerName;
    document.getElementById("finalPlayerScore").textContent = playerScore;
    document.getElementById("finalPcScore").textContent     = computerScore;
    document.getElementById("finalDrawScore").textContent   = draws;

    // Jugada favorita
    const favKey = Object.entries(moveCounts).sort((a,b) => b[1]-a[1])[0][0];
    const favEmoji = { piedra:"✊", papel:"✋", tijera:"✌️" }[favKey];
    document.getElementById("finalFavMove").textContent   = `${favEmoji} Tu jugada favorita: ${favKey} (${moveCounts[favKey]}x)`;
    document.getElementById("finalWinRate").textContent   = `🎯 Tasa de victorias: ${winRate}%`;

    // Stats globales
    const globalKey = LS_GLOBAL + "_" + playerName;
    const global = JSON.parse(localStorage.getItem(globalKey) || '{"played":0,"won":0}');
    global.played++;
    if (playerScore > computerScore) global.won++;
    localStorage.setItem(globalKey, JSON.stringify(global));
    const globalRate = Math.round((global.won / global.played) * 100);
    document.getElementById("finalGlobalStats").textContent =
        `📈 Historial total: ${global.played} partidas, ${globalRate}% victorias`;

    // Récord
    const recBox = document.getElementById("recordBox");
    const recMsg = document.getElementById("recordMsg");
    const prev = JSON.parse(localStorage.getItem(LS_RECORD) || "null");
    if (!prev || winRate > prev.winRate || (winRate === prev.winRate && playerScore > prev.wins)) {
        localStorage.setItem(LS_RECORD, JSON.stringify({ winRate, wins: playerScore, name: playerName, rounds: roundsToPlay, diff: difficulty }));
        recBox.style.display = "block";
        recMsg.textContent   = `🏅 ¡Nuevo récord! ${winRate}% de victorias`;
    } else {
        recBox.style.display = "none";
    }

    showScreen("result");
}

// ══════════════════════════════
//   BOTONES FINALES
// ══════════════════════════════
playAgainBtn.addEventListener("click", () => {
    playSound("start");
    startGame();
});

goHomeBtn.addEventListener("click", () => {
    playSound("click");
    loadRecord();
    showScreen("welcome");
});

resetBtn.addEventListener("click", () => {
    playSound("click");
    resetGameState();
    buildDots();
});

// ══════════════════════════════
//   BOTONES DE ELECCIÓN
// ══════════════════════════════
choices.forEach(choice => {
    choice.addEventListener("click", () => {
        playSound("click");
        startCountdown(choice.dataset.choice);
    });
});

// ══════════════════════════════
//   UTILIDADES
// ══════════════════════════════
function setChoicesDisabled(disabled) {
    choices.forEach(btn => {
        btn.disabled      = disabled;
        btn.style.opacity = disabled ? "0.5" : "1";
        btn.style.cursor  = disabled ? "not-allowed" : "pointer";
    });
}