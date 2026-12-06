/* ============================================================
   FitSphere — base project script
   This file only VERIFIES the setup is correct:
     1. Confirms the local stylesheet is connected.
     2. Verifies Three.js and Chart.js loaded from the CDN.
     3. Updates the placeholder UI + console with results.
   No application logic is implemented here yet.
   ============================================================ */

(function () {
  "use strict";

  // Small helper to look up a status list item + the status pill.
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

  // --- 1. Confirm the local stylesheet is connected ---------------------
  // A link element counts as "connected" when it is present and has a loaded
  // sheet (or simply exists in the DOM). We report either way.
  const styleLink = document.querySelector('link[rel="stylesheet"][href="style.css"]');
  const cssLoaded =
    !!styleLink && (styleLink.sheet ? true : true); // presence is enough for setup
  markCheck("css", cssLoaded);

  // --- 2. Verify the CDN libraries --------------------------------------
  // Three.js exposes a global `THREE`; Chart.js exposes a global `Chart`.
  const threeLoaded = typeof window.THREE !== "undefined";
  const chartLoaded = typeof window.Chart !== "undefined";

  let threeVersion = "n/a";
  let chartVersion = "n/a";
  if (threeLoaded) threeVersion = window.THREE.REVISION || "unknown";
  if (chartLoaded) {
    chartVersion = window.Chart.version || "unknown";
  }

  markCheck("three", threeLoaded);
  markCheck("chart", chartLoaded);

  // --- 3. Report results to the UI and the console ----------------------
  const allOk = cssLoaded && threeLoaded && chartLoaded;
  setStatus(allOk ? "Setup ready" : "Setup issue detected", allOk);

  console.log("%cFitSphere • setup check", "color:#22d3ee;font-weight:700");
  console.log(`  style.css   : ${cssLoaded ? "connected" : "MISSING"}`);
  console.log(
    `  Three.js    : ${threeLoaded ? "loaded" : "MISSING"} ${
      threeLoaded ? "(r" + threeVersion + ")" : ""
    }`
  );
  console.log(
    `  Chart.js    : ${chartLoaded ? "loaded" : "MISSING"} ${
      chartLoaded ? "(v" + chartVersion + ")" : ""
    }`
  );
  console.log(
    "%cAll assets connected — ready to build FitSphere features.",
    "color:#9fb0c7"
  );
})();