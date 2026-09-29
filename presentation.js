'use strict';
const narration=JSON.parse(document.getElementById('narration-data').textContent);
const deck=document.getElementById('deck');
const slides=[...document.querySelectorAll('.slide')];
const progress=document.getElementById('progress-fill');
const navLabel=document.getElementById('nav-label');
const help=document.getElementById('help');
const notes=document.getElementById('speaker-panel');
const isPresenter=new URLSearchParams(location.search).get('presenter')==='1';
const cueTargets=[];
let current=0,step=0,touchStart=null,suppressClickUntil=0,presenterWindow=null;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
if(narration.length!==slides.length)throw new Error('슬라이드 수와 대사 수가 다릅니다.');
slides.forEach((slide,i)=>{
 const targets=[];
 narration[i].cues.forEach((cue,k)=>cue.selectors.forEach(selector=>{
  const matches=[...slide.querySelectorAll(selector)];
  if(!matches.length)throw new Error(`슬라이드 ${i+1}: 모션 대상 없음 ${selector}`);
  matches.forEach(el=>{
   if(el.hasAttribute('data-cue'))throw new Error(`중복 모션 대상: ${selector}`);
   el.dataset.cue=String(k);targets.push(el);
  });
 }));
 cueTargets.push(targets);
 const option=document.createElement('option');option.value=String(i);option.textContent=`${i+1}. ${narration[i].title}`;
 document.getElementById('slide-picker').append(option);
 const item=document.createElement('li');
 const btn=document.createElement('button');
 btn.innerHTML=`<span class="num">${String(i+1).padStart(2,'0')}</span>${narration[i].title}`;
 btn.addEventListener('click',e=>{e.stopPropagation();dispatch('jump',i);});
 item.append(btn);
 document.getElementById('slide-list').append(item);
});
function fit(){document.documentElement.style.setProperty('--scale',String(Math.min(innerWidth/1600,innerHeight/900)));}
function animateCounters(el){
 el.querySelectorAll('[data-count]').forEach(counter=>{
  const target=Number(counter.dataset.count),suffix=counter.dataset.suffix||'';
  if(document.body.classList.contains('pause-motion')||reducedMotion.matches){counter.textContent=target+suffix;return;}
  const start=performance.now(),owner=counter.closest('.slide');
  function frame(now){
   if(!owner.classList.contains('active')||!el.classList.contains('cue-visible'))return;
   if(document.body.classList.contains('pause-motion')){counter.textContent=target+suffix;return;}
   const t=Math.min((now-start)/950,1);counter.textContent=Math.round(target*(1-Math.pow(1-t,3)))+suffix;
   if(t<1)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 });
}
const timerEl=document.getElementById('speaker-timer');
let timerStart=null,timerElapsed=0,timerRunning=false;
function timerTick(){
 if(!timerRunning)return;
 timerElapsed=Date.now()-timerStart;
 const total=Math.floor(timerElapsed/1000),h=Math.floor(total/3600),m=String(Math.floor(total%3600/60)).padStart(2,'0'),sec=String(total%60).padStart(2,'0');
 timerEl.textContent=(h?h+':':'')+m+':'+sec;
}
function timerSetRunning(on){
 if(on&&!timerRunning){timerRunning=true;timerStart=Date.now()-timerElapsed;}
 else if(!on&&timerRunning){timerRunning=false;timerElapsed=Date.now()-timerStart;}
 timerEl.classList.toggle('paused',!timerRunning);
}
function timerAutoStart(){if(!timerRunning&&!timerElapsed)timerSetRunning(true);}
setInterval(timerTick,500);
timerEl.addEventListener('click',()=>timerSetRunning(!timerRunning));
timerEl.addEventListener('dblclick',()=>{timerRunning=false;timerElapsed=0;timerSetRunning(true);});
function updateNotes(){
 const data=narration[current],cue=data.cues[step];
 document.getElementById('speaker-title').textContent=`${current+1}. ${data.title}`;
 document.getElementById('speaker-meta').textContent=`대사 ${step+1} / ${data.cues.length} · ${step===0?'슬라이드 진입':`클릭 ${step}`} · ${data.goal}`;
 document.getElementById('cue-label').textContent=cue.label;
 document.getElementById('cue-speech').textContent=cue.speech;
 const next=data.cues[step+1];
 document.getElementById('next-cue').textContent=next?`다음: ${next.label}`:current<slides.length-1?`다음 슬라이드: ${narration[current+1].title}`:'발표 마지막 대사입니다.';
 document.getElementById('qa-question').textContent=data.qa[0];
 document.getElementById('qa-answer').textContent=data.qa[1];
 document.getElementById('slide-picker').value=String(current);
 document.getElementById('notes-prev').disabled=current===0&&step===0;
 document.getElementById('notes-next').disabled=current===slides.length-1&&step===data.cues.length-1;
}
function sendState(){if(presenterWindow&&!presenterWindow.closed)presenterWindow.postMessage({type:'hope-slides-state',current,step},'*');}
function render(){
 slides.forEach((slide,i)=>{
  const active=i===current;slide.classList.toggle('active',active);slide.setAttribute('aria-hidden',String(!active));
  slide.querySelectorAll('[data-example-cue]').forEach(el=>{el.hidden=!active||(el.dataset.exampleCue==='intro'?step>=2:Number(el.dataset.exampleCue)!==step);});
  slide.querySelectorAll('[data-example-step]').forEach(el=>el.classList.toggle('demo-current',active&&Number(el.dataset.exampleStep)===step));
  cueTargets[i].forEach(el=>{
   const visible=active&&Number(el.dataset.cue)<=step,wasVisible=el.classList.contains('cue-visible');
   el.classList.toggle('cue-visible',visible);el.setAttribute('aria-hidden',String(!visible));
   if(visible&&!wasVisible)animateCounters(el);
  });
 });
 slides[current].style.setProperty('--flow-progress',String(Math.max(0,Math.min(1,(step-1)/5))));
 slides[current].style.setProperty('--timeline-progress',String(Math.max(0,Math.min(1,(step-1)/4))));
 progress.style.width=((current+(step+1)/narration[current].cues.length)/slides.length*100)+'%';
 document.querySelectorAll('#slide-list button').forEach((b,bi)=>b.classList.toggle('current',bi===current));
 navLabel.textContent=`${current+1} / ${slides.length} · 대사 ${step+1}/${narration[current].cues.length}`;
 document.getElementById('prev').disabled=current===0&&step===0;
 document.getElementById('next').disabled=current===slides.length-1&&step===narration[current].cues.length-1;
 try{history.replaceState(null,'',`#${current+1}${step?'.'+step:''}`);}catch{}
 updateNotes();sendState();
}
function setPosition(index,cue=0){
 current=Math.max(0,Math.min(slides.length-1,index));
 step=Math.max(0,Math.min(narration[current].cues.length-1,cue));render();
}
function runAction(action,value){
 if(action==='next'){if(step<narration[current].cues.length-1)setPosition(current,step+1);else if(current<slides.length-1)setPosition(current+1);}
 else if(action==='prev'){if(step>0)setPosition(current,step-1);else if(current>0)setPosition(current-1,narration[current-1].cues.length-1);}
 else if(action==='next-slide'){if(current<slides.length-1)setPosition(current+1);}
 else if(action==='prev-slide'){if(current>0)setPosition(current-1);}
 else if(action==='home')setPosition(0);
 else if(action==='end')setPosition(slides.length-1);
 else if(action==='restart')setPosition(current);
 else if(action==='jump'&&Number.isInteger(value))setPosition(value);
}
function dispatch(action,value){
 if(['next','next-slide'].includes(action))timerAutoStart();
 if(isPresenter&&window.opener&&!window.opener.closed){window.opener.postMessage({type:'hope-slides-action',action,value},'*');}
 else runAction(action,value);
}
function toggleHelp(){help.style.display=help.style.display==='flex'?'none':'flex';}
function openPresenter(){
 if(presenterWindow&&!presenterWindow.closed){presenterWindow.focus();sendState();return;}
 const url=new URL(location.href);url.searchParams.set('presenter','1');
 presenterWindow=window.open(url.href,'hopeacct-presenter','popup,width=1000,height=850');
 if(!presenterWindow){notes.hidden=false;document.getElementById('speaker-status').textContent='팝업이 차단되어 현재 화면에 대사를 표시합니다.';}
}
function toggleFullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});}
function toggleMotion(){document.body.classList.toggle('pause-motion');}
document.getElementById('next').addEventListener('click',()=>dispatch('next'));
document.getElementById('prev').addEventListener('click',()=>dispatch('prev'));
document.getElementById('presenter-launch').addEventListener('click',openPresenter);
document.getElementById('fullscreen-btn').addEventListener('click',toggleFullscreen);
document.getElementById('notes-next').addEventListener('click',()=>dispatch('next'));
document.getElementById('notes-prev').addEventListener('click',()=>dispatch('prev'));
document.getElementById('notes-restart').addEventListener('click',()=>dispatch('restart'));
document.getElementById('close-notes').addEventListener('click',()=>{notes.hidden=true;});
document.getElementById('popout-notes').addEventListener('click',()=>{openPresenter();if(presenterWindow)notes.hidden=true;});
document.getElementById('slide-picker').addEventListener('change',e=>dispatch('jump',Number(e.target.value)));
document.getElementById('close-help').addEventListener('click',toggleHelp);
help.addEventListener('click',e=>{if(e.target===help)toggleHelp();});
document.querySelectorAll('.brand').forEach(b=>{
 b.addEventListener('click',e=>{e.stopPropagation();dispatch('home');});
 b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();dispatch('home');}});
});
deck.addEventListener('click',e=>{if(e.target.closest('#nav,#help,.brand')||performance.now()<suppressClickUntil)return;dispatch('next');});
addEventListener('keydown',e=>{
 if(e.target.closest('select,input,textarea')||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(help.style.display==='flex'){if(e.key==='Escape'||e.key==='?')toggleHelp();return;}
 let action=null;
 if(e.key==='PageDown'||(e.shiftKey&&e.key==='ArrowRight'))action='next-slide';
 else if(e.key==='PageUp'||(e.shiftKey&&e.key==='ArrowLeft'))action='prev-slide';
 else if(['ArrowRight',' '].includes(e.key))action='next';
 else if(['ArrowLeft','Backspace'].includes(e.key))action='prev';
 else if(e.key==='Home')action='home';
 else if(e.key==='End')action='end';
 else if(e.key.toLowerCase()==='r')action='restart';
 if(action){e.preventDefault();dispatch(action);return;}
 if(e.key.toLowerCase()==='n'&&!isPresenter)notes.hidden=!notes.hidden;
 else if(e.key.toLowerCase()==='p'&&!isPresenter)openPresenter();
 else if(e.key.toLowerCase()==='m')toggleMotion();
 else if(e.key.toLowerCase()==='f')toggleFullscreen();
 else if(e.key==='?'&&!isPresenter)toggleHelp();
 else if(e.key==='Escape'&&!notes.hidden&&!isPresenter)notes.hidden=true;
});
deck.addEventListener('touchstart',e=>{if(e.target.closest('#nav,#help'))return;touchStart=e.touches[0].clientX;},{passive:true});
deck.addEventListener('touchend',e=>{if(touchStart===null)return;const d=e.changedTouches[0].clientX-touchStart;if(Math.abs(d)>65){suppressClickUntil=performance.now()+600;dispatch(d<0?'next':'prev');}touchStart=null;},{passive:true});
addEventListener('message',e=>{
 const data=e.data;if(!data||typeof data!=='object')return;
 if(isPresenter&&e.source===window.opener&&data.type==='hope-slides-state'&&Number.isInteger(data.current)&&Number.isInteger(data.step))setPosition(data.current,data.step);
 else if(!isPresenter&&e.source===presenterWindow){if(data.type==='hope-slides-ready')sendState();else if(data.type==='hope-slides-action')runAction(data.action,data.value);}
});
function restoreHash(){const match=location.hash.match(/^#(\d+)(?:\.(\d+))?$/);setPosition(match?Number(match[1])-1:0,match?Number(match[2]||0):0);}
addEventListener('hashchange',restoreHash);addEventListener('resize',fit);fit();restoreHash();
if(isPresenter){
 document.body.classList.add('presenter-mode');notes.hidden=false;
 document.getElementById('speaker-status').textContent=window.opener?'발표 화면과 연결됨 · 이 창에서 다음 대사를 진행하세요.':'독립 대사 보기 · 원본 슬라이드의 P 키로 열면 화면과 연결됩니다.';
 if(window.opener)window.opener.postMessage({type:'hope-slides-ready'},'*');
}
