(() => {
  const audio=document.querySelector('#site-theme');
  const btn=document.querySelector('[data-site-sound]');
  if(!audio||!btn)return;
  const labels={uk:['Звук','Увімкнути музику','Призупинити музику'],en:['Sound','Play music','Pause music'],it:['Audio','Avvia la musica','Metti in pausa la musica'],ru:['Звук','Включить музыку','Приостановить музыку']};
  const render=()=>{const l=labels[document.documentElement.lang]||labels.en;const playing=!audio.paused&&!audio.ended;btn.querySelector('.sound-label').textContent=l[0];btn.setAttribute('aria-pressed',String(playing));btn.setAttribute('aria-label',l[playing?2:1]);btn.title=l[playing?2:1];};
  audio.volume=.28;
  btn.addEventListener('click',async()=>{if(!audio.paused){audio.pause();return;}try{if(audio.ended)audio.currentTime=0;await audio.play();}catch{render();}});
  for(const event of ['play','pause','ended','error']) audio.addEventListener(event,render);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  render();
})();
