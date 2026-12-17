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
  for(let i=0;i<16;i++){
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
  const count=compact ? 20 : 34;
  for(let i=0;i<count;i++){
    const petal=document.createElement('span');
    petal.className='rose-petal rose-petal--'+(i%3);
    petal.style.setProperty('--x',((i+Math.random())/count*100)+'%');
    petal.style.setProperty('--size',(13+Math.random()*15)+'px');
    petal.style.setProperty('--duration',(5.8+Math.random()*4.4)+'s');
    petal.style.setProperty('--delay',(Math.random()*5)+'s');
    petal.style.setProperty('--drift',((Math.random()-.5)*(compact?100:220))+'px');
    petal.style.setProperty('--spin',((Math.random()>.5?1:-1)*(220+Math.random()*460))+'deg');
    layer.append(petal);
  }
  document.body.append(layer);
  // Todos los elementos se retiran al finalizar para no consumir recursos.
  setTimeout(()=>layer.remove(),15800);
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
  setTimeout(()=>cover.classList.add('exit'),1250);
  setTimeout(finishOpening,1850);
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

const recipients={teresa:'522229044782',hugo:'522215747952'};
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
