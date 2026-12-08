// Prova på din egen hemsida: slår upp adressen och visar länken till företagets visning, annars tar vi emot e-posten.
(function () {
  var API = 'https://cliprauto-intresse.mottagning.workers.dev';
  var $ = function (i) { return document.getElementById(i); }, f = $('provaform'), m = $('missform');
  var sida = '';
  function post(vag, data) {
    return fetch(API + vag, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(r.status); return j; }); });
  }
  function vanta(form, pa) { var b = form.querySelector('button'); b.disabled = pa; b.setAttribute('aria-disabled', String(pa)); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('pmsg'); sida = f.site.value.trim(); msg.textContent = ''; $('traff').hidden = true; m.hidden = true; $('tackp').hidden = true; f.site.classList.remove('bad');
    if (!/^(https?:\/\/)?[^\s\/.]+(\.[^\s\/.]+)+(\/\S*)?$/i.test(sida)) { f.site.classList.add('bad'); msg.textContent = 'Skriv adressen till din hemsida, till exempel dittforetag.se.'; f.site.focus(); return; }
    vanta(f, true); msg.textContent = 'Letar upp din visning…';
    post('/api/prova', { site: sida }).then(function (j) {
      msg.textContent = '';
      if (j.url) { $('oppna').href = j.url; $('traff').hidden = false; $('traff').focus(); } else { m.hidden = false; m.email.focus(); }
    }).catch(function () { msg.textContent = 'Det gick inte just nu. Försök igen, eller mejla info@cliprauto.com.'; })
      .then(function () { vanta(f, false); });
  });
  m.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('mmsg'), email = m.email.value.trim(); msg.textContent = '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { m.email.classList.add('bad'); msg.textContent = 'Skriv en e-postadress.'; m.email.focus(); return; }
    vanta(m, true);
    post('/api/intresse', { site: sida, email: email, phone: '', lang: 'sv', website: m.website.value }).then(function () { m.hidden = true; $('tackp').hidden = false; $('tackp').focus(); })
      .catch(function () { msg.textContent = 'Det gick inte just nu. Försök igen, eller mejla info@cliprauto.com.'; })
      .then(function () { vanta(m, false); });
  });
})();
