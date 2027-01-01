(function () {
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  function carousel(box, items, onChange) {
    var n = items.length, turn = 0, x0 = 0;
    function go(t) {
      turn = t;
      items.forEach(function (el, i) {
        var d = ((i - turn) % n + n) % n;
        if (d > n / 2) d -= n;
        el.style.setProperty("--d", d);
        el.dataset.pos = Math.abs(d) > 2 ? "out" : Math.abs(d);
        el.onclick = d ? function () { go(turn + d); } : null;
      });
      if (onChange) onChange(((turn % n) + n) % n);
    }
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(turn + (dx < 0 ? 1 : -1));
    });
    go(0);
    return function (step) { go(turn + step); };
  }
  function arrows(box, move, off) {
    var nav = document.createElement("div");
    nav.className = "arrows";
    [["‹", -1, "Previous"], ["›", 1, "Next"]].forEach(function (a) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = a[0]; b.disabled = off;
      b.setAttribute("aria-label", a[2]);
      b.onclick = function () { move(a[1]); };
      nav.appendChild(b);
    });
    box.appendChild(nav);
  }

  var skills = [
    ["Programming", "HTML &amp; CSS, and programming fundamentals.", "M38 32 14 60l24 28M82 32l24 28-24 28M45 60h1M60 60h1M75 60h1"],
    ["Security", "Cybersecurity, information security, GRC and SOC fundamentals.", "M32 54h56v48H32ZM42 54V38a18 18 0 0 1 36 0v16M60 72v12"],
    ["Networking", "Computer networks, TCP/IP, network security and management.", "M60 30 28 84h64L60 30ZM60 12a9 9 0 1 0 .1 0M25 80a9 9 0 1 0 .1 0M95 80a9 9 0 1 0 .1 0"],
    ["IT and professional", "IT infrastructure, enterprise systems, documentation and Git.", "M22 18h76v24H22ZM22 48h76v24H22ZM22 78h76v24H22ZM34 30h6M34 60h6M34 90h6"]
  ];
  var orbit = $("skill-orbit");
  orbit.innerHTML = '<div class="stage">' + skills.map(function (s) {
    return '<button type="button" class="ball" aria-label="' + s[0] + '"><svg viewBox="0 0 120 120"><path pathLength="1" d="' + s[2] + '"/></svg></button>';
  }).join("") + '</div><div class="caption" aria-live="polite"></div>';
  var turnSkills = carousel(orbit, [].slice.call(orbit.querySelectorAll(".ball")), function (i) {
    orbit.lastChild.innerHTML = "<h3>" + skills[i][0] + "</h3><p>" + skills[i][1] + "</p>";
  });
  var paused = false;
  ["pointerenter", "touchstart", "focusin"].forEach(function (e) { orbit.addEventListener(e, function () { paused = true; }, { passive: true }); });
  orbit.addEventListener("pointerleave", function () { paused = false; });
  if (!calm) setInterval(function () { if (!paused) turnSkills(1); }, 4500);

  var pbox = $("project-slider");
   pbox.innerHTML = PROJECTS.map(function (p) {
    var pic = '<div class="window"><i></i><i></i><i></i><b>' + p.title + '</b><span></span><span></span></div>';
    if (p.art === "siem") {
      pic = '<div class="art siem"><header>mini-SIEM<em>SSH logs</em></header>' +
        '<p><b>FAIL</b>5 failed logins in 1 minute</p>' +
        '<p><b class="high">ALERT</b>brute force detected</p>' +
        '<p><b class="warn">WARN</b>success after failures</p>' +
        '<div class="bars">' + [30, 42, 35, 55, 40, 100, 82, 38, 28, 46].map(function (h) {
          return '<u style="height:' + h + '%"' + (h > 80 ? ' class="high"' : '') + '></u>';
        }).join("") + '</div></div>';
    }
    if (p.art === "logo") {
      var lines = "";
      for (var i = 0; i < 12; i++) {
                lines += '<path d="M-800 ' + (100 + i * 6) + 'q100 ' + (95 - i * 9) + ' 200 0' + ' t200 0'.repeat(5) + '"/>';
      }
      pic = '<div class="art brandart"><svg class="lines" viewBox="0 0 400 270" preserveAspectRatio="none">' + lines +
        '</svg><svg class="qs" viewBox="500 340 260 490"><path d="' + LOGO.q + '"/><path d="' + LOGO.s + '"/></svg></div>';
    }
    return '<a class="project" href="project.html?id=' + p.id + '">' + pic +
      '<div><h3>' + p.title + "</h3><p>" + p.summary + "</p></div></a>";
  }).join("");
  var slides = [].slice.call(pbox.children), at = 0;
  function showProject(step) {
    at = (at + step + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.hidden = i !== at; });
  }
  showProject(0);
  arrows(pbox, showProject, slides.length < 2);
    pbox.classList.add("wait");
  new IntersectionObserver(function (e, o) {
    if (e[0].isIntersecting) { pbox.classList.remove("wait"); o.disconnect(); }
  }, { threshold: 0.4 }).observe(pbox);
    // Portfolio waves
  var art = pbox.querySelector(".brandart");
  if (art) {
    var frame;
    var drawArt = function (phase) {
      art.querySelectorAll(".lines path").forEach(function (path, i) {
        var d = "";
        for (var px = 0; px <= 400; px += 10) {
          var k = px / 100;
          var y = 135 + Math.sin(k + phase + i * 0.09) * 38 + (i - 6) * (5 + 4 * Math.sin(k + phase * 0.5));
          d += (px ? "L" : "M") + px + " " + y.toFixed(1);
        }
        path.setAttribute("d", d);
      });
    };
    drawArt(0);
    new IntersectionObserver(function (e) {
      cancelAnimationFrame(frame);
      if (!e[e.length - 1].isIntersecting || calm) return;
      var start = null;
      frame = requestAnimationFrame(function step(t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / 4000);
        drawArt(2.5 * (1 - Math.pow(1 - p, 3)));
        if (p < 1) frame = requestAnimationFrame(step);
      });
    }, { threshold: 0.4 }).observe(art);
  }

  var by = {};
  CERTIFICATES.forEach(function (c) { (by[c.issuer] = by[c.issuer] || []).push(c); });
  var flow = $("cert-flow");
  flow.innerHTML = '<div class="flow">' + Object.keys(by).map(function (name) {
    return '<div class="cert"><ul>' + by[name].map(function (c) {
      var t = c.link ? '<a href="' + c.link.replace(/&/g, "&amp;") + '" target="_blank" rel="noopener">' + c.title + "</a>" : c.title;
      return "<li>" + t + (c.status === "in-progress" ? "<small>In progress</small>" : "") + "</li>";
    }).join("") + "</ul><h3>" + name + "</h3></div>";
  }).join("") + "</div>";
  arrows(flow, carousel(flow, [].slice.call(flow.querySelectorAll(".cert"))), false);

  var cv = document.createElement("canvas");
  cv.id = "waves"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  var x = cv.getContext("2d"), W, H;
  function draw(t) {
    var s = window.scrollY, time = calm ? 0 : (t || 0) / 2600;
    x.clearRect(0, 0, W, H);
    for (var i = 0; i < 22; i++) {
      x.beginPath();
      for (var px = 0; px <= W + 16; px += 16) {
        var k = px / W * 4;
        var y = H * 0.55 + Math.sin(s / 700) * H * 0.22 + Math.sin(k + time + s / 260 + i * 0.09) * H * 0.16 +
          Math.sin(k * 2.1 - time * 0.7 + s / 400) * 40 + (i - 11) * (6 + 5 * Math.sin(k + s / 350));
        px ? x.lineTo(px, y) : x.moveTo(px, y);
      }
      x.strokeStyle = "rgba(232,198,215," + (0.15 - Math.abs(i - 11) * 0.011) + ")";
      x.stroke();
    }
  }
  function size() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; draw(0); }
  window.addEventListener("resize", size);
  size();
  if (!calm) (function loop(t) { draw(t); requestAnimationFrame(loop); })(0);
})();
  var ids = ["top", "skills", "projects", "certificates", "contact"];
  var dots = document.createElement("nav");
  dots.className = "dots";
  dots.setAttribute("aria-label", "Sections");
  dots.innerHTML = ids.map(function (id) {
    return '<a href="#' + id + '" aria-label="' + id + '"></a>';
  }).join("");
  document.body.appendChild(dots);

  function mark() {
    var current = 0;
    ids.forEach(function (id, i) {
      if ($(id).getBoundingClientRect().top < window.innerHeight / 2) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = ids.length - 1;
    }
    [].forEach.call(dots.children, function (a, i) {
      a.classList.toggle("on", i === current);
    });
  }
  window.addEventListener("scroll", mark, { passive: true });
  window.addEventListener("resize", mark);
  mark();
  