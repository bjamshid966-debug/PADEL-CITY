const COURTS=[{n:'Корт 1',s:'панорамный',x:0},{n:'Корт 2',s:'открытый',x:0},{n:'Корт 3',s:'крытый',x:20000}];
const H0=8,H1=22,BASE=120000,PEAK=180000,KEY='padel-city-v1',$=s=>document.querySelector(s);
const fmt=n=>new Intl.NumberFormat('ru-RU').format(n)+' сум';
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const ru=s=>s.split('-').reverse().join('.');
const WD=['вс','пн','вт','ср','чт','пт','сб'];
let B=[];try{B=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const seedBusy=(d,c,h)=>hash(d+c+h)%100<28;
const taken=(d,c,h)=>seedBusy(d,c,h)||B.some(k=>!k.off&&k.date==d&&k.slots.some(s=>s.c==c&&s.h==h));
const price=(c,h)=>(h>=18?PEAK:BASE)+COURTS[c].x;
const now=new Date();let day=iso(now),sel=[];
$('#days').innerHTML=[...Array(7)].map((_,i)=>{const d=new Date(now);d.setDate(d.getDate()+i);return `<button class="day" role="tab" data-d="${iso(d)}" aria-selected="${i==0}"><small>${i?WD[d.getDay()]:'сегодня'}</small><b>${d.getDate()}</b></button>`}).join('');
$('#days').onclick=e=>{const b=e.target.closest('.day');if(!b)return;day=b.dataset.d;sel=[];[...$('#days').children].forEach(x=>x.setAttribute('aria-selected',x===b));draw();cart()};
function draw(){
 let h='<div class="th"></div>'+COURTS.map(c=>`<div class="th">${c.n}<small>${c.s}</small></div>`).join('');
 for(let t=H0;t<H1;t++){
  h+=`<div class="hr">${pad(t)}:00</div>`;
  COURTS.forEach((c,ci)=>{
   const past=day==iso(now)&&t<=now.getHours(),busy=taken(day,ci,t),on=sel.some(s=>s.c==ci&&s.h==t);
   h+=`<button class="slot ${t>=18?'peak':''}" data-c="${ci}" data-h="${t}" aria-pressed="${on}" ${past||busy?'disabled':''} aria-label="${c.n}, ${pad(t)}:00, ${busy?'занято':past?'время прошло':fmt(price(ci,t))}">${busy?'занято':past?'—':Math.round(price(ci,t)/1000)+' тыс.'}</button>`;
  });
 }
 $('#table').innerHTML=h;
}
$('#table').onclick=e=>{const b=e.target.closest('.slot');if(!b||b.disabled)return;const c=+b.dataset.c,h=+b.dataset.h,i=sel.findIndex(s=>s.c==c&&s.h==h);
 i<0?sel.push({c,h}):sel.splice(i,1);sel.sort((a,b)=>a.h-b.h||a.c-b.c);draw();cart();
 const nb=$('#table').querySelector(`[data-c="${c}"][data-h="${h}"]`);nb&&nb.focus()};
['racket','balls','coach'].forEach(id=>$('#'+id).onchange=cart);
const total=()=>sel.reduce((s,x)=>s+price(x.c,x.h),0)+(sel.length?($('#racket').checked?30000:0)+($('#balls').checked?25000:0)+($('#coach').checked?150000*sel.length:0):0);
function cart(){
 $('#picked').innerHTML=sel.length?sel.map(s=>`<div class="pk"><span>${COURTS[s.c].n}, ${pad(s.h)}:00–${pad(s.h+1)}:00</span><span>${fmt(price(s.c,s.h))}</span></div>`).join(''):'Нажмите на свободные клетки в расписании.';
 $('#total').textContent=fmt(total());$('#go').disabled=!sel.length;
}
$('#go').onclick=()=>{$('#dsum').textContent=`${ru(day)}, часов: ${sel.length}, итого ${fmt(total())}`;$('#dlg').showModal()};
$('#no').onclick=()=>$('#dlg').close();
$('#f').onsubmit=e=>{
 e.preventDefault();const f=new FormData(e.target);
 if(sel.some(s=>taken(day,s.c,s.h))){toast('Часть времени уже занята');$('#dlg').close();sel=[];draw();cart();return}
 const k={code:'PC-'+Math.random().toString(36).slice(2,7).toUpperCase(),date:day,slots:sel,name:f.get('name'),phone:f.get('phone'),
  extras:['racket','balls','coach'].filter(i=>$('#'+i).checked),total:total(),off:false};
 B.push(k);save();$('#dlg').close();e.target.reset();sel=[];draw();cart();list();toast('Запись '+k.code+' подтверждена');$('#mine').scrollIntoView();
};
function list(){
 const a=B.filter(k=>!k.off).length;$('#cnt').hidden=!a;$('#cnt').textContent=a;
 $('#list').innerHTML=B.length?B.slice().reverse().map(k=>`<div class="bk ${k.off?'off':''}"><div><span class="code">${k.code}</span> · ${ru(k.date)}<br><span class="muted">${k.slots.map(s=>COURTS[s.c].n+' '+pad(s.h)+':00').join(', ')} · ${k.name}</span></div>
 <div><b>${fmt(k.total)}</b> ${k.off?'<span class="muted">отменено</span>':`<button class="ghost" data-c="${k.code}">Отменить</button>`}</div></div>`).join(''):'<p class="muted">Записей пока нет. Выберите время в расписании — запись появится здесь.</p>';
}
$('#list').onclick=e=>{const b=e.target.closest('[data-c]');if(!b||!confirm('Отменить запись '+b.dataset.c+'?'))return;B.find(k=>k.code==b.dataset.c).off=true;save();list();draw();toast('Запись отменена')};
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),3200)}
draw();cart();list();
