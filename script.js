
const startBtn = document.getElementById("startBtn");
const reactionBox = document.getElementById("reactionBox");

const message = document.getElementById("message");
const instruction = document.getElementById("instruction");
const status = document.getElementById("status");

const lastScore = document.getElementById("lastScore");
const bestScore = document.getElementById("bestScore");
const averageScore = document.getElementById("averageScore");

// RESULTS ELEMENTS
const resultsPanel = document.getElementById("resultsPanel");
const roundResults = document.getElementById("roundResults");
const finalAverage = document.getElementById("finalAverage");
const sessionBestDisplay = document.getElementById("sessionBest");
const performanceMessage = document.getElementById("performanceMessage");

// GAME VARIABLES
let gameState = "idle";
let startTime;
let timeout;

let scores = [];
let round = 0;
let retrying = false;

const totalRounds = 5;

// LOAD SAVED BEST SCORE
let best = Number(localStorage.getItem("neonBest")) || null;

if (best !== null) {
    bestScore.textContent = best + " ms";
}

// AUDIO SYSTEM
let audioContext;

function playSound(frequency, duration, type = "sine") {

    try {

        if (!audioContext) {
            audioContext = new (
                window.AudioContext || window.webkitAudioContext
            )();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.12, audioContext.currentTime);

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);

    } catch (error) {
        console.log("Audio unavailable:", error);
    }
}

// START NEW CHALLENGE
function startGame() {

    clearTimeout(timeout);

    scores = [];
    round = 0;
    retrying = false;

    lastScore.textContent = "--";
    averageScore.textContent = "--";

    // HIDE PREVIOUS RESULTS
    resultsPanel.hidden = true;
    roundResults.innerHTML = "";

    startRound();
}

// START OR RETRY ROUND
function startRound() {

    if (!retrying) {
        round++;
    }

    retrying = false;
    gameState = "waiting";

    playSound(350, 0.15);

    startBtn.disabled = true;
    startBtn.textContent = "WAIT FOR GREEN";

    status.textContent = `ROUND ${round} / ${totalRounds}`;

    message.textContent = "WAIT...";
    instruction.textContent = "Wait for the green signal";

    reactionBox.className = "reaction-box";

    reactionBox.classList.add("waiting");

    const randomDelay = Math.floor(Math.random() * 3000) + 2000;

    timeout = setTimeout(() => {

        if (gameState !== "waiting") return;

        gameState = "ready";
        startTime = performance.now();

        playSound(900, 0.25);

        reactionBox.className = "reaction-box go";

        message.textContent = "CLICK NOW!";
        instruction.textContent = "React as fast as possible";

        status.textContent = `ROUND ${round} / ${totalRounds} - GO!`;

    }, randomDelay);
}

// CHECK REACTION
function checkReaction() {

    // FALSE START
    if (gameState === "waiting") {

        clearTimeout(timeout);

        gameState = "retry";
        retrying = true;

        playSound(180, 0.4, "sawtooth");

        reactionBox.className = "reaction-box";

        message.textContent = "TOO EARLY!";
        instruction.textContent = "Same round! Try again.";

        status.textContent = "FALSE START DETECTED";

        startBtn.disabled = false;
        startBtn.textContent = "RETRY ROUND";

        return;
    }

    // SUCCESSFUL REACTION
    if (gameState === "ready") {

        const reactionTime = Math.round(
            performance.now() - startTime
        );

        scores.push(reactionTime);

        gameState = "finished";

        playSound(1200, 0.2);

        message.textContent = reactionTime + " ms";
        instruction.textContent = `ROUND ${round} COMPLETED`;

        reactionBox.className = "reaction-box";

        lastScore.textContent = reactionTime + " ms";

        status.textContent = `ROUND ${round} COMPLETED`;

        if (round < totalRounds) {

            startBtn.disabled = true;
            startBtn.textContent = "NEXT ROUND...";

            timeout = setTimeout(() => {
                startRound();
            }, 1500);

        } else {

            finishGame();

        }
    }
}

// DISPLAY ROUND SCORES
function displayResults() {

    roundResults.innerHTML = "";

    scores.forEach((score, index) => {

        const card = document.createElement("div");
card.className = "round-score";

// Highlight the fastest round
if (score === Math.min(...scores)) {
    card.classList.add("fastest-round");
}

        const heading = document.createElement("h4");
        heading.textContent = `ROUND ${index + 1}`;

        const result = document.createElement("p");
        result.textContent = `${score} ms`;

        card.appendChild(heading);
        card.appendChild(result);

        roundResults.appendChild(card);
    });
}

// PERFORMANCE MESSAGE
function getPerformanceMessage(average) {

    if (average < 200) {
        return "INCREDIBLE REFLEXES!";
    }

    if (average < 250) {
        return "EXCELLENT PERFORMANCE!";
    }

    if (average < 350) {
        return "GREAT REFLEXES!";
    }

    if (average < 450) {
        return "GOOD EFFORT!";
    }

    return "KEEP TRAINING!";
}

// FINISH CHALLENGE
function finishGame() {

    gameState = "finished";

    const total = scores.reduce((a, b) => a + b, 0);
    const average = Math.round(total / scores.length);

    const sessionBest = Math.min(...scores);

    averageScore.textContent = average + " ms";

    // UPDATE ALL-TIME BEST
    if (best === null || sessionBest < best) {

        best = sessionBest;

        localStorage.setItem("neonBest", best);

        bestScore.textContent = best + " ms";
    }

    // UPDATE RESULTS PANEL
    displayResults();

    finalAverage.textContent = average + " ms";
    sessionBestDisplay.textContent = sessionBest + " ms";

    performanceMessage.textContent =
        getPerformanceMessage(average);

    resultsPanel.hidden = false;

    message.textContent = "CHALLENGE COMPLETE!";
    instruction.textContent = `Average reaction: ${average} ms`;

    status.textContent = "ALL 5 ROUNDS COMPLETED";

    startBtn.disabled = false;
    startBtn.textContent = "PLAY AGAIN";
}

// BUTTON EVENT
startBtn.addEventListener("click", () => {

    if (gameState === "idle" || gameState === "finished") {
        startGame();
    }

    else if (gameState === "retry") {
        startRound();
    }

});

// REACTION BOX EVENT
reactionBox.addEventListener("click", checkReaction);
