'use strict';
const $=selector=>document.querySelector(selector);
const bookingPage='/zapis.html#text=';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const serviceSelect=$('#selected-service'), form=$('#request'), details=form.elements.details, preview=$('#message-preview'), previewText=$('#message-text');
const symptoms={
 noise:{label:'Шумит выхлоп',title:'Осмотр выхлопа',copy:'Послушаем, откуда идёт звук. Посмотрим гофру, крепления и стыки труб.'},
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
 refreshPreview();highlight(details);
 $('#book-symptom').href=bookingPage+encodeURIComponent(buildMessage() || 'Здравствуйте! Хочу записаться на осмотр. '+details.value);
});
function handleOldLink(){
 const match=/^#services\?filter=(noise|check|power)$/.exec(location.hash);
 if(match){setSymptom(match[1]);history.replaceState(null,'','#diagnostics');$('#diagnostics').scrollIntoView({behavior:'instant'})}
}
window.addEventListener('hashchange',handleOldLink);handleOldLink();

const dialog=$('#process'), video=$('#process-video'), videoNote=$('#video-note');
let activeService='',trigger=null,afterOrder=false;
for(const b of document.querySelectorAll('[data-preview]'))b.addEventListener('click',()=>{
 const id=b.dataset.preview,s=window.AST_SERVICES?.[id];
 if(!s||!dialog.showModal)return;
 trigger=b;activeService=id;afterOrder=false;
 $('#process-title').textContent=s.title;
 $('#process-steps').replaceChildren(...s.steps.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 videoNote.textContent='Иллюстрированный обзор · 18 секунд';
 video.poster='/media/'+id+'.webp?photo=1';video.src='/media/'+id+'.mp4?photo=1';
 video.hidden=false;dialog.showModal();
 if(!reduce.matches)video.play().catch(()=>{});
});
$('#close-process').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.removeAttribute('poster');video.load();video.hidden=true;if(afterOrder)serviceSelect.focus({preventScroll:true});else trigger?.focus({preventScroll:true})});
video.addEventListener('error',()=>{if(dialog.open){video.hidden=true;videoNote.textContent='Видео не загрузилось. Этапы можно прочитать ниже.'}});
$('#order').addEventListener('click',()=>{serviceSelect.value=activeService;refreshPreview();highlight(serviceSelect);afterOrder=true;dialog.close();if(location.hash!=='#contacts')history.pushState(null,'','#contacts');$('#contacts').scrollIntoView()});
function buildMessage(){
 const car=form.elements.car.value.trim();
 if(!car)return '';
 const service=serviceSelect.options[serviceSelect.selectedIndex]?.textContent.trim();
 const comment=details.value.trim();
 return ['Здравствуйте, AST.CAT! Хочу записаться на осмотр.','Автомобиль: '+car,'Услуга: '+service,comment?'Что беспокоит: '+comment:''].filter(Boolean).join('\n');
}
function refreshPreview(){
 const msg=buildMessage();
 preview.hidden=!msg;
 previewText.textContent=msg;
}
function highlight(field){
 if(reduce.matches)return;
 field.classList.remove('prefill-flash');
 requestAnimationFrame(()=>{requestAnimationFrame(()=>field.classList.add('prefill-flash'))});
}
form.addEventListener('input',refreshPreview);
form.addEventListener('change',refreshPreview);
window.addEventListener('pageshow',refreshPreview);
refreshPreview();
form.addEventListener('submit',e=>{
 e.preventDefault();
 const msg=buildMessage();
 if(!msg){form.elements.car.value='';form.elements.car.reportValidity();return}
 location.assign(bookingPage+encodeURIComponent(msg));
});
if('IntersectionObserver' in window){
 const dock=$('.mobile-dock');
 const heroCta=$('.hero-cta'), contact=$('#contacts');
 let heroPassed=false,contactVisible=false;
 const syncDock=()=>{const hide=!heroPassed||contactVisible;dock.classList.toggle('dock-away',hide);dock.inert=hide};
 syncDock();
 const dockObserver=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(e.target===heroCta)heroPassed=!e.isIntersecting&&e.boundingClientRect.bottom<=(e.rootBounds?.top??0);
   if(e.target===contact)contactVisible=e.isIntersecting;
  }
  syncDock();
 },{threshold:0,rootMargin:'-96px 0px -42px 0px'});
 dockObserver.observe(heroCta);dockObserver.observe(contact);
 if(!reduce.matches){
  const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.remove('pending');io.unobserve(e.target)}},{threshold:.08});
  for(const x of document.querySelectorAll('.cards>.card,.visit>li,.story,.faq-list')){
   if(x.getBoundingClientRect().top>innerHeight){x.classList.add('reveal','pending');io.observe(x)}
  }
 }
}
