// Språkval, filmvalet, intresseanmälan och räkning utan kakor. Ingen chatt på vår sida.
(function () {
  var $ = function (id) { return document.getElementById(id); }, sv = document.documentElement.lang === 'sv';
  var lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = 'https://cliprauto-intresse.mottagning.workers.dev';
  var rot = document.currentScript.src.replace(/[^\/]*$/, '');
  document.querySelectorAll('[data-sprak]').forEach(function (a) { a.addEventListener('click', function () { try { localStorage.setItem('sprak', a.dataset.sprak); } catch (e) {} }); });
  var kalla = (function () {   // grov källkategori, bara i minnet under besöket (inga kakor, ingen lagring)
    try {
      var u = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
      if (u === 'outbound' || u === 'partner') return u;
      var r = document.referrer ? new URL(document.referrer).hostname : '';
      if (!r) return 'direkt'; if (/(^|\.)google\./.test(r)) return 'google'; if (/(^|\.)bing\.com$/.test(r)) return 'bing';
      return r === location.hostname ? 'direkt' : 'annan';
    } catch (e) { return 'direkt'; }
  })();
  function rakna(h) { if (lokal || navigator.webdriver) return; try { navigator.sendBeacon(API + '/api/h', JSON.stringify({ h: h, s: sv ? 'sv' : 'en', k: kalla })); } catch (e) {} }
  rakna('besok');
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a.btn'); if (a) rakna('cta_click'); });

  var film = $('film') || document.createElement('video');   // guider har ingen film
  var sedd = !('IntersectionObserver' in window);   // filmen (1 MB) hämtas först när den kommer i bild
  var laddad = document.readyState === 'complete';   // filmen börjar först när sidan är klar, så att den inte konkurrerar med första visningen
  if (!laddad) addEventListener('load', function () { setTimeout(function () { laddad = true; kor(); }, 600); });
  function kor() { if (!sedd || !laddad) return; film.preload = 'auto'; var p = film.play(); if (p) p.catch(function () {}); }   // filmen går alltid; besökaren ska aldrig behöva starta den
  if (!sedd) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { sedd = true; film.poster = film.poster || (rot + 'media/golv.jpg'); kor(); o.disconnect(); } }, { rootMargin: '300px' }).observe(film);
  kor(); film.addEventListener('canplay', kor); document.addEventListener('visibilitychange', function () { if (!document.hidden) kor(); });
  document.querySelectorAll('[data-film]').forEach(function (b) {
    b.addEventListener('change', function () {
      var n = b.dataset.film; rakna('film_val');
      film.poster = rot + 'media/' + n + '.jpg'; film.src = rot + 'media/' + n + '.mp4'; sedd = true; kor();
    });
  });

  var bilder = [].slice.call(document.querySelectorAll('#bilder img')), bi = 0;     // tre vardagsbilder: vad man kan göra i stället
  function hamta(i) { var im = bilder[i]; if (im && im.dataset.src) { if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } }
  setTimeout(function () { hamta(1); }, 3500);
  setInterval(function () {
    if (document.hidden || bilder.length < 2) return;
    hamta((bi + 1) % bilder.length); hamta((bi + 2) % bilder.length);
    bilder[bi].classList.remove('on'); bilder[bi].setAttribute('aria-hidden', 'true');
    bi = (bi + 1) % bilder.length; bilder[bi].classList.add('on'); bilder[bi].removeAttribute('aria-hidden');
  }, 5000);

  var kort = document.querySelector('.mejl iframe');
  function matt() { if (!kort) return; var d = kort.contentDocument; if (d && d.documentElement) { kort.style.height = '0px'; kort.style.height = Math.ceil(d.documentElement.scrollHeight) + 'px'; } }   // hela mejlet visas, inget kapas
  if (kort) { kort.addEventListener('load', function () { matt(); setTimeout(matt, 300); setTimeout(matt, 1200); }); addEventListener('resize', matt); matt(); }

  var f = $('kontaktform') || document.createElement('form'), msg = $('kmsg'), t0 = Date.now(), paborjad = false;
  var T = sv ? { site: 'Skriv adressen till er hemsida, till exempel dittforetag.se.', email: 'Skriv en giltig e-postadress.', fel: 'Det gick inte att skicka. Det du skrivit finns kvar. Försök igen, eller mejla info@cliprauto.com.', vanta: 'Skickar' }
             : { site: 'Enter your website address, for example yourcompany.com.', email: 'Enter a valid email address.', fel: 'It could not be sent. What you typed is still here. Try again, or write to info@cliprauto.com.', vanta: 'Sending' };
  f.addEventListener('input', function () { if (!paborjad) { paborjad = true; rakna('paborjad'); } });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); msg.textContent = '';
    var site = f.site.value.trim(), email = f.email.value.trim(), b = f.querySelector('button');
    f.site.classList.remove('bad'); f.email.classList.remove('bad');
    if (!/^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test(site)) { rakna('form_error'); f.site.classList.add('bad'); msg.textContent = T.site; f.site.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { rakna('form_error'); f.email.classList.add('bad'); msg.textContent = T.email; f.email.focus(); return; }
    var gammal = b.textContent; b.textContent = T.vanta; b.setAttribute('aria-disabled', 'true'); b.disabled = true;
    fetch(API + '/api/intresse', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ site: site, email: email, phone: f.phone.value.trim(), lang: sv ? 'sv' : 'en', website: f.website.value, t: t0 }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(); }); })
      .then(function () { f.hidden = true; rakna('tack'); $('tack').hidden = false; $('tack').focus(); })
      .catch(function () { msg.textContent = T.fel; })
      .then(function () { b.textContent = gammal; b.removeAttribute('aria-disabled'); b.disabled = false; });
  });
})();
