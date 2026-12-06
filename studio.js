'use strict';
const $=selector=>document.querySelector(selector);
const wa='https://wa.me/77057009894';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const serviceSelect=$('#selected-service'), form=$('#request'), details=form.elements.details;
const symptoms={
 noise:{label:'Шумит выхлоп',title:'Осмотр выхлопа',copy:'Если звук стал громче или появился дребезг, начнём с осмотра выхлопной системы. По шуму одному причину не определить.'},
 check:{label:'Горит значок двигателя',title:'Проверка ошибок',copy:'Индикатор не говорит, какая деталь вышла из строя. Начнём со считывания ошибок и проверки причины.'},
 power:{label:'Пропала тяга',title:'Диагностика причины',copy:'Причин потери тяги несколько. Сначала нужно понять, связана ли проблема с выхлопом.'}
};
const symptomButtons=[...document.querySelectorAll('[data-symptom]')];
let activeSymptom='noise',previousPrefill='';
function setSymptom(id){
 if(!Object.hasOwn(symptoms,id))return;
 const s=symptoms[id];activeSymptom=id;
 for(const b of symptomButtons)b.setAttribute('aria-pressed',String(b.dataset.symptom===id));
 $('#symptom-heading').textContent=s.title;$('#symptom-copy').textContent=s.copy;
 const box=$('.symptom-answer');box.classList.remove('changed');
 if(!reduce.matches)requestAnimationFrame(()=>{requestAnimationFrame(()=>box.classList.add('changed'))});
}
symptomButtons.forEach(b=>b.addEventListener('click',()=>setSymptom(b.dataset.symptom)));
$('#book-symptom').addEventListener('click',()=>{
 const value=symptoms[activeSymptom].label+'.';
 if(!details.value.trim()||details.value===previousPrefill){details.value=value;previousPrefill=value}
 else if(!details.value.includes(value)){
  const merged=value+' '+details.value;
  if(merged.length<=details.maxLength){details.value=merged;previousPrefill=''}
 }
});
function handleOldLink(){
 const match=/^#services\?filter=(noise|check|power)$/.exec(location.hash);
 if(match){setSymptom(match[1]);history.replaceState(null,'','#diagnostics');$('#diagnostics').scrollIntoView({behavior:'instant'})}
}
window.addEventListener('hashchange',handleOldLink);handleOldLink();

const points={
 in:['01','Вход: соединение с первой частью трубы.'],
 body:['02','Корпус: центральная часть детали.'],
 out:['03','Выход: соединение со следующей частью трубы.']
};
const figure=$('.hero-figure'), pointButtons=[...document.querySelectorAll('.art-buttons button')];
figure.dataset.point='body';let frame;
pointButtons.forEach(b=>b.addEventListener('click',()=>{
 const p=points[b.dataset.point];
 figure.dataset.point=b.dataset.point;
 pointButtons.forEach(q=>q.setAttribute('aria-pressed',String(q===b)));
 $('#art-count').textContent=p[0]+' / 03';$('#art-caption').textContent=p[1];
 figure.classList.remove('pulse');cancelAnimationFrame(frame);
 if(!reduce.matches)frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>figure.classList.add('pulse'))});
}));

const dialog=$('#process'), video=$('#process-video'), videoNote=$('#video-note');
let activeService='',playerNonce=0,trigger=null,afterOrder=false;
for(const b of document.querySelectorAll('[data-preview]'))b.addEventListener('click',async()=>{
 const id=b.dataset.preview,s=window.AST_SERVICES?.[id];
 if(!s||!dialog.showModal)return;
 trigger=b;activeService=id;afterOrder=false;
 $('#process-title').textContent=s.title;
 $('#process-steps').replaceChildren(...s.steps.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 videoNote.textContent='Графический ролик, не съёмка из мастерской.';
 video.hidden=true;dialog.showModal();
 const token=++playerNonce;
 try{
  const src=await import('/demos/'+id+'.js');
  if(token===playerNonce&&dialog.open){video.src=src.default;video.hidden=false;}
 }catch{
  if(token===playerNonce&&dialog.open)videoNote.textContent='Видео не загрузилось. Этапы можно прочитать ниже.';
 }
});
$('#close-process').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{playerNonce++;video.pause();video.removeAttribute('src');video.load();video.hidden=true;if(afterOrder)serviceSelect.focus({preventScroll:true});else trigger?.focus({preventScroll:true})});
video.addEventListener('error',()=>{if(dialog.open){video.hidden=true;videoNote.textContent='Видео не загрузилось. Этапы можно прочитать ниже.'}});
$('#order').addEventListener('click',()=>{serviceSelect.value=activeService;afterOrder=true;dialog.close();if(location.hash!=='#contacts')history.pushState(null,'','#contacts');$('#contacts').scrollIntoView()});
form.addEventListener('submit',e=>{
 e.preventDefault();
 const car=form.elements.car.value.trim(),service=serviceSelect.options[serviceSelect.selectedIndex]?.textContent.trim(),comment=details.value.trim();
 if(!car){form.elements.car.value='';form.elements.car.reportValidity();return}
 const msg=['Здравствуйте, AST.CAT! Хочу записаться на осмотр.','Автомобиль: '+car,'Услуга: '+service,comment?'Что беспокоит: '+comment:''].filter(Boolean).join('\n');
 location.assign(wa+'?text='+encodeURIComponent(msg));
});
if('IntersectionObserver' in window){
 const dock=$('.mobile-dock');
 new IntersectionObserver(([e])=>dock.classList.toggle('dock-away',e.isIntersecting),{threshold:.18}).observe($('#contacts'));
 if(!reduce.matches){
  const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.remove('pending');io.unobserve(e.target)}},{threshold:.08});
  for(const x of document.querySelectorAll('.cards>.card,.visit>li,.story,.faq-list')){
   if(x.getBoundingClientRect().top>innerHeight){x.classList.add('reveal','pending');io.observe(x)}
  }
 }
}
