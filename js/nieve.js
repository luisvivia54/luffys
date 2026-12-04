/* =====================================================================
   NIEVE — copos ligeros en un <canvas>
   - Máximo ~60 copos, dibujados como círculos (muy barato de pintar).
   - Se pausa sola cuando la pestaña no está visible.
   - Quien la controla es app.js (botón de encender/apagar,
     prefers-reduced-motion y el flag de decoración en config.js).
   ===================================================================== */
window.LW_Nieve = (function () {
  "use strict";
  var canvas = document.getElementById("nieve");
  var vacio = { activar: function () {}, activa: function () { return false; } };
  if (!canvas || !canvas.getContext) return vacio;

  var ctx = canvas.getContext("2d");
  var copos = [];
  var w = 0, h = 0, raf = 0, ultimo = 0, encendida = false, timer = 0;

  function nuevo(alInicio) {
    return {
      x: Math.random() * w,
      y: alInicio ? Math.random() * h : -8,
      r: 1 + Math.random() * 2.2,
      v: 14 + Math.random() * 26, // px por segundo
      fase: Math.random() * 6.28,
      amp: 6 + Math.random() * 16,
      a: 0.35 + Math.random() * 0.4,
      oro: Math.random() < 0.12,
    };
  }

  function medir() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(60, Math.max(22, w / 24)));
    while (copos.length < n) copos.push(nuevo(true));
    copos.length = n;
  }

  function cuadro(t) {
    var dt = Math.min(0.05, (t - ultimo) / 1000 || 0.016);
    ultimo = t;
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < copos.length; i++) {
      var c = copos[i];
      c.y += c.v * dt;
      c.fase += dt * 0.8;
      if (c.y > h + 8) { copos[i] = c = nuevo(false); }
      ctx.globalAlpha = c.a;
      ctx.fillStyle = c.oro ? "#C9A24E" : "#9FB3C2";
      ctx.beginPath();
      ctx.arc(c.x + Math.sin(c.fase) * c.amp, c.y, c.r, 0, 6.283);
      ctx.fill();
    }
    raf = requestAnimationFrame(cuadro);
  }

  function iniciar() {
    if (raf) return;
    canvas.style.display = "";
    medir();
    ultimo = performance.now();
    raf = requestAnimationFrame(cuadro);
  }

  function pausar() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function activar(on) {
    encendida = !!on;
    if (encendida && !document.hidden) {
      iniciar();
    } else {
      pausar();
      ctx.clearRect(0, 0, w, h);
      canvas.style.display = "none";
    }
  }

  window.addEventListener("resize", function () {
    if (!encendida) return;
    clearTimeout(timer);
    timer = setTimeout(medir, 150);
  }, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (!encendida) return;
    if (document.hidden) pausar(); else iniciar();
  });

  canvas.style.display = "none";
  return { activar: activar, activa: function () { return encendida; } };
})();
