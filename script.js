'use strict';
const $ = id => document.getElementById(id);
const cover = $('cover');
const music = $('music');
const musicButton = $('musicButton');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let opening = false;

function updateMusic(){
  const playing = !music.paused && !music.ended;
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproducir música');
  $('musicText').textContent = playing ? 'Pausar' : 'Música';
}
function playMusic(){
  music.play().catch(() => {
    updateMusic();
    $('musicStatus').textContent = 'Toca el botón Música para reproducir Ave María.';
  });
}
music.addEventListener('playing', updateMusic);
music.addEventListener('pause', updateMusic);
music.addEventListener('ended', updateMusic);
music.addEventListener('error', () => {
  updateMusic();
  $('musicStatus').textContent = 'La música no está disponible.';
});
musicButton.addEventListener('click', () => music.paused ? playMusic() : music.pause());

function sparkle(){
  if (reduceMotion) return;
  const r = $('openInvitation').getBoundingClientRect();
  for(let i=0;i<30;i++){
    const s = document.createElement('span');
    s.className='spark';
    s.textContent=i%2?'✦':'✧';
    s.style.left=(r.left+r.width/2)+'px';
    s.style.top=(r.top+r.height*.55)+'px';
    s.style.setProperty('--dx',((Math.random()-.5)*300)+'px');
    s.style.setProperty('--dy',(-30-Math.random()*180)+'px');
    s.style.animationDelay=(Math.random()*.3)+'s';
    document.body.append(s);
    setTimeout(()=>s.remove(),2200);
  }
}

// Pétalos suaves que acompañan la apertura y revelación de la invitación.
function rosePetals(){
  if(reduceMotion) return;
  const layer=document.createElement('div');
  layer.className='rose-petals';
  layer.setAttribute('aria-hidden','true');
  const compact=window.innerWidth<=700;
  const count=compact ? 48 : 76;
  for(let i=0;i<count;i++){
    const petal=document.createElement('span');
    petal.className='rose-petal rose-petal--'+(i%4);
    petal.style.setProperty('--x',((i+Math.random())/count*100)+'%');
    petal.style.setProperty('--size',(22+Math.random()*20)+'px');
    petal.style.setProperty('--duration',(4.2+Math.random()*1.2)+'s');
    petal.style.setProperty('--delay',(Math.random()*.85)+'s');
    petal.style.setProperty('--drift',((Math.random()-.5)*(compact?100:220))+'px');
    petal.style.setProperty('--spin',((Math.random()>.5?1:-1)*(220+Math.random()*460))+'deg');
    layer.append(petal);
  }
  document.body.append(layer);
  // Todos los elementos se retiran al finalizar para no consumir recursos.
  setTimeout(()=>layer.remove(),6400);
}

function finishOpening(){
  cover.hidden = true;
  document.documentElement.classList.add('opened');
  musicButton.hidden = false;
  window.scrollTo({top:0,behavior:'instant'});
  $('invitation').focus({preventScroll:true});
  initReveal();
}
function openInvitation(){
  if(opening) return;
  opening=true;
  playMusic(); // called synchronously by the visitor's tap
  sparkle();
  rosePetals();
  cover.classList.add('opening');
  if(reduceMotion){finishOpening();return;}
  setTimeout(()=>cover.classList.add('exit'),1850);
  setTimeout(finishOpening,2500);
}
$('openInvitation').addEventListener('click',openInvitation);
$('openLabel').addEventListener('click',openInvitation);

function initReveal(){
  if(reduceMotion || !('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    }
  },{threshold:.08});
  document.querySelectorAll('.reveal').forEach(el=>{
    el.classList.add('pending');
    observer.observe(el);
  });
}
const eventTime=Date.parse('2027-03-13T13:00:00-06:00'); // hora local de Puebla, México
function updateCountdown(now=Date.now()){
  const remaining=Math.max(0,eventTime-now);
  const seconds=Math.floor(remaining/1000);
  $('days').textContent=String(Math.floor(seconds/86400)).padStart(2,'0');
  $('hours').textContent=String(Math.floor(seconds%86400/3600)).padStart(2,'0');
  $('minutes').textContent=String(Math.floor(seconds%3600/60)).padStart(2,'0');
  $('seconds').textContent=String(seconds%60).padStart(2,'0');
  if(remaining===0) $('countdown-message').textContent='¡Ha llegado el día de nuestra celebración!';
}
updateCountdown();
setInterval(updateCountdown,1000);
const response=$('response'), guestField=$('guest-field'), guests=$('guests');
function syncAttendance(){
  const yes=response.value==='yes';
  guestField.hidden=!yes;
  guests.disabled=!yes;
  guests.required=yes;
}
response.addEventListener('change',syncAttendance);
syncAttendance();

const recipients={teresa:'522215747952',hugo:'522229044782'};
$('rsvp-form').addEventListener('submit',event=>{
  event.preventDefault();
  const name=$('guest-name').value.trim();
  if(!name){
    $('guest-name').setCustomValidity('Por favor escribe tu nombre.');
    $('guest-name').reportValidity();
    return;
  }
  const recipient=event.submitter?.value || 'teresa';
  const message=response.value==='yes'
    ? 'Hola, soy '+name+'. Confirmo mi asistencia a la Primera Comunión de Gretel el 13 de marzo de 2027. Seremos '+guests.value+' persona(s). ¡Muchas gracias por la invitación!'
    : 'Hola, soy '+name+'. Muchas gracias por la invitación a la Primera Comunión de Gretel. Lamentablemente no podré acompañarlos.';
  const url='https://wa.me/'+recipients[recipient]+'?text='+encodeURIComponent(message);
  window.location.href=url;
});
$('guest-name').addEventListener('input',()=>$('guest-name').setCustomValidity(''));

/* Un enlace transporta exclusivamente los datos de su propio pase, en el fragmento.
   La lista privada nunca se aloja en GitHub. La validación del ingreso requiere
   cotejar el folio con el registro privado del organizador. */
function loadPersonalPass(){
  const p = new URLSearchParams(location.hash.slice(1));
  const name=p.get('n'), count=Number(p.get('a')), folio=p.get('f'), code=p.get('q');
  if(!name || name.length>100 || !Number.isInteger(count) || count<1 || count>99 || !folio || !/^[A-Za-z0-9-]{5,100}$/.test(folio) || !code) return;
  const parts=code.split('.');
  const size=Number(parts[0]);
  if(!Number.isInteger(size)||size<21||size>177||(size-21)%4!==0||parts.length!==2) return;
  let bytes;
  try{bytes=atob(parts[1].replace(/-/g,'+').replace(/_/g,'/'));}catch{ return; }
  if(bytes.length!==Math.ceil(size*size/8)) return;
  const canvas=$('pass-qr'), moduleSize=Math.floor(240/(size+8)), side=moduleSize*(size+8);
  canvas.width=canvas.height=side;
  const ctx=canvas.getContext('2d'); ctx.fillStyle='#fff';ctx.fillRect(0,0,side,side);ctx.fillStyle='#181818';
  for(let i=0;i<size*size;i++){if(bytes.charCodeAt(i>>3)&(128>>(i&7)))ctx.fillRect((i%size+4)*moduleSize,(Math.floor(i/size)+4)*moduleSize,moduleSize,moduleSize);}
  $('pass-name').textContent=name;
  $('pass-count').textContent=count;
  $('pass-count-label').textContent=count===1?'Acceso reservado':'Accesos reservados';
  $('pass-id').textContent='Folio · '+folio;
  $('personal-pass').hidden=false;
  $('guest-name').value=name;
  guests.max=String(count);guests.value=String(count);
  if(p.get('demo')==='1') $('pass-demo').hidden=false;
}
loadPersonalPass();
