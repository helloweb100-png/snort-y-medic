/* ==========================================================
   SNORT & MEDIC · script.js
   Todo es mejora progresiva: sin JS (o si algo falla) la página
   se ve completa y estática.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- ÚNICA constante de WhatsApp ---------- */
  const WHATSAPP_NUMBER = '524423717024';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const html = document.documentElement;
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia && matchMedia('(pointer: fine)').matches;
  const tieneAnime = () => typeof window.anime !== 'undefined';

  window.__snm = 1;
  html.classList.remove('no-js');
  html.classList.add('js');
  if (RM) html.classList.add('rm'); else html.classList.add('fx');

  /* ---------- WhatsApp ---------- */
  const wa = (texto) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);

  function iniciarWhatsApp() {
    const sinNumero = !WHATSAPP_NUMBER;
    $$('[data-wa]').forEach((a) => {
      if (sinNumero) { a.classList.add('sin-wa'); return; }
      a.setAttribute('href', wa(a.getAttribute('data-wa')));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    if (sinNumero) {
      ['orient-enviar', 'form-enviar', 'wa-flot'].forEach((id) => { const e = document.getElementById(id); if (e) e.classList.add('sin-wa'); });
    }
  }

  /* ---------- Cargador ---------- */
  const cargador = $('#cargador');
  let cargadorListo = false;
  function salirCargador() {
    if (cargadorListo) return;
    cargadorListo = true;
    if (cargador) cargador.classList.add('salir');
    html.classList.remove('cargando');
    html.classList.add('listo');
    setTimeout(() => { if (cargador) cargador.style.display = 'none'; }, 650);
    iniciarReveal();
    setTimeout(() => { const t = $('#wa-tip'); if (t) t.classList.add('show'); }, 4000);
    setTimeout(() => { const t = $('#wa-tip'); if (t) t.classList.remove('show'); }, 9000);
  }
  function iniciarCargador() {
    if (!cargador) { salirCargador(); return; }
    html.classList.add('cargando');
    const cont = $('#cont');
    const t0 = performance.now();
    const dur = 1800;
    (function paso(t) {
      const k = clamp((t - t0) / dur, 0, 1);
      if (cont) cont.textContent = String(Math.round(k * 100)).padStart(3, '0');
      if (k < 1 && !cargadorListo) requestAnimationFrame(paso);
    })(t0);
    setTimeout(salirCargador, dur);
    setTimeout(salirCargador, 2300); // tope duro
  }

  /* ---------- Reveal (IO + respaldo por geometría) ---------- */
  const revEls = $$('[data-reveal]');
  let revIniciado = false;
  function rev(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.classList.contains('card')) dibujarIconos(el);
  }
  function revelarVisibles() {
    const vh = window.innerHeight;
    revEls.forEach((e) => {
      if (e.classList.contains('in')) return;
      const r = e.getBoundingClientRect();
      if (r.top < vh * 0.98 && r.bottom > 0) rev(e);
    });
  }
  function iniciarReveal() {
    if (revIniciado) return;
    revIniciado = true;
    revEls.forEach((e) => { const d = e.getAttribute('data-delay'); if (d) e.style.setProperty('--d', d + 'ms'); });
    if (RM || !('IntersectionObserver' in window)) { revEls.forEach(rev); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { rev(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revEls.forEach((e) => io.observe(e));
    revelarVisibles();
    setTimeout(revelarVisibles, 2000);
    setTimeout(revelarVisibles, 4000);
  }

  /* ---------- Iconos del bento (anime.js, opcional) ---------- */
  const iconosPreparados = new WeakSet();
  function prepararIconos() {
    if (!tieneAnime() || RM) return;
    $$('.card .ico path').forEach((p) => { p.style.strokeDashoffset = '1'; });
    setTimeout(() => { $$('.card .ico path').forEach((p) => { p.style.strokeDashoffset = '0'; }); }, 12000); // respaldo
  }
  function dibujarIconos(card) {
    if (!tieneAnime() || RM || iconosPreparados.has(card)) return;
    iconosPreparados.add(card);
    const paths = $$('.ico path', card);
    if (!paths.length) return;
    try {
      window.anime({ targets: paths, strokeDashoffset: [1, 0], duration: 1500, delay: window.anime.stagger(140, { start: 200 }), easing: 'easeInOutSine' });
    } catch (e) { paths.forEach((p) => { p.style.strokeDashoffset = '0'; }); }
  }

  /* ---------- Titular del hero letra por letra (anime.js) ---------- */
  function titularLetras() {
    if (!tieneAnime() || RM) return;
    const hero = $('.hero');
    const lineas = $$('.h1 .l:not(.l--g) .l__i');
    if (!hero || !lineas.length) return;
    try {
      const letras = [];
      lineas.forEach((li) => {
        const texto = li.textContent;
        li.textContent = '';
        texto.split(' ').forEach((pal, idx, arr) => {
          const w = document.createElement('span');
          w.className = 'pal';
          pal.split('').forEach((ch) => {
            const s = document.createElement('span');
            s.className = 'let';
            s.textContent = ch;
            s.style.transform = 'translateY(115%)';
            w.appendChild(s);
            letras.push(s);
          });
          li.appendChild(w);
          if (idx < arr.length - 1) li.appendChild(document.createTextNode(' '));
        });
      });
      hero.classList.add('anime-h1');
      const lanzar = () => window.anime({ targets: letras, translateY: ['115%', '0%'], duration: 1300, delay: window.anime.stagger(32), easing: 'easeOutExpo' });
      if (html.classList.contains('listo')) lanzar(); else {
        const iv = setInterval(() => { if (html.classList.contains('listo')) { clearInterval(iv); lanzar(); } }, 60);
        setTimeout(() => { clearInterval(iv); letras.forEach((s) => { s.style.transform = 'none'; }); }, 3500);
      }
      setTimeout(() => letras.forEach((s) => { if (s.style.transform.indexOf('115') > -1) s.style.transform = 'none'; }), 4200);
    } catch (e) { $$('.let').forEach((s) => { s.style.transform = 'none'; }); }
  }

  /* ---------- Motor de progreso ---------- */
  const items = [];
  const hand = {};
  let sp = 0;

  hand.senales = (el, pv) => {
    const ws = el._ws; if (!ws) return;
    const n = ws.length;
    ws.forEach((w, i) => w.classList.toggle('on', pv * 1.1 > i / n));
    el.classList.toggle('ex-on', pv > 0.8);
  };
  hand.anatomia = (el, pv) => {
    const idx = pv >= 0.72 ? 2 : pv >= 0.42 ? 1 : pv >= 0.12 ? 0 : -1;
    $$('.call', el).forEach((c, i) => { c.classList.toggle('vis', i <= idx); c.classList.toggle('act', i === idx); });
    $$('.hs', el).forEach((h, i) => h.classList.toggle('act', i === idx));
    el.classList.toggle('fin', pv > 0.9);
  };
  hand.vida = (el, pv) => {
    const x = clamp(pv / 0.75, 0, 1);
    const e = x * x * (3 - 2 * x);
    el.style.setProperty('--e', e.toFixed(4));
    const a = $('.abre', el);
    if (a) a.classList.toggle('txt-on', e > 0.7);
  };
  hand.proceso = (el) => {
    const r = el.getBoundingClientRect();
    if (!r.height) return;
    $$('.paso', el).forEach((p) => {
      const n = $('.paso__nodo', p).getBoundingClientRect();
      const frac = (n.top + n.height / 2 - r.top) / r.height;
      p.classList.toggle('on', parseFloat(el.style.getPropertyValue('--p') || 0) >= frac - 0.01);
    });
  };

  function calcP(it) {
    const r = it.el.getBoundingClientRect();
    const vh = window.innerHeight;
    let p = 0;
    if (it.tipo === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    else if (it.tipo === 'hero') p = clamp(-r.top / Math.max(1, r.height), 0, 1);
    else if (it.tipo === 'vp') p = clamp((vh - r.top) / (vh + r.height), 0, 1);
    else if (it.tipo === 'linea') p = clamp((vh * 0.55 - r.top) / Math.max(1, r.height), 0, 1);
    return { p, cerca: r.bottom > -vh * 0.6 && r.top < vh * 1.6 };
  }

  function tick() {
    ticking = false;
    let seguir = false;
    items.forEach((it) => {
      const { p, cerca } = calcP(it);
      it.p = p;
      if (RM) it.pv = p; // sin suavizado
      else if (!cerca) it.pv = p;
      else {
        it.pv += (p - it.pv) * 0.085;
        if (Math.abs(p - it.pv) < 0.0006) it.pv = p; else seguir = true;
      }
      if (Math.abs(it.pv - it.ult) > 0.0004 || it.ult < 0) {
        it.ult = it.pv;
        it.el.style.setProperty('--p', it.pv.toFixed(4));
        if (it.fn && hand[it.fn]) hand[it.fn](it.el, it.pv);
        if (it.tipo === 'vp') it.el.classList.toggle('en', it.pv > 0.2);
      }
    });
    // barra de avance global
    const max = document.documentElement.scrollHeight - window.innerHeight;
    sp = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    const hd = $('#header');
    if (hd) {
      hd.style.setProperty('--sp', sp.toFixed(4));
      let osc = false;
      $$('[data-tema="oscuro"]').forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= 32 && r.bottom >= 32) osc = true; });
      hd.classList.toggle('header--oscuro', osc);
    }
    actualizarPila();
    if (seguir) { ticking = true; requestAnimationFrame(tick); }
  }
  let ticking = false;
  function pedirTick() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }

  function iniciarMotor() {
    $$('[data-prog]').forEach((el) => {
      items.push({ el, tipo: el.getAttribute('data-prog'), fn: el.getAttribute('data-fn'), pv: RM ? 1 : 0, p: 0, ult: -1 });
    });
    // separar palabras de «Señales»
    const t = $('#senales-texto');
    const sec = $('#senales');
    if (t && sec && !RM) {
      const txt = t.textContent.trim();
      t.textContent = '';
      const ws = [];
      txt.split(/\s+/).forEach((palabra, i, arr) => {
        const s = document.createElement('span');
        s.className = 'w';
        s.textContent = palabra;
        const lw = palabra.toLowerCase();
        if (/^lastima/.test(lw)) s.setAttribute('data-c', '1');
        else if (/^cansa/.test(lw)) s.setAttribute('data-c', '2');
        else if (/^caminar|^mal[.,]?$/.test(lw)) { if (/^caminar/.test(lw) || arr[i - 1] && /^caminar/i.test(arr[i - 1])) s.setAttribute('data-c', '3'); }
        t.appendChild(s);
        if (i < arr.length - 1) t.appendChild(document.createTextNode(' '));
        ws.push(s);
      });
      sec._ws = ws;
    }
    window.addEventListener('scroll', pedirTick, { passive: true });
    window.addEventListener('resize', pedirTick);
    tick();
    pedirTick();
  }

  /* ---------- Pila de razones ---------- */
  function actualizarPila() {
    const cards = $$('.razon');
    if (!cards.length || RM) return;
    cards.forEach((c, i) => {
      const sig = cards[i + 1];
      if (!sig) return;
      const r = c.getBoundingClientRect();
      const rs = sig.getBoundingClientRect();
      const stick = 17.6;
      const d = rs.top - r.top;
      const prog = clamp(1 - (d - stick) / Math.max(1, r.height), 0, 1);
      c.style.setProperty('--s', (1 - prog * 0.05).toFixed(4));
      c.style.setProperty('--b', (1 - prog * 0.22).toFixed(4));
    });
  }

  /* ---------- Hero: canvas de órbitas ---------- */
  function iniciarOrbes() {
    const cv = $('#orbes');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cols = ['90,45,200', '47,107,239', '255,92,110', '248,176,75'];
    let w = 0, h = 0, orbs = [], visible = true, px = 0, py = 0, tx = 0, ty = 0;
    function crear() {
      const n = window.innerWidth < 768 ? 6 : 9;
      const esc = clamp(window.innerWidth / 1200, 0.6, 1.1);
      orbs = [];
      for (let i = 0; i < n; i++) {
        orbs.push({
          bx: ((i * 0.37 + 0.12) % 1), by: ((i * 0.53 + 0.18) % 1),
          r: (50 + ((i * 47) % 140)) * esc,
          c: cols[i % 4], v: 0.25 + (i % 5) * 0.09, ph: i * 1.7,
          ax: 20 + (i % 4) * 14, ay: 18 + (i % 3) * 16, d: 4 + (i * 2.4) % 18
        });
      }
    }
    function medir() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      crear();
      dibujar(performance.now());
    }
    function dibujar(ms) {
      const t = ms / 1000;
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'multiply';
      const sy = (window.scrollY || 0) * 0.04;
      orbs.forEach((o) => {
        const x = o.bx * w + Math.sin(t * o.v + o.ph) * o.ax + px * o.d;
        const y = o.by * h + Math.cos(t * o.v * 0.8 + o.ph) * o.ay + py * o.d - sy * (o.d / 10);
        const g = ctx.createRadialGradient(x, y, o.r * 0.15, x, y, o.r);
        g.addColorStop(0, 'rgba(' + o.c + ',.55)');
        g.addColorStop(0.85, 'rgba(' + o.c + ',.5)');
        g.addColorStop(1, 'rgba(' + o.c + ',.35)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, o.r, 0, Math.PI * 2); ctx.fill();
      });
    }
    function bucle(ms) {
      if (visible) dibujar(ms);
      requestAnimationFrame(bucle);
    }
    medir();
    window.addEventListener('resize', medir);
    if (RM) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(cv);
    }
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma == null) return;
        tx = clamp(e.gamma / 30, -1, 1); ty = clamp((e.beta - 40) / 30, -1, 1);
      }, { passive: true });
    }
    requestAnimationFrame(bucle);
  }

  /* ---------- Inclinación del escenario en el hero ---------- */
  function inclinarEscena() {
    const esc = $('.escena');
    if (!esc || !FINE || RM) return;
    const base = esc.parentElement;
    base.addEventListener('pointermove', (e) => {
      const r = base.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      esc.style.rotate = 'x ' + (-y * 8).toFixed(2) + 'deg';
      esc.style.translate = (x * 10).toFixed(1) + 'px 0';
    });
    base.addEventListener('pointerleave', () => { esc.style.rotate = ''; esc.style.translate = ''; });
  }

  /* ---------- Menú móvil ---------- */
  function iniciarMenu() {
    const b = $('.burger'), m = $('#menu');
    if (!b || !m) return;
    const set = (abierto) => {
      html.classList.toggle('menu-abierto', abierto);
      b.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      b.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
      m.setAttribute('aria-hidden', abierto ? 'false' : 'true');
      html.style.overflow = abierto ? 'hidden' : '';
    };
    b.addEventListener('click', () => set(!html.classList.contains('menu-abierto')));
    $$('a', m).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1100) set(false); });
  }

  /* ---------- Extras de escritorio: magnético, halo, tilt ---------- */
  function iniciarExtras() {
    if (!FINE || RM) return;
    $$('.btn--mag').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = clamp((e.clientX - (r.left + r.width / 2)) / r.width, -0.5, 0.5) * 20;
        const y = clamp((e.clientY - (r.top + r.height / 2)) / r.height, -0.5, 0.5) * 20;
        b.style.translate = clamp(x, -10, 10).toFixed(1) + 'px ' + clamp(y, -10, 10).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
    const halo = $('.halo');
    if (halo) {
      window.addEventListener('pointermove', (e) => {
        halo.style.transform = 'translate3d(' + (e.clientX - 14) + 'px,' + (e.clientY - 14) + 'px,0)';
        halo.classList.add('on');
        halo.classList.toggle('grande', !!e.target.closest && !!e.target.closest('a,button,summary,.chip,input,select,textarea'));
      }, { passive: true });
      document.addEventListener('pointerleave', () => halo.classList.remove('on'));
    }
    $$('.tilt').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.transform = 'rotateX(' + ((0.5 - y) * 12).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 12).toFixed(2) + 'deg)';
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ---------- Ráfaga de círculos al hacer clic en un CTA (anime.js) ---------- */
  function iniciarRafaga() {
    if (RM) return;
    const colores = ['#5A2DC8', '#2F6BEF', '#FF5C6E', '#F8B04B'];
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.btn');
      if (!b || !tieneAnime()) return;
      try {
        const nodos = [];
        for (let i = 0; i < 10; i++) {
          const d = document.createElement('i');
          const s = 8 + Math.random() * 12;
          d.style.cssText = 'position:fixed;z-index:450;pointer-events:none;border-radius:50%;left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:' + s + 'px;height:' + s + 'px;margin:' + (-s / 2) + 'px;background:' + colores[i % 4] + ';mix-blend-mode:multiply';
          document.body.appendChild(d);
          nodos.push(d);
        }
        window.anime({
          targets: nodos,
          translateX: () => window.anime.random(-90, 90),
          translateY: () => window.anime.random(-90, 90),
          scale: [1, 0], opacity: [0.9, 0], duration: 900, easing: 'easeOutExpo',
          complete: () => nodos.forEach((n) => n.remove())
        });
        setTimeout(() => nodos.forEach((n) => n.remove()), 1500);
      } catch (err) { /* sin efecto */ }
    });
  }

  /* ---------- S7 Orientación ---------- */
  function iniciarOrientacion() {
    const cont = $('#orient');
    if (!cont) return;
    const chips = $$('.chip', cont);
    const msg = $('#orient-msg');
    const enviar = $('#orient-enviar');
    const base = 'Hola SNORT & MEDIC, vi su página y quiero información sobre prótesis de pierna a medida.';
    let timer = null;
    function texto() {
      const sel = chips.filter((c) => c.getAttribute('aria-pressed') === 'true').map((c) => c.getAttribute('data-t'));
      if (!sel.length) return base;
      return 'Hola SNORT & MEDIC, vi su página. Mi situación: ' + sel.join(', ') + '. ¿Me pueden orientar?';
    }
    function escribir(t) {
      clearInterval(timer);
      if (RM) { msg.textContent = t; return; }
      let i = 0;
      msg.textContent = '';
      timer = setInterval(() => {
        i += 2;
        msg.textContent = t.slice(0, i);
        if (i >= t.length) { msg.textContent = t; clearInterval(timer); }
      }, 16);
    }
    function actualizar() {
      const t = texto();
      cont.style.setProperty('--n', chips.filter((c) => c.getAttribute('aria-pressed') === 'true').length);
      escribir(t);
      if (enviar && WHATSAPP_NUMBER) { enviar.setAttribute('href', wa(t)); }
    }
    chips.forEach((c) => c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') === 'true';
      c.setAttribute('aria-pressed', on ? 'false' : 'true');
      c.classList.remove('rebote'); void c.offsetWidth; c.classList.add('rebote');
      actualizar();
    }));
    if (enviar && WHATSAPP_NUMBER) enviar.setAttribute('href', wa(base));
  }

  /* ---------- S8 Cilindro: arrastre ---------- */
  function iniciarCilindro() {
    const cil = $('#cil');
    const arr = cil && $('.cil__arr', cil);
    if (!cil || !arr) return;
    let off = 0, drag = false, x0 = 0, off0 = 0, tm = null;
    cil.addEventListener('pointerdown', (e) => {
      drag = true; x0 = e.clientX; off0 = off;
      cil.classList.add('arr'); clearTimeout(tm);
      try { cil.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      cil.style.cursor = 'grabbing';
    });
    cil.addEventListener('pointermove', (e) => {
      if (!drag) return;
      off = off0 + (e.clientX - x0) * 0.4;
      arr.style.setProperty('--off', off.toFixed(1) + 'deg');
    });
    const fin = () => {
      if (!drag) return;
      drag = false; cil.style.cursor = '';
      tm = setTimeout(() => cil.classList.remove('arr'), 3000);
    };
    cil.addEventListener('pointerup', fin);
    cil.addEventListener('pointercancel', fin);
  }

  /* ---------- S11 FAQ animada ---------- */
  function iniciarFaq() {
    const dets = $$('.faq details');
    dets.forEach((d) => {
      const s = $('summary', d);
      const cuerpo = $('.faq__r', d);
      s.addEventListener('click', (e) => {
        if (RM || !cuerpo.animate) return;
        e.preventDefault();
        if (d._anim) { d._anim.cancel(); d._anim = null; }
        if (d.open) {
          const h = cuerpo.offsetHeight;
          const a = cuerpo.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
          d._anim = a;
          a.onfinish = () => { d.removeAttribute('open'); d._anim = null; };
        } else {
          d.setAttribute('open', '');
          const h = cuerpo.offsetHeight;
          const a = cuerpo.animate([{ height: '0px' }, { height: h + 'px' }], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' });
          d._anim = a;
          a.onfinish = () => { d._anim = null; };
        }
      });
    });
  }

  /* ---------- S12 Formulario → WhatsApp ---------- */
  function iniciarFormulario() {
    const f = $('#form-contacto');
    if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = $('#f-nombre');
      const campo = nombre.closest('.campo');
      const err = $('#e-nombre');
      if (!nombre.value.trim()) {
        campo.classList.add('mal');
        err.textContent = 'Cuéntanos tu nombre para poder atenderte.';
        nombre.focus();
        return;
      }
      campo.classList.remove('mal');
      err.textContent = '';
      if (!WHATSAPP_NUMBER) return;
      const necesito = $('#f-necesito').value;
      const presu = $('#f-presu').value.trim();
      const m = $('#f-msg').value.trim();
      let t = 'Hola SNORT & MEDIC, soy ' + nombre.value.trim() + '. Necesito: ' + necesito + '.';
      if (presu) t += ' Mi presupuesto aproximado es: ' + presu + '.';
      if (m) t += ' ' + m;
      const ok = $('#form-ok');
      if (ok) ok.hidden = false;
      window.open(wa(t), '_blank', 'noopener');
    });
    $('#f-nombre').addEventListener('input', () => {
      $('#f-nombre').closest('.campo').classList.remove('mal');
      $('#e-nombre').textContent = '';
    });
  }

  /* ---------- Volver arriba ---------- */
  function iniciarArriba() {
    const b = $('#arriba');
    if (b) b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
  }

  /* ---------- Arranque ---------- */
  function arrancar() {
    iniciarWhatsApp();
    iniciarCargador();
    prepararIconos();
    titularLetras();
    iniciarMotor();
    iniciarOrbes();
    inclinarEscena();
    iniciarMenu();
    iniciarExtras();
    iniciarRafaga();
    iniciarOrientacion();
    iniciarCilindro();
    iniciarFaq();
    iniciarFormulario();
    iniciarArriba();
    window.addEventListener('scroll', () => { if (revIniciado) requestAnimationFrame(revelarVisibles); }, { passive: true });
    window.addEventListener('resize', () => { if (revIniciado) requestAnimationFrame(revelarVisibles); });
    window.addEventListener('load', () => { pedirTick(); if (revIniciado) revelarVisibles(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
