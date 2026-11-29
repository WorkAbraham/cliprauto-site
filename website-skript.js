/* Clipr Website (Stacco-stil): hero-fältet fyller i formuläret längre ned, och före/efter-reglaget glider av sig självt. */
(function(){
 document.querySelectorAll('form[data-mini]').forEach(function(m){m.addEventListener('submit',function(e){e.preventDefault();
  var mal=document.querySelector(m.dataset.mini),f=mal&&mal.querySelector('form');if(!f){location.hash=m.dataset.mini;return}
  var falt=f.querySelector('[name='+m.dataset.falt+']'),i=m.querySelector('input');if(falt&&i)falt.value=i.value;
  mal.scrollIntoView({behavior:'smooth',block:'start'});var n=f.querySelector('[name=email]');setTimeout(function(){if(n)n.focus({preventScroll:true})},450)})});
 var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelectorAll('.cmp').forEach(function(c,n){
  var r=c.querySelector('input'),held=false,vis=true,last=null,ph=n*2.1,idle=0,W=0.6;
  function set(v){c.style.setProperty('--p',v+'%');r.value=v}
  function touch(){held=true;idle=0}
  ['pointerdown','keydown','focus','touchstart'].forEach(function(e){c.addEventListener(e,touch)});
  ['pointerup','pointercancel','blur','touchend','keyup'].forEach(function(e){c.addEventListener(e,function(){held=false;idle=0})});
  r.addEventListener('input',function(){idle=0;set(parseFloat(r.value))});
  if(rm)return;
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(c);
  function f(t){
   if(last===null)last=t;var dt=t-last;last=t;
   if(held||!vis){requestAnimationFrame(f);return}
   if(idle<2500){idle+=dt;if(idle>=2500){var v=Math.max(-1,Math.min(1,(parseFloat(r.value)-50)/28));ph=Math.asin(v)}requestAnimationFrame(f);return}
   ph+=dt/1000*W;set(50+28*Math.sin(ph));requestAnimationFrame(f)}
  requestAnimationFrame(f);
 });
})();
