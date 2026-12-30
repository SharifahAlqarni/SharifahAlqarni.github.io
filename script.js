// Intro screen
document.addEventListener("DOMContentLoaded", function () {
  var intro = document.getElementById("preloader");

  var seen = false;
  try { seen = sessionStorage.getItem("introSeen") === "yes"; } catch (e) {}

  if (!intro || seen) {
    if (intro) intro.remove();
    document.body.classList.add("ready");
    return;
  }
  try { sessionStorage.setItem("introSeen", "yes"); } catch (e) {}

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var INTRO_TIME = reduceMotion ? 1200 : 4800;   
  var startTime = Date.now();
  var done = false;

  document.body.style.overflow = "hidden";   

  function closeIntro() {
    if (done) return;
    done = true;
    intro.classList.add("hide");
    document.body.classList.add("ready");
    document.body.style.overflow = "";
    setTimeout(function () { intro.remove(); }, 1000);
  }

  function whenReady() {
    var left = Math.max(0, INTRO_TIME - (Date.now() - startTime));
    setTimeout(closeIntro, left);
  }

  if (document.readyState === "complete") {
    whenReady();
  } else {
    window.addEventListener("load", whenReady);
  }
  
  setTimeout(closeIntro, 8000);
});