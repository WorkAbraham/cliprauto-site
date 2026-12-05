// Språkval, pris för britter, filmvalet, intresseanmälan och räkning utan kakor. Ingen chatt på vår sida.
(function () {
  var $ = function (id) { return document.getElementById(id); }, sv = document.documentElement.lang === 'sv';
  var lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = 'https://cliprauto-intresse.mottagning.workers.dev';
  var rot = document.currentScript.src.replace(/[^\/]*$/, '');
  document.querySelectorAll('[data-sprak]').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.setItem('sprak', a.dataset.sprak); } catch (e) {} }); });
  if (!sv && /-gb$/i.test(navigator.language)) document.querySelectorAll('.pv').forEach(function (e) { e.textContent = '£57'; });
  function rakna(h) { if (lokal || navigator.webdriver) return; try { navigator.sendBeacon(API + '/api/h', JSON.stringify({ h: h, s: sv ? 'sv' : 'en' })); } catch (e) {} }
  rakna('besok');

  var film = $('film'), lugn = matchMedia('(prefers-reduced-motion: reduce)').matches, syns = false;
  var paus = $('paus'), stoppad = false;
  var P = sv ? ['Spela filmen', 'Pausa filmen'] : ['Play the film', 'Pause the film'];
  function kor() { var p = film.play(); if (p) p.catch(function () {}); }
  function spela() { if (syns && !lugn && !stoppad) kor(); }
  function vaxla() { stoppad = !film.paused; if (stoppad) film.pause(); else kor(); }
  paus.addEventListener('click', vaxla); film.addEventListener('click', vaxla);
  film.addEventListener('play', function () { paus.textContent = P[1]; }); film.addEventListener('pause', function () { paus.textContent = P[0]; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { syns = e[0].isIntersecting; if (syns) spela(); else film.pause(); }, { threshold: .5 }).observe(film);
  document.querySelectorAll('[data-film]').forEach(function (b) {
    b.addEventListener('change', function () {
      var n = b.dataset.film;
      film.poster = rot + 'media/' + n + '.jpg'; film.src = rot + 'media/' + n + '.mp4'; spela();
    });
  });

  var kort = document.querySelector('.mejl iframe');
  function matt() { var d = kort.contentDocument, b = d && d.querySelector('img'); if (b && b.getBoundingClientRect().height > 50) kort.parentNode.style.height = Math.round(b.getBoundingClientRect().bottom + 56) + 'px'; }
  kort.addEventListener('load', function () { matt(); setTimeout(matt, 300); }); addEventListener('resize', matt); matt();

  var f = $('kontaktform'), msg = $('kmsg'), t0 = Date.now(), paborjad = false;
  var T = sv ? { site: 'Skriv adressen till er hemsida, till exempel dittforetag.se.', email: 'Skriv en giltig e-postadress.', fel: 'Det gick inte att skicka. Det du skrivit finns kvar. Försök igen, eller mejla info@cliprauto.com.', vanta: 'Skickar' }
             : { site: 'Enter your website address, for example yourcompany.com.', email: 'Enter a valid email address.', fel: 'It could not be sent. What you typed is still here. Try again, or write to info@cliprauto.com.', vanta: 'Sending' };
  f.addEventListener('input', function () { if (!paborjad) { paborjad = true; rakna('paborjad'); } });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); msg.textContent = '';
    var site = f.site.value.trim(), email = f.email.value.trim(), b = f.querySelector('button');
    f.site.classList.remove('bad'); f.email.classList.remove('bad');
    if (!/^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test(site)) { f.site.classList.add('bad'); msg.textContent = T.site; f.site.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { f.email.classList.add('bad'); msg.textContent = T.email; f.email.focus(); return; }
    var gammal = b.textContent; b.textContent = T.vanta; b.setAttribute('aria-disabled', 'true'); b.disabled = true;
    fetch(API + '/api/intresse', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ site: site, email: email, phone: f.phone.value.trim(), lang: sv ? 'sv' : 'en', website: f.website.value, t: t0 }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(); }); })
      .then(function () { f.hidden = true; $('tack').hidden = false; $('tack').focus(); })
      .catch(function () { msg.textContent = T.fel; })
      .then(function () { b.textContent = gammal; b.removeAttribute('aria-disabled'); b.disabled = false; });
  });
})();
