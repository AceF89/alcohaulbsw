/* ============================================================
   AlcoHaul BSW — robust birthdate age-gate (21+)
   Blocks all content until the visitor enters a birthdate and
   is verified to be 21 or older. Choice remembered per browser.
   Included site-wide via <script src="/age-gate.js" defer></script>
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "absw_age_verified_v1";
  var MIN_AGE = 21;

  // Already verified in this browser? Do nothing.
  try {
    if (window.localStorage && localStorage.getItem(STORAGE_KEY) === "1") return;
  } catch (e) { /* storage blocked — still show the gate */ }

  function build() {
    // Prevent the page behind the gate from scrolling.
    var htmlEl = document.documentElement;
    var prevOverflow = htmlEl.style.overflow;
    htmlEl.style.overflow = "hidden";

    var overlay = document.createElement("div");
    overlay.id = "abswAgeGate";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Age verification");

    overlay.innerHTML = [
      '<div class="absw-ag-card">',
      '  <div class="absw-ag-mark">🥃</div>',
      '  <h1 class="absw-ag-title">AlcoHaul <b>BSW</b></h1>',
      '  <p class="absw-ag-lead">You must be <strong>21 or older</strong> to enter this site.<br>Please confirm your date of birth.</p>',
      '  <div class="absw-ag-fields">',
      '    <label>Month<select id="abswAgM" aria-label="Birth month"></select></label>',
      '    <label>Day<select id="abswAgD" aria-label="Birth day"></select></label>',
      '    <label>Year<select id="abswAgY" aria-label="Birth year"></select></label>',
      '  </div>',
      '  <p class="absw-ag-error" id="abswAgErr" role="alert"></p>',
      '  <button type="button" class="absw-ag-btn" id="abswAgEnter">Enter site</button>',
      '  <p class="absw-ag-fine">By entering you agree to our <a href="/termsandconditions" target="_blank" rel="noopener">Terms</a> &amp; <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>. Please drink responsibly.</p>',
      '</div>'
    ].join("");

    var style = document.createElement("style");
    style.textContent = [
      "#abswAgeGate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;",
      "background:radial-gradient(1200px 500px at 80% -10%,rgba(201,162,75,.18),transparent 60%),linear-gradient(180deg,#145139 0%,#0f3d2e 55%,#0c3326 100%);",
      "font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;}",
      "#abswAgeGate *{box-sizing:border-box}",
      ".absw-ag-card{width:100%;max-width:440px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:34px 30px;text-align:center;color:#eef2ee;box-shadow:0 20px 60px rgba(0,0,0,.35)}",
      ".absw-ag-mark{width:56px;height:56px;margin:0 auto 14px;border-radius:14px;background:#0f3d2e;color:#c9a24b;display:flex;align-items:center;justify-content:center;font-size:1.7rem;border:1px solid rgba(201,162,75,.4)}",
      ".absw-ag-title{font-family:'Playfair Display',Georgia,serif;font-weight:700;font-size:1.9rem;margin:0 0 .4em;color:#fff}",
      ".absw-ag-title b{color:#c9a24b}",
      ".absw-ag-lead{color:#cfe0d6;font-size:1rem;line-height:1.5;margin:0 0 1.4em}",
      ".absw-ag-fields{display:flex;gap:10px;justify-content:center;margin-bottom:10px}",
      ".absw-ag-fields label{flex:1;display:flex;flex-direction:column;gap:6px;font-size:.72rem;text-transform:uppercase;letter-spacing:.1em;color:#9fb6a9;text-align:left}",
      ".absw-ag-fields select{width:100%;padding:.7rem .6rem;border-radius:10px;border:1.5px solid rgba(255,255,255,.18);background:#0f3d2e;color:#fff;font-size:1rem;font-family:inherit}",
      ".absw-ag-fields select:focus{outline:none;border-color:#c9a24b}",
      ".absw-ag-error{min-height:1.2em;margin:.3em 0 .6em;color:#ffd0c4;font-size:.9rem;font-weight:600}",
      ".absw-ag-btn{width:100%;padding:.9rem 1.5rem;border:0;border-radius:999px;background:#c9a24b;color:#0f3d2e;font-weight:700;font-size:1.05rem;cursor:pointer;transition:.18s}",
      ".absw-ag-btn:hover{background:#b08a35}",
      ".absw-ag-fine{margin:1.2em 0 0;font-size:.78rem;color:#9fb6a9;line-height:1.5}",
      ".absw-ag-fine a{color:#c9a24b;text-decoration:underline}",
      ".absw-ag-blocked .absw-ag-fields,.absw-ag-blocked .absw-ag-btn{display:none}"
    ].join("");

    (document.head || document.documentElement).appendChild(style);
    document.body.appendChild(overlay);

    var mSel = overlay.querySelector("#abswAgM");
    var dSel = overlay.querySelector("#abswAgD");
    var ySel = overlay.querySelector("#abswAgY");
    var err = overlay.querySelector("#abswAgErr");
    var card = overlay.querySelector(".absw-ag-card");

    var months = ["Month","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var i;
    for (i = 0; i < months.length; i++) {
      mSel.add(new Option(months[i], i === 0 ? "" : String(i)));
    }
    dSel.add(new Option("Day", ""));
    for (i = 1; i <= 31; i++) dSel.add(new Option(String(i), String(i)));
    var nowY = new Date().getFullYear();
    ySel.add(new Option("Year", ""));
    for (i = nowY; i >= nowY - 110; i--) ySel.add(new Option(String(i), String(i)));

    function ageFrom(y, m, d) {
      var today = new Date();
      var age = today.getFullYear() - y;
      var mDiff = (today.getMonth() + 1) - m;
      if (mDiff < 0 || (mDiff === 0 && today.getDate() < d)) age--;
      return age;
    }

    function verify() {
      var y = parseInt(ySel.value, 10);
      var m = parseInt(mSel.value, 10);
      var d = parseInt(dSel.value, 10);
      if (!y || !m || !d) { err.textContent = "Please select your full date of birth."; return; }
      // basic real-date check
      var test = new Date(y, m - 1, d);
      if (test.getFullYear() !== y || test.getMonth() !== m - 1 || test.getDate() !== d) {
        err.textContent = "That date doesn't look right. Please check it."; return;
      }
      var age = ageFrom(y, m, d);
      if (age >= MIN_AGE) {
        try { if (window.localStorage) localStorage.setItem(STORAGE_KEY, "1"); } catch (e) {}
        htmlEl.style.overflow = prevOverflow;
        overlay.parentNode && overlay.parentNode.removeChild(overlay);
      } else {
        card.classList.add("absw-ag-blocked");
        err.textContent = "Sorry — you must be 21 or older to use AlcoHaul BSW.";
      }
    }

    overlay.querySelector("#abswAgEnter").addEventListener("click", verify);
    overlay.addEventListener("keydown", function (e) { if (e.key === "Enter") verify(); });
    setTimeout(function () { mSel.focus(); }, 50);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
