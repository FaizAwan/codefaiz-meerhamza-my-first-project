/* FitSphere — lightweight interactive session */
const WORKOUT = [
  "Cat–Cow breathing",
  "Standing hip circle",
  "Dead-bug tempo",
  "Wall sliders",
  "Pallof press",
  "Plank to side reach",
  "Glute bridge march"
];

let currentStep = 5;           // 5 of 7 done (matches initial HTML state)
let workoutActive = false;
let elapsed = 0;              // seconds
let rafId = null;
let lastTs = 0;

/* ---------- element refs ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const gymGrid     = $("#workout-grid");
const filterBar   = $("#filters");
const timerTime   = $("#timer-time");
const timerBar    = $("#timer-bar");
const timerSub    = $("#timer-sub");
const timerTitle  = $("#session-title");
const timerWorkout= $("#timer-workout");
const timerDone   = $("#timer-done");
const sessionDone = $("#session-done");
const sessionTotal= $("#session-total");
const sessionBar  = $("#session-bar");
const sessionMeta = $("#session-meta");
const exercises   = $$("#session-list > li");

let TOTAL = WORKOUT.length;

/* ---------- state helpers ---------- */
function markCheck(index, done) {
  const item = $(`#timer-check-${WORKOUT[index]}`) ||
               exercises[index];
  if (!item) return;
  if (item.classList.contains("check-item")) {
    item.classList.toggle("is-ok", done);
    setTimeout(() => (item.style.opacity = done ? "1" : ".55"), 10);
  } else {
    item.classList.toggle("is-done", done);
  }
}

function setStatus(ready) {
  const s = $("#status");
  s.classList.toggle("is-ready", ready);
  s.innerHTML = ready
    ? `<span class="dot"></span>Engine preheated`
    : `<span class="dot" style="background:var(--muted)"></span>Standby`;
}

/* ---------- workout helpers ---------- */
function pad(n) { return String(n | 0).padStart(2, "0"); }
function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${pad(m)}:${pad(s)}`;
}

/* ---------- counters ---------- */
function updateProgress() {
  CURRENT_INDEX = Math.max(0, CURRENT_INDEX - 1);
  // progress bars
  sessionBar.style.width = (currentStep / TOTAL * 100) + "%";
  sessionDone.textContent = currentStep;
  sessionMeta.textContent = `${currentStep} / ${TOTAL} exercises`;
  timerDone.textContent = `${currentStep} / ${TOTAL}`;

  if (workoutActive) {
    // next exercise name
    const nextName = nextExerciseName();
    timerSub.textContent = nextName ? `${nextName} · set 1 of 3` : "Done — nice work.";
  }
}

function nextExerciseName() {
  if (currentStep >= TOTAL) return null;
  return WORKOUT[currentStep];
}

/* ---------- exercise list toggle ---------- */
document.getElementById("session-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".exercise__btn");
  if (!btn) return;
  toggleExercise(btn.closest(".exercise"));
});
function toggleExercise(el) {
  const i = Array.from(el.parentElement.children).indexOf(el);
  const li = el.closest("li");
  const done = !li.classList.contains("is-done");
  li.classList.toggle("is-done", done);
  el.setAttribute("aria-pressed", done);
  if (done) {
    currentStep++;
    markCheck(i, true);
  } else {
    currentStep--;
    markCheck(i, false);
  }
  updateProgress();
}

/* ---------- timer ---------- */
function startTimer() {
  stopTimer();
  lastTs = performance.now();
  const step = (ts) => {
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    elapsed += dt;
    timerTime.textContent = fmtTime(elapsed);
    // progress against 60s exercise
    const pct = Math.min(100, (elapsed % 60) / 60 * 100);
    timerBar.style.width = pct + "%";
    rafId = requestAnimationFrame(step);
  };
  rafId = requestAnimationFrame(step);
}
function stopTimer() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
}
function resetTimer() {
  stopTimer();
  elapsed = 0;
  timerTime.textContent = "00:00";
  timerBar.style.width = "0%";
  startTimer();
}

/* ---------- main workout controls ---------- */
document.getElementById("btn-start").addEventListener("click", () => {
  startWorkout();
});
document.getElementById("btn-reset").addEventListener("click", () => {
  resetTimer();
});
document.getElementById("btn-end").addEventListener("click", () => {
  endWorkout();
});

function startWorkout() {
  workoutActive = true;
  setStatus(true);
  startTimer();
  const name = nextExerciseName();
  if (name) {
    timerSub.textContent = `${name} · set 1 of 3`;
    timerTitle.textContent = "Mon · Mobility & Core";
  }
}
function endWorkout() {
  workoutActive = false;
  stopTimer();
  timerSub.textContent = `Completed in ${fmtTime(elapsed)} — recovery scheduled.`;
}