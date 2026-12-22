const $ = id => document.getElementById(id);
const scenes = ['住宅走廊','一樓大廳','管理室'];
const styles = ['精緻微縮模型風格','手工雕塑世界','立體手繪世界'];
const letters = ['A','B','C'];
// 每列依 A、B、C 排列，圖檔沿用第二輪選案。
const pictures = [
  ['img/A_HALL.webp','img/B_HALL.webp','img/C_HALL.webp'],
  ['img/A_LOBBY.webp','img/B_LOBBY.webp','img/C_LOBBY.webp'],
  ['img/A_OFF.webp','img/B_OFF.webp','img/C_OFF.webp']
];
const notes = [
  ['門框一層層往內收，邊角磨得圓，燈光沿著外緣勾出一條細線。','門框兩側厚薄略有不同，牆上還看得見灰泥抹過的痕跡。','牆面上下分色，門框和地磚上看得到一筆一筆刷過的色塊。'],
  ['從左邊的入口到高處的小窗，轉角都收成圓弧。大片地面平整，視線落在門窗的輪廓上。','高牆保留了手工抹平的起伏。燈光貼著牆往下照，凹凸的地方特別清楚。','牆腳的深色油漆留下不齊的邊線，地磚的明暗用幾層寬筆觸疊出來。'],
  ['厚桌板、圓凳角和一整排小櫃門都有圓潤的收邊，像一套微縮家具。','木桌和矮凳的邊緣有些微起伏，從桌腳到抽屜都留著手作的厚度。','桌面順著木紋刷出明暗，連天花板燈旁的反光都有水粉畫的筆觸。']
];
let cover=0, scene=0, style=0, vote=-1;
const reel=[[0,1],[1,0],[2,2]];
function shift(delta){
  cover=(cover+delta+reel.length)%reel.length;
  const [r,c]=reel[cover];
  $('heroImg').src=pictures[r][c];
  $('heroImg').alt=scenes[r]+'，'+styles[c];
  $('heroLabel').textContent=scenes[r]+' · '+letters[c]+' 案模擬圖';
  $('num').textContent='0'+(cover+1);
  document.querySelector('.counter i').style.transform='translateX('+cover*100+'%)';
}
$('next').onclick=()=>shift(1);
$('prev').onclick=()=>shift(-1);
function menu(open){
  $('menu').setAttribute('aria-expanded',String(open));
  $('nav').classList.toggle('open',open);
}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu')) menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});
function options(id,labels,action){
  labels.forEach((label,i)=>{
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=()=>action(i);
    $(id).appendChild(b);
  });
}
function press(id,chosen){
  [...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
}
options('scenes',scenes,i=>{scene=i;render()});
options('switchScene',scenes,i=>{scene=i;render()});
options('switchStyle',letters,i=>{style=i;zoom()});
const lights=[...document.querySelectorAll('.light-studies figure')];
let lightIndex=0;
options('switchLight',['霧氣','浮塵','冷暖光'],i=>{lightIndex=i;zoom()});
function openViewer(light){
  const viewer=$('viewer');
  viewer.toggleAttribute('data-light',light);
  viewer.setAttribute('aria-label',light?'放大比較環境氛圍與燈光':'放大比較場景');
  $('switchLight').hidden=!light;
  $('switchScene').hidden=light;
  $('switchStyle').hidden=light;
  zoom();
  viewer.showModal();
}
lights.forEach((figure,i)=>{
  figure.querySelector('button').onclick=()=>{lightIndex=i;openViewer(true)};
});
function zoom(){
  if($('viewer').hasAttribute('data-light')){
    const figure=lights[lightIndex];
    const image=figure.querySelector('img');
    $('caption').textContent=figure.querySelector('figcaption').textContent;
    $('big').src=image.src;
    $('big').alt=image.alt;
    press('switchLight',lightIndex);
    return;
  }
  $('caption').textContent=scenes[scene]+'　／　'+letters[style]+'．'+styles[style];
  $('big').src=pictures[scene][style];
  $('big').alt=$('caption').textContent;
  press('switchStyle',style);
  press('switchScene',scene);
}
function render(){
  press('scenes',scene);
  [...$('cards').children].forEach((article,i)=>{
    const im=article.querySelector('img');
    im.src=pictures[scene][i];
    im.alt=scenes[scene]+'，'+styles[i];
    article.querySelector('button').setAttribute('aria-label','放大 '+letters[i]+' 案'+scenes[scene]);
    article.querySelector('p').textContent=notes[scene][i];
  });
  if($('viewer').open)zoom();
}
styles.forEach((name,i)=>{
  const el=document.createElement('article');
  el.innerHTML='<button class="pic"><img alt=""><svg><use href="#expand"/></svg></button><h3><em>'+letters[i]+'</em>'+name+'</h3><p></p>';
  el.querySelector('button').onclick=()=>{style=i;openViewer(false)};
  $('cards').appendChild(el);
});
render();
$('close').onclick=()=>$('viewer').close();
$('viewer').onclick=e=>{if(e.target===$('viewer'))$('viewer').close()};
$('viewer').onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    const step=e.key==='ArrowRight'?1:-1;
    if($('viewer').hasAttribute('data-light')) lightIndex=(lightIndex+step+lights.length)%lights.length;
    else style=(style+step+styles.length)%styles.length;
    zoom();
  }
};
const choices=[...letters,'都不選'];
function reset(){
  $('manual').hidden=true;
  $('msg').textContent='複製後貼回群組。這頁不會自動送出。';
}
if (['vote','why','manual','msg','copy'].every(id => $(id))) {
options('vote',choices,i=>{vote=i===vote?-1:i;press('vote',vote);reset()});
press('vote',vote);
$('why').oninput=reset;
$('copy').onclick=async()=>{
  const why=$('why').value.trim();
  if(vote<0&&!why){$('msg').textContent='請先選一案或寫下想法。';return}
  const choice=vote<0?'尚未決定':vote===3?'都不選':letters[vote]+'．'+styles[vote];
  const response='《異常公寓》場景美術選案\n整體偏好　'+choice+(why?'\n'+why:'');
  const area=$('manual');
  try{
    await navigator.clipboard.writeText(response);
    area.hidden=true;
    $('msg').textContent='已複製，可以貼回群組了。';
  }catch{
    area.hidden=false;area.value=response;area.focus();area.select();
    $('msg').textContent='瀏覽器限制自動複製，請複製下方文字。';
  }
};

}

// 手機保留整份選單，另外提供可左右滑動的章節列。
const strip=document.createElement('nav');
strip.className='chapters';
strip.setAttribute('aria-label','快速切換章節');
const links=[...$('nav').querySelectorAll('a'),document.querySelector('.artlink')];
const chapters=links.map(link=>{
  const tab=document.createElement('a');
  tab.href=link.hash;
  tab.textContent=link.textContent.trim();
  strip.append(tab);
  return {link,tab,section:document.querySelector(link.hash)};
});
const header=document.querySelector('header');
header.append(strip);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active, pending=false;
function trackSection(force=false){
  pending=false;
  const boundary=header.offsetHeight+22;
  const current=chapters.filter(c=>c.section.getBoundingClientRect().top<=boundary).pop();
  if(current===active&&!force)return;
  active=current;
  for(const c of chapters)for(const a of [c.link,c.tab]){
    if(c===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  if(strip.clientWidth){
    const t=current?.tab;
    const left=t?t.getBoundingClientRect().left+strip.scrollLeft+(t.offsetWidth-strip.clientWidth)/2:0;
    strip.scrollTo({left,behavior:reduced.matches||force?'instant':'smooth'});
  }
}
function scheduleTrack(){
  if(!pending){pending=true;requestAnimationFrame(()=>trackSection())}
}
window.addEventListener('scroll',scheduleTrack,{passive:true});
window.addEventListener('resize',()=>trackSection(true));
window.addEventListener('pageshow',()=>trackSection(true));
const layoutWatch=new ResizeObserver(scheduleTrack);
chapters.forEach(c=>layoutWatch.observe(c.section));
trackSection(true);

function atmosphere(parent,hero){
  const air=document.createElement('div');
  air.className='air';
  air.setAttribute('aria-hidden','true');
  const count=hero?176:104;
  for(let i=0;i<count;i++){
    const dust=document.createElement('i');
    const near=i%11===0;
    const lit=i%3!==0;
    const size=near?9+Math.random()*9:1.9+Math.random()*3.1;
    const x=lit?'calc(var(--lamp) + '+((Math.random()-Math.random())*36)+'%)':Math.random()*100+'%';
    const glow=(hero ? 1.25 : .70)*(lit ? .51 : .23)+Math.random()*.32;
    const seconds=(near?6:9)+Math.random()*9;
    if(near)dust.className='near';
    dust.style.cssText=[
      'left:'+x,'top:'+(Math.random()*100+9)+'%',
      '--size:'+size+'px','--glow:'+glow,
      '--rise:-'+(near?225:105+Math.random()*75)+'px',
      '--drift:'+(Math.random()-.5)*78+'px',
      'animation-duration:'+seconds+'s','animation-delay:-'+Math.random()*seconds+'s'
    ].join(';');
    air.append(dust);
  }
  parent.append(air);
}
atmosphere(document.body,false);
atmosphere(document.querySelector('.cover'),true);
