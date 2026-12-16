'use strict';
const select=selector=>document.querySelector(selector);
const en=document.documentElement.lang==='en';
const preview=select('#preview');
if(preview){
 const button=select('#motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function paint(){
    const playing=!preview.paused;
    button.dataset.playing=String(playing);
    button.setAttribute('aria-label',playing?(en?'Pause animation':'暂停动画'):(en?'Play animation':'播放动画'));
 }
 const play=()=>preview.play().catch(paint);
 preview.controls=false;preview.muted=true;button.hidden=false;
 button.onclick=()=>preview.paused?play():preview.pause();
 preview.addEventListener('play',paint);preview.addEventListener('pause',paint);
 preview.addEventListener('error',()=>{button.hidden=true;preview.controls=true});
 paint();if(!reduce.matches)play();
 reduce.addEventListener?.('change',event=>{if(event.matches)preview.pause()});
}
const copy=select('#copy');
if(copy&&navigator.clipboard){
 copy.hidden=false;
 const caption=copy.querySelector('span');
 const initial=caption.textContent;
 copy.onclick=async()=>{
   const code=select('#commands');
   try{await navigator.clipboard.writeText(code.textContent);caption.textContent=en?'Copied':'已复制'}
   catch{
    const range=document.createRange();range.selectNodeContents(code);
    const s=getSelection();s.removeAllRanges();s.addRange(range);
    caption.textContent=en?'Copy selection':'请手动复制';
   }
   setTimeout(()=>{caption.textContent=initial},2200)
 };
}
const movie=select('#film');
if(movie){
 const start=select('#start'),chapters=Array.from(document.querySelectorAll('button.part'));
 if(matchMedia('(max-width: 640px)').matches)movie.poster='../poster-v.jpg';
 start.hidden=false;
 const playAt=t=>{
  if(t!==null)movie.currentTime=t;
  start.hidden=true;movie.play().catch(()=>{start.hidden=false})
 };
 start.onclick=()=>playAt(movie.ended?0:null);
 movie.addEventListener('play',()=>{start.hidden=true});
 movie.addEventListener('ended',()=>{start.hidden=false});
 movie.addEventListener('error',()=>{start.hidden=true});
 movie.addEventListener('timeupdate',()=>{
  chapters.forEach((node,i)=>{
   const t=movie.currentTime+0.016;
   node.setAttribute('aria-current',String(t>=+node.dataset.t&&t<Number(chapters[i+1]?.dataset.t??28)))
  })
 });
 chapters.forEach(b=>b.onclick=()=>playAt(Number(b.dataset.t)));
 const at=Number(new URL(location.href).searchParams.get('t'));
 if(at>0&&at<38.5){
   const seek=()=>{movie.currentTime=at};
   if(movie.readyState>=1)seek();
   else movie.addEventListener('loadedmetadata',seek,{once:true})
 }
}
