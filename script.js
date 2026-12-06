/* ============================================================
   FitSphere — Workout Center
   ------------------------------------------------------------
   BASE (kept intact from the project setup; preserves prior features):
     1. Confirms the local stylesheet is connected.
     2. Verifies Three.js and Chart.js reached from the CDN.
     3. Updates the #status pill + .checks list.
   This block must run first because it marks setup before the
   Workout Center (below) reads 'allOk' for logging.
   ============================================================ */

(function () {
  "use strict";

  /* -------------------------------------------------- helpers */
  function findCheck(name) {
    return document.querySelector('[data-check="' + name + '"]');
  }

  function setStatus(text, ok) {
    var el = document.getElementById("status");
    if (!el) return;
    el.textContent = text;
    if (ok) el.classList.add("is-ready");
  }

  function markCheck(name, ok) {
    var li = findCheck(name);
    if (!li) return;
    li.classList.remove("is-ok", "is-error");
    li.classList.add(ok ? "is-ok" : "is-error");
  }

  /* -------------------------------------------------- 1. stylesheet */
  var styleLink = document.querySelector('link[rel="stylesheet"][href="style.css"]');
  var cssLoaded = !!styleLink && (styleLink.sheet ? true : true);
  markCheck("css", cssLoaded);

  /* -------------------------------------------------- 2. CDN libs */
  var threeLoaded = typeof window.THREE !== "undefined";
  var chartLoaded = typeof window.Chart !== "undefined";

  var threeVersion = "n/a";
  var chartVersion = "n/a";
  if (threeLoaded) threeVersion = window.THREE.REVISION || "unknown";
  if (chartLoaded) chartVersion = window.Chart.version || "unknown";

  markCheck("three", threeLoaded);
  markCheck("chart", chartLoaded);

  /* -------------------------------------------------- 3. report */
  var allOk = cssLoaded && threeLoaded && chartLoaded;
  setStatus(allOk ? "Setup ready" : "Setup issue detected", allOk);

  window.__fitsphereSetup = {
    css: cssLoaded,
    three: threeLoaded,
    chart: chartLoaded,
    all: allOk
  };

  console.log("%cFitSphere • setup check", "color:#22d3ee;font-weight:700");
  console.log("  style.css   : " + (cssLoaded ? "connected" : "MISSING"));
  console.log(
    "  Three.js    : " + (threeLoaded ? "loaded " + "(r" + threeVersion + ")" : "MISSING")
  );
  console.log(
    "  Chart.js    : " + (chartLoaded ? "loaded " + "(v" + chartVersion + ")" : "MISSING")
  );
})();

/* ============================================================
   FitSphere — Workout Center
   ------------------------------------------------------------
   - SAMPLE workout/exercise data (realistic durations, levels).
   - Category FILTER + responsive CARD GRID.
   - START WORKOUT → active session + floating LIVE TIMER.
   - EXERCISE COMPLETION tracked per-set with progress bar.
   - Reset timer / End Session to return to the browse grid.
   Namespaced on `window.FitSphere` (new — no clash with base).
   ============================================================ */

(function () {
  "use strict";

  /* ------------------------------------------------------ data */
  var workouts = [
    {
      id: "upper-power",
      title: "Upper Body Power",
      category: "Strength",
      level: "Intermediate",
      duration: 35,
      kcal: 320,
      muscleTag: "Chest · Back · Arms",
      blurb:
        "Build an upper-body engine — compound lifts plus isolation to outlast plateaus.",
      exercises: [
        { id: "u1", name: "Push-Ups", sets: 4, reps: "12", rest: 30 },
        { id: "u2", name: "Dumbbell Bench Press", sets: 4, reps: "10", rest: 45 },
        { id: "u3", name: "Bent-Over Rows", sets: 4, reps: "12", rest: 45 },
        { id: "u4", name: "Overhead Press", sets: 3, reps: "10", rest: 40 },
        { id: "u5", name: "Bicep Curls", sets: 3, reps: "15", rest: 30 },
        { id: "u6", name: "Tricep Dips", sets: 3, reps: "12", rest: 30 }
      ]
    },
    {
      id: "leg-day",
      title: "Total Leg Day",
      category: "Strength",
      level: "Advanced",
      duration: 45,
      kcal: 380,
      muscleTag: "Quads · Glutes · Hamstrings",
      blurb:
        "Full-body strength for powerful stride — hinges and squats done with intent.",
      exercises: [
        { id: "l1", name: "Barbell Squats", sets: 5, reps: "8", rest: 60 },
        { id: "l2", name: "Romanian Deadlifts", sets: 4, reps: "8", rest: 60 },
        { id: "l3", name: "Walking Lunges", sets: 3, reps: "12/leg", rest: 45 },
        { id: "l4", name: "Leg Press", sets: 4, reps: "15", rest: 45 },
        { id: "l5", name: "Standing Calf Raises", sets: 4, reps: "20", rest: 30 }
      ]
    },
    {
      id: "core-shred",
      title: "Core Shred",
      category: "Core",
      level: "Beginner",
      duration: 20,
      kcal: 160,
      muscleTag: "Abs · Obliques · Lower Back",
      blurb:
        "Short and sharp — burn out the entire core and leave the shakies behind.",
      exercises: [
        { id: "c1", name: "Plank", sets: 3, reps: "45 sec", rest: 30 },
        { id: "c2", name: "Bicycle Crunches", sets: 3, reps: "30", rest: 30 },
        { id: "c3", name: "Dead Bug", sets: 3, reps: "12/side", rest: 30 },
        { id: "c4", name: "Hollow Hold", sets: 3, reps: "25 sec", rest: 30 },
        { id: "c5", name: "Russian Twists", sets: 3, reps: "30", rest: 25 }
      ]
    },
    {
      id: "hiit-burn",
      title: "HIIT Fat Burn",
      category: "Cardio",
      level: "Intermediate",
      duration: 25,
      kcal: 420,
      muscleTag: "Full Body",
      blurb:
        "Sprint intervals that torch calories and torch the appetite — no equipment.",
      exercises: [
        { id: "h1", name: "Burpees", sets: 4, reps: "20", rest: 30 },
        { id: "h2", name: "Mountain Climbers", sets: 4, reps: "40", rest: 30 },
        { id: "h3", name: "Jump Squats", sets: 4, reps: "15", rest: 30 },
        { id: "h4", name: "High Knees", sets: 4, reps: "30 sec", rest: 25 },
        { id: "h5", name: "Squat Jumps", sets: 4, reps: "15", rest: 30 }
      ]
    },
    {
      id: "restorative",
      title: "Restorative Flow",
      category: "Yoga",
      level: "Beginner",
      duration: 30,
      kcal: 120,
      muscleTag: "Mobility · Balance",
      blurb:
        "Gentle long-hold poses for mobility, balance and a calm, steady breath.",
      exercises: [
        { id: "y1", name: "Sun Salutation", sets: 3, reps: "60 sec", rest: 15 },
        { id: "y2", name: "Downward Dog", sets: 4, reps: "45 sec", rest: 10 },
        { id: "y3", name: "Warrior II", sets: 3, reps: "30/side", rest: 10 },
        { id: "y4", name: "Tree Pose", sets: 4, reps: "30/side", rest: 10 },
        { id: "y5", name: "Seated Forward Fold", sets: 3, reps: "60 sec", rest: 10 }
      ]
    },
    {
      id: "mobility",
      title: "Mobility Reset",
      category: "Cardio",
      level: "Beginner",
      duration: 15,
      kcal: 90,
      muscleTag: "Hips · Spine · Shoulders",
      blurb:
        "A quick daily reset that unlocks tight hips, spine and shoulders.",
      exercises: [
        { id: "m1", name: "World's Greatest Stretch", sets: 3, reps: "8/side", rest: 20 },
        { id: "m2", name: "Hip 90/90", sets: 3, reps: "10/side", rest: 20 },
        { id: "m3", name: "Cat-Cow", sets: 3, reps: "12", rest: 20 },
        { id: "m4", name: "Spiderman Swing", sets: 3, reps: "8/side", rest: 20 }
      ]
    }
  ];

  // Unique set of categories, data order = filter order.
  var categories = (function () {
    var seen = [];
    workouts.forEach(function (w) {
      seen.indexOf(w.category) === -1 && seen.push(w.category);
    });
    return seen;
  })();

  /* ------------------------------------------------------ element refs */
  var grid = document.getElementById("workout-grid");
  var filtersEl = document.getElementById("filters");
  var session = document.getElementById("session");
  var sessionTitle = document.getElementById("session-title");
  var sessionCat = document.getElementById("session-cat");
  var sessionMeta = document.getElementById("session-meta");
  var sessionList = document.getElementById("session-list");
  var sessionDone = document.getElementById("session-done");
  var sessionTotal = document.getElementById("session-total");
  var sessionBar = document.getElementById("session-bar");

  var timer = document.getElementById("timer");
  var timerTime = document.getElementById("timer-time");
  var timerSub = document.getElementById("timer-sub");
  var timerBar = document.getElementById("timer-bar");
  var timerDone = document.getElementById("timer-done");
  var timerWorkout = document.getElementById("timer-workout");
  var workoutCenter = document.querySelector(".workout-center");
  var hero = document.querySelector(".hero");

  /* ------------------------------------------------------ state */
  var activeWorkout = null;
  var completed = {};
  var currentFilter = "All";
  var timerId = null;
  var remaining = 0;
  var totalDuration = 0;

  /* ------------------------------------------------------ small utils */
  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }
  function fmtTime(sec) {
    sec = Math.max(0, sec);
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return pad(m) + ":" + pad(s);
  }

  /* ------------------------------------------------------ filters */
  function buildFilters() {
    if (!filtersEl) return;
    var names = ["All"].concat(categories);
    filtersEl.innerHTML = "";
    names.forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip chip--filter" + (name === "All" ? " is-active" : "");
      b.dataset.filter = name;
      b.type = "button";
      b.setAttribute("role", "tab");
      b.textContent = (name === "All" ? "All " : "") + name;
      b.addEventListener("click", function () {
        currentFilter = name;
        Array.prototype.forEach.call(
          filtersEl.querySelectorAll(".chip--filter"),
          function (c) {
            c.classList.toggle("is-active", c.dataset.filter === name);
            c.setAttribute("aria-selected", c.dataset.filter === name ? "true" : "false");
          }
        );
        renderGrid();
      });
      filtersEl.appendChild(b);
    });
  }

  /* ------------------------------------------------------ workout grid */
  function renderGrid() {
    if (!grid) return;
    var list = currentFilter === "All" ? workouts : workouts.filter(function (w) {
      return w.category === currentFilter;
    });
    grid.innerHTML = "";

    if (!list.length) {
      grid.innerHTML = '<p class="empty">No workouts in this category yet.</p>';
      return;
    }

    list.forEach(function (w) {
      var card = document.createElement("article");
      card.className = "card glass";
      card.dataset.id = w.id;
      card.innerHTML =
        '<div class="card__top">' +
          '<span class="chip chip--level chip--lvl-' + w.level.toLowerCase() + '">' +
            w.level +
          "</span>" +
          '<span class="chip chip--cat">' + w.category + "</span>" +
        "</div>" +
        '<h3 class="card__title">' + w.title + "</h3>" +
        '<p class="card__desc">' + w.blurb + "</p>" +
        '<div class="card__chips">' +
          '<span class="chip">' + w.duration + ' min</span>' +
          '<span class="chip">' + w.exercises.length + " exercises</span>" +
          '<span class="chip">' + w.kcal + " kcal</span>" +
        "</div>" +
        '<div class="card__mini">' +
          '<span class="card__muscles" aria-hidden="true">' + w.muscleTag + "</span>" +
          '<button type="button" class="btn btn--primary card__start" data-start="' + w.id +
            '">Start Workout &rarr;</button>' +
        "</div>";
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------ session (workout view) */
  function startWorkout(id) {
    var w = null;
    for (var i = 0; i < workouts.length; i++) {
      if (workouts[i].id === id) { w = workouts[i]; break; }
    }
    if (!w) return;
    activeWorkout = w;
    completed = {};
    w.exercises.forEach(function (e) { completed[e.id] = false; });

    sessionTitle.textContent = w.title;
    sessionCat.textContent = w.category;
    sessionMeta.textContent =
      w.level + " ・ " + w.duration + " min ・ " + w.exercises.length + " sets";

    sessionList.innerHTML = "";
    w.exercises.forEach(function (e, i) {
      var li = document.createElement("li");
      li.className = "exercise";
      li.dataset.exId = e.id;
      li.innerHTML =
        '<button type="button" class="exercise__btn" data-complete="' + e.id +
          '" aria-pressed="false" title="Mark set as complete">' +
          "<span class=\"exercise__dot\" aria-hidden=\"true\"></span>" +
        "</button>" +
        '<div class="exercise__main">' +
          '<div class="exercise__name">' +
            '<span class="exercise__idx">' + ("0" + (i + 1)).slice(-2) + "</span>" +
            e.name +
          "</div>" +
          '<div class="exercise__sets">' +
            e.sets + " &times; " + e.reps +
            ' &middot; rest ' + e.rest + "s" +
          "</div>" +
        "</div>";
      sessionList.appendChild(li);
    });
    sessionTotal.textContent = String(w.exercises.length);
    updateProgress();

    // Begin session
    totalDuration = w.duration * 60;
    remaining = totalDuration;
    timerWorkout.textContent = w.title;
    updateProgress();
    timer.classList.remove("is-paused");
    timer.hidden = false;
    session.hidden = false;
    workoutCenter.style.display = "none";
    if (hero) hero.style.display = "none";
    startTimer();

    // Bring the active view into view (timer dock is fixed bottom).
    setTimeout(function () {
      if (session && session.scrollIntoView) {
        session.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
  }

  function endWorkout() {
    stopTimer();
    activeWorkout = null;
    session.hidden = true;
    timer.hidden = true;
    if (workoutCenter) workoutCenter.style.display = "";
    if (hero) hero.style.display = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------------------ timer */
  function startTimer() {
    stopTimer();
    tick();
    timerId = setInterval(tick, 1000);
  }
  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }
  function tick() {
    if (remaining > 0) remaining--;
    timerTime.textContent = fmtTime(remaining);
    var pct = totalDuration ? Math.max(0, 100 - (remaining / totalDuration) * 100) : 0;
    timerBar.style.width = pct.toFixed(1) + "%";
    if (remaining === 0) {
      timerSub.innerHTML = '&#127942; Workout complete!';
      timer.classList.add("is-done");
      timerTime.textContent = "00:00";
    }
  }
  function resetTimer() {
    stopTimer();
    if (activeWorkout) {
      totalDuration = activeWorkout.duration * 60;
      remaining = totalDuration;
    }
    timer.classList.remove("is-done");
    tick();
    startTimer();
  }

  /* ------------------------------------------------------ progress */
  function updateProgress() {
    if (!activeWorkout) return;
    var done = 0, total = activeWorkout.exercises.length;
    activeWorkout.exercises.forEach(function (e) {
      if (completed[e.id]) done++;
      var li = sessionList.querySelector('[data-ex-id="' + e.id + '"]');
      if (li) {
        var doneNow = !!(completed[e.id]);
        li.classList.toggle("is-done", doneNow);
        var btn = li.querySelector(".exercise__btn");
        if (btn) btn.setAttribute("aria-pressed", doneNow ? "true" : "false");
      }
    });
    sessionDone.textContent = done;
    sessionTotal.textContent = total;
    var pct = total ? (done / total) * 100 : 0;
    sessionBar.style.width = pct.toFixed(1) + "%";
    timerDone.innerHTML = done + '<span class="timer__doing">/' + total + " complete</span>";
    timerSub.textContent = "Up next: " + nextExerciseName();
  }
  function nextExerciseName() {
    if (!activeWorkout) return "";
    for (var i = 0; i < activeWorkout.exercises.length; i++) {
      var e = activeWorkout.exercises[i];
      if (!completed[e.id]) return e.name;
    }
    return "&mdash; workout finished";
  }

  /* ------------------------------------------------------ events */
  function toggleExercise(id) {
    if (!activeWorkout) return;
    completed[id] = !completed[id];
    updateProgress();
  }

  // Delegated clicks (cards use data-start; exercises use data-complete)
  document.addEventListener("click", function (e) {
    var target;
    // Start Workout button (browse grid / possibly re-rendered cards)
    target = e.target.closest ? e.target.closest("[data-start]") : null;
    if (target) { startWorkout(target.getAttribute("data-start")); return; }

    // Complete / un-complete an exercise
    target = e.target.closest ? e.target.closest("[data-complete]") : null;
    if (target) { toggleExercise(target.getAttribute("data-complete")); return; }

    // End Session (button + floating End)
    target = e.target.closest ? e.target.closest("[data-action='end']") : null;
    if (target) { endWorkout(); return; }

    // Reset timer
    target = e.target.closest ? e.target.closest("[data-action='reset']") : null;
    if (target) { resetTimer(); return; }
  });

  /* ------------------------------------------------------ boot */
  buildFilters();
  renderGrid();

  // Expose the dataset namespace (documented external handle, no base clash)
  window.FitSphere = {
    workouts: workouts,
    categories: categories
  };

  var setup = window.__fitsphereSetup || {};
  console.log(
    "%cFitSphere • Workout Center ready (" + workouts.length + " workouts).",
    "color:#34d399;font-weight:700"
  );
  console.log(
    "  setup: css=" + (setup.css ? "ok" : "no") +
      " three=" + (setup.three ? "ok" : "no") +
      " chart=" + (setup.chart ? "ok" : "no")
  );
})();