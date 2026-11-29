/* Provchatt på startsidan: besökaren provar hur assistenten svarar. Svaren bygger på exempelföretagets egna uppgifter; inget skickas någonstans. */
(function(){var m=document.getElementById('chm'),q=document.getElementById('chq'),f=document.getElementById('chf'),i=document.getElementById('chi');if(!m||!q||!f)return;
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,busy=false,step=0;
var A={hours:'We are open Tuesday to Saturday, 9:00 to 17:30. Closed Sunday and Monday.',
price:'Ladies cut and finish is £32, gents cut £18 and a blow dry £25. Colour starts from £55.',
book:'Wednesday works. Would 13:00 suit you? A ladies cut and finish is £32.',
yes:'Noted: ladies cut and finish, Wednesday at 13:00. In a live installation, your booking request would now be sent to the salon.',
none:'I would rather not guess on that one. The salon can answer it when they open.'};
function add(t,c){var d=document.createElement('div');d.className='b '+c;d.textContent=t;m.appendChild(d);m.scrollTop=m.scrollHeight;return d}
function say(txt,sum,after){busy=true;var d=add('','bot');d.innerHTML='<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';setTimeout(function(){d.textContent=txt;if(sum)d.classList.add('sum');m.scrollTop=m.scrollHeight;busy=false;if(after)after()},rm?0:650)}
function chips(list){q.innerHTML='';list.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='cq';b.textContent=x[1];b.dataset.q=x[0];q.appendChild(b)})}
var ALL=[['hours','Ask about opening hours'],['price','Ask about prices'],['book','Ask to book on Wednesday']];
function ask(k,label){if(busy)return;add(label,'usr');
 if(k==='book'){step=1;chips([['yes','Confirm 13:00 on Wednesday']]);say(A.book);return}
 if(k==='yes'){step=0;chips([]);say(A.yes,true,function(){chips(ALL.slice(0,2))});return}
 step=0;var rest=ALL.filter(function(x){return x[0]!==k});chips(rest);say(A[k]||A.none)}
q.addEventListener('click',function(e){var b=e.target.closest('button');if(b)ask(b.dataset.q,b.textContent)});
f.addEventListener('submit',function(e){e.preventDefault();var v=i.value.trim();if(!v||busy)return;i.value='';var l=v.toLowerCase(),k='none';
 if(step===1&&/yes|ok|13|confirm|please/.test(l))k='yes';else if(/open|hour|close|when/.test(l))k='hours';else if(/price|cost|how much|£|cut|colour|blow/.test(l))k='price';else if(/book|appointment|wednesday|visit|free|slot/.test(l))k='book';
 ask(k,v)});
})();
