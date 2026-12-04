'use strict';
const $=id=>document.getElementById(id);
/* چیدمان‌ها: 0 = یک خانه، r = کنار هم، c = زیر هم */
const r=(t,a,b)=>['r',t,a,b], c=(t,a,b)=>['c',t,a,b];
const h2=r(.5,0,0), v2=c(.5,0,0), h3=r(1/3,0,h2), v3=c(1/3,0,v2);
const LAYOUTS={
 1:[0],
 2:[h2,v2,r(.64,0,0),c(.66,0,0)],
 3:[r(.6,0,v2),c(.6,0,h2),r(.4,v2,0),c(.4,h2,0),h3,v3],
 4:[r(.58,c(.64,0,0),c(.36,0,0)),c(.62,0,h3),r(.64,0,v3),c(.5,h2,h2),c(.5,r(.62,0,0),r(.38,0,0))],
 5:[c(.58,h2,h3),r(.5,c(.6,0,0),v3),c(.6,r(.64,0,v2),h2),r(.6,c(.68,0,h2),v2),c(.24,h2,c(.68,0,h2))],
 6:[c(.62,r(.66,0,v2),h3),r(.5,c(1/3,0,c(.62,0,0)),c(.45,0,c(.4,0,0))),c(1/3,h2,c(.5,h2,h2)),r(1/3,v2,r(.5,v2,v2))],
 7:[c(.3,h2,c(.58,h3,h2)),r(.5,c(.45,0,c(.5,h2,0)),c(1/3,0,v2)),c(.55,r(.6,0,v3),h3)],
 8:[c(.34,h3,c(.5,h2,h3)),r(.5,c(.4,0,c(.5,h2,0)),c(.25,0,c(1/3,h2,0))),c(.5,r(.5,0,c(.5,h2,0)),r(.5,v2,v2))],
 9:[c(1/3,h3,c(.5,h3,h3)),c(.3,h3,c(.56,r(.55,0,v3),h2)),r(.34,c(.4,0,v2),r(.5,v3,v3))]
};

const RATIOS={'۱:۱':1,'۴:۵':4/5,'۳:۴':3/4,'۹:۱۶':9/16,'۱۶:۹':16/9};
const COLORS=['#ffffff','#f1ede6','#101012','#f4d9dc','#cdd9cb','#c9d6ee','#1c2747','#5a1f2c','grad:#ffd6c2,#c9c3ff','grad:#232744,#6b3f6e'];
const FONTS={'وزیر':['Vazirmatn',600],'لاله‌زار':['Lalezar',400],'مرحی':['Marhey',600],'نستعلیق':['Gulzar',400]};
const PLACES={below:'زیر عکس',over:'روی عکس'};
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);

const fresh=()=>({img:null,z:1,x:0,y:0,text:''});
const S={n:3,li:0,tree:null,ratio:'۱:۱',bg:'#ffffff',gap:16,radius:34,title:'',font:'وزیر',place:'below',tsize:100,circle:false,frame:'simple',filter:'none',stickers:[]};
const P=Array.from({length:9},fresh);
const clone=t=>t===0?0:[t[0],t[1],clone(t[2]),clone(t[3])];
S.tree=clone(LAYOUTS[3][0]);

const FRAMES={simple:'ساده',shadow:'سایه‌دار',polaroid:'پولاروید',album:'آلبوم'};
const FILTERS={none:'اصلی',mono:'سیاه‌وسفید',warm:'گرم',cool:'سرد',fade:'محو'};
const MOODS={
 'روشن':{bg:'#ffffff',frame:'simple',filter:'none',gap:16,radius:34,font:'وزیر'},
 'شب':{bg:'#101012',frame:'simple',filter:'cool',gap:12,radius:48,font:'وزیر'},
 'کاغذی':{bg:'#f1ede6',frame:'polaroid',filter:'warm',gap:22,radius:8,font:'مرحی'},
 'رویایی':{bg:'photo',frame:'shadow',filter:'fade',gap:28,radius:60,font:'لاله‌زار'},
 'آلبوم':{bg:'#cdd9cb',frame:'album',filter:'none',gap:26,radius:10,font:'نستعلیق'},
 'کلاسیک':{bg:'#101012',frame:'shadow',filter:'mono',gap:10,radius:0,font:'وزیر'}
};
const EMOJIS=['❤️','✨','🌸','🦋','⭐','🌙','☀️','🍒','🎀','🔥','☕','🎧','📷','✈️','🌿','👑'];
let selSt=-1, dragSt=false, hold=0, lift=-1, over=-1;
let sel=-1, swapping=false, rects=[], splits=[], dragSplit=null;
const cv=$('board'), ctx=cv.getContext('2d');
let W=1000,H=1000; // مختصات منطقی؛ عرض همیشه 1000

/* ---------- هندسه ---------- */
function geometry(){
  W=1000; H=W/RATIOS[S.ratio];
  const g=S.gap, th=S.title.trim()?90*S.tsize/100:0;
  rects=[]; splits=[];
  (function walk(t,x,y,w,h,path){
    if(t===0){rects.push({x,y,w,h,path});return}
    const [d,p,a,b]=t;
    if(d==='r'){const wa=(w-g)*p;
      splits.push({node:t,d,x:x+wa,y,w:g,h,box:{x,y,w,h}});
      walk(a,x,y,wa,h,path.concat([[t,0]]));walk(b,x+wa+g,y,w-g-wa,h,path.concat([[t,1]]));
    }else{const ha=(h-g)*p;
      splits.push({node:t,d,x,y:y+ha,w,h:g,box:{x,y,w,h}});
      walk(a,x,y,w,ha,path.concat([[t,0]]));walk(b,x,y+ha+g,w,h-g-ha,path.concat([[t,1]]));
    }
  })(S.tree,g,g,W-2*g,H-2*g-th,[]);
}
const paper=()=>S.frame==='polaroid'||S.frame==='album';
function imageArea(i){
  const R=rects[i], pad=paper()?Math.min(14,R.w*.05):0;
  const has=P[i].text.trim() && S.place==='below';
  let cap=has?Math.min(R.h*.34,captionSize()*2.1):0;
  if(paper())cap=Math.max(cap,Math.min(R.h*.16,52))-pad;
  cap=Math.max(0,cap);
  return {x:R.x+pad,y:R.y+pad,w:R.w-2*pad,h:R.h-2*pad-cap,cap,pad};
}
const captionSize=()=>29*S.tsize/100;

/* ---------- رسم (پیش‌نمایش و خروجی یکی است) ---------- */
function round(g,x,y,w,h,rad){
  rad=Math.max(0,Math.min(rad,w/2,h/2));
  g.beginPath();g.moveTo(x+rad,y);
  g.arcTo(x+w,y,x+w,y+h,rad);g.arcTo(x+w,y+h,x,y+h,rad);
  g.arcTo(x,y+h,x,y,rad);g.arcTo(x,y,x+w,y,rad);g.closePath();
}
function isDark(){
  if(S.bg==='photo')return true;
  const hex=S.bg.replace('grad:','').split(',')[0];
  const v=parseInt(hex.slice(1),16);
  return ((v>>16)*.299+((v>>8)&255)*.587+(v&255)*.114)<130;
}
function fit(g,text,max){
  if(g.measureText(text).width<=max)return text;
  const a=[...text];
  while(a.length&&g.measureText(a.join('')+'…').width>max)a.pop();
  return a.join('')+'…';
}
function cover(i,A){
  const p=P[i], im=p.img;
  const s=Math.max(A.w/im.width,A.h/im.height)*p.z, w=im.width*s, h=im.height*s;
  const mx=(w-A.w)/2, my=(h-A.h)/2;
  return {w,h,mx,my,x:A.x-mx+p.x*mx,y:A.y-my+p.y*my};
}
const blurs=new WeakMap();
function blurred(im){
  let k=blurs.get(im);if(k)return k;
  const step=(src,n)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.imageSmoothingQuality='high';
    const m=Math.min(src.width,src.height);x.drawImage(src,(src.width-m)/2,(src.height-m)/2,m,m,0,0,n,n);return c};
  k=step(step(step(step(step(im,160),48),14),48),192);blurs.set(im,k);return k;
}
function background(g){
  if(S.bg==='photo'){
    const p=P.slice(0,S.n).find(p=>p.img), m=Math.max(W,H);
    g.fillStyle='#3a3548';g.fillRect(0,0,W,H);
    if(p){g.imageSmoothingQuality='high';g.drawImage(blurred(p.img),(W-m)/2,(H-m)/2,m,m)}
    g.fillStyle='rgba(10,8,20,.28)';
  }else if(S.bg.startsWith('grad:')){
    const [a,b]=S.bg.slice(5).split(','), gr=g.createLinearGradient(0,0,W,H);
    gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;
  }else g.fillStyle=S.bg;
  g.fillRect(0,0,W,H);
}
/* فیلتر با ترکیب رنگ، چون Safari از ctx.filter پشتیبانی نمی‌کند */
function tint(g,A){
  const f=(mode,color,alpha)=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=alpha;g.fillStyle=color;g.fillRect(A.x,A.y,A.w,A.h);g.restore()};
  if(S.filter==='mono')f('saturation','#000',1);
  if(S.filter==='warm')f('soft-light','#ff8a2a',.6);
  if(S.filter==='cool')f('soft-light','#2a6cff',.55);
  if(S.filter==='fade'){f('saturation','#000',.3);f('source-over','#efe4da',.2)}
}
function paint(g,preview){
  const [fam,wt]=FONTS[S.font];
  const font=size=>`${wt} ${size}px ${fam}, Vazirmatn, sans-serif`;
  background(g);
  const ink=isDark()?'#fff':'#19181d', px=g.getTransform().a;
  g.direction='rtl';g.textAlign='center';g.textBaseline='middle';
  rects.forEach((R,i)=>{
    const A=imageArea(i), p=P[i], card=paper(), rad=card?Math.min(S.radius,28):S.radius;
    g.save();
    if(S.frame==='album'){
      const cx=R.x+R.w/2, cy=R.y+R.h/2;
      g.translate(cx,cy);g.rotate([-2.2,1.8,1.2,-1.6,2,-1,1.5,-2,.9][i]*Math.PI/180);g.scale(.95,.95);g.translate(-cx,-cy);
    }
    if(card||S.frame==='shadow'){
      g.save();g.shadowColor='rgba(15,10,30,.34)';g.shadowBlur=28*px;g.shadowOffsetY=10*px;
      round(g,R.x,R.y,R.w,card?R.h:A.h,rad);g.fillStyle=card?'#fdfcf9':'#d8d6de';g.fill();g.restore();
    }
    g.save();round(g,A.x,A.y,A.w,A.h,card?Math.max(0,rad-A.pad):rad);g.clip();
    if(p.img){const k=cover(i,A);g.drawImage(p.img,k.x,k.y,k.w,k.h);tint(g,A)}
    else{
      g.fillStyle=!card&&isDark()?'rgba(255,255,255,.14)':'rgba(30,28,50,.09)';g.fillRect(A.x,A.y,A.w,A.h);
      if(preview){g.fillStyle=card?'#19181d':ink;g.globalAlpha=.5;g.font='400 56px system-ui';g.fillText('+',A.x+A.w/2,A.y+A.h/2)}
    }
    const text=p.text.trim();
    if(text&&S.place==='over'){
      const sh=Math.min(A.h*.55,captionSize()*4), gr=g.createLinearGradient(0,A.y+A.h-sh,0,A.y+A.h);
      gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.68)');
      g.fillStyle=gr;g.fillRect(A.x,A.y+A.h-sh,A.w,sh);
      g.fillStyle='#fff';g.font=font(captionSize());
      g.fillText(fit(g,text,A.w-36),A.x+A.w/2,A.y+A.h-captionSize());
    }
    g.restore();
    if(text&&S.place==='below'&&A.cap){
      const space=A.cap+A.pad;
      g.fillStyle=card?'#2a2730':ink;g.font=font(Math.min(captionSize(),space*.62));
      g.fillText(fit(g,text,A.w-12),A.x+A.w/2,A.y+A.h+space/2+1);
    }
    g.restore();
  });
  if(S.title.trim()){
    const th=90*S.tsize/100;
    g.fillStyle=ink;g.font=`${wt} ${42*S.tsize/100}px ${fam}, Vazirmatn, sans-serif`;
    g.fillText(fit(g,S.title.trim(),W-60),W/2,H-S.gap/2-th/2);
  }
  S.stickers.forEach(s=>{
    g.font=`${s.s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.fillStyle='#000';
    g.fillText(s.e,s.x*W,s.y*H);
  });
  if(!preview)return;
  const st=S.stickers[selSt];
  if(st){g.save();g.beginPath();g.arc(st.x*W,st.y*H,st.s*.68,0,Math.PI*2);g.setLineDash([14,10]);g.lineWidth=5;g.strokeStyle='#2f46e8';g.stroke();g.restore()}
  if(lift>=0){
    [lift,over].forEach((i,n)=>{if(i<0)return;const R=rects[i];round(g,R.x,R.y,R.w,R.h,S.radius);
      g.fillStyle=n?'rgba(47,70,232,.34)':'rgba(255,255,255,.45)';g.fill()});
  }
  if(sel>=0){
    const R=rects[sel];
    g.save();round(g,R.x+3,R.y+3,R.w-6,R.h-6,S.radius);
    g.lineWidth=10;g.strokeStyle='#fff';g.stroke();g.lineWidth=5;g.strokeStyle='#2f46e8';
    if(swapping)g.setLineDash([18,12]);
    g.stroke();g.restore();
  }
  splits.forEach(s=>{
    const cx=s.x+s.w/2, cy=s.y+s.h/2, on=dragSplit&&dragSplit.node===s.node;
    const w=s.d==='r'?9:54, h=s.d==='r'?54:9;
    round(g,cx-w/2,cy-h/2,w,h,5);
    g.fillStyle=on?'#2f46e8':'rgba(255,255,255,.92)';g.fill();
    g.lineWidth=1.5;g.strokeStyle='rgba(0,0,0,.28)';g.stroke();
  });
  if(S.circle){
    g.save();g.beginPath();g.rect(0,0,W,H);
    g.arc(W/2,H/2,Math.min(W,H)/2,0,Math.PI*2,true);
    g.fillStyle='rgba(8,8,12,.62)';g.fill();g.restore();
  }
}
function draw(){
  geometry();
  const st=$('stage'), cs=getComputedStyle(st);
  const mw=st.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const mh=st.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const cw=Math.max(60,Math.min(mw,mh*W/H)), ch=cw*H/W, dpr=Math.min(devicePixelRatio||1,2.5);
  const pw=Math.round(cw*dpr), ph=Math.round(ch*dpr);
  cv.style.width=cw+'px';cv.style.height=ch+'px';
  if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
  ctx.setTransform(pw/W,0,0,ph/H,0,0);
  paint(ctx,true);
}

/* ---------- لمس و ماوس ---------- */
const pts=new Map(); let moved=0, start=null, pinch=0, downSel=-1;
const pos=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height,k:W/b.width}};
const tileAt=q=>rects.findIndex(R=>q.x>=R.x&&q.x<=R.x+R.w&&q.y>=R.y&&q.y<=R.y+R.h);
function splitAt(q){
  const reach=15*q.k; let best=null,bd=reach;
  for(const s of splits){
    const along=s.d==='r'?(q.y>=s.y&&q.y<=s.y+s.h):(q.x>=s.x&&q.x<=s.x+s.w);
    const dist=s.d==='r'?Math.abs(q.x-(s.x+s.w/2)):Math.abs(q.y-(s.y+s.h/2));
    if(along&&dist<bd){best=s;bd=dist}
  }
  return best;
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
cv.addEventListener('pointerdown',e=>{
  cv.setPointerCapture(e.pointerId);
  const q=pos(e);pts.set(e.pointerId,q);
  if(pts.size===1){
    moved=0;start=q;
    let hit=-1;S.stickers.forEach((s,i)=>{if(Math.hypot(q.x-s.x*W,q.y-s.y*H)<Math.max(s.s*.6,22*q.k))hit=i});
    dragSt=hit>=0;
    if(dragSt){selSt=hit;dragSplit=null;downSel=-1;if(sel>=0)select(-1);showTab('stick');syncSticker()}
    else{
      dragSplit=splitAt(q);downSel=tileAt(q);
      if(selSt>=0){selSt=-1;syncSticker()}
      const i=downSel;
      if(!dragSplit&&i>=0&&P[i].img&&S.n>1)hold=setTimeout(()=>{if(moved<8){lift=i;over=-1;moved=99;draw()}},420);
    }
    draw()
  }
  else{clearTimeout(hold);lift=-1;dragSt=false;dragSplit=null;const [a,b]=[...pts.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);moved=99}
});
cv.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;
  const q=pos(e), old=pts.get(e.pointerId);pts.set(e.pointerId,q);
  moved=Math.max(moved,Math.hypot(q.x-start.x,q.y-start.y)/q.k);
  if(moved>8)clearTimeout(hold);
  if(lift>=0){const t=tileAt(q);over=t===lift?-1:t;draw();return}
  if(dragSt){const s=S.stickers[selSt];s.x=clamp(s.x+(q.x-old.x)/W,0,1);s.y=clamp(s.y+(q.y-old.y)/H,0,1);draw();return}
  if(dragSplit){
    const s=dragSplit,B=s.box;
    let t=s.d==='r'?(q.x-B.x-S.gap/2)/(B.w-S.gap):(q.y-B.y-S.gap/2)/(B.h-S.gap);
    for(const snap of [1/3,.5,2/3])if(Math.abs(t-snap)<.018)t=snap;
    s.node[1]=clamp(t,.15,.85);draw();return;
  }
  const i=downSel;
  if(i<0||!P[i].img)return;
  if(pts.size===2){
    const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);
    if(pinch)P[i].z=clamp(P[i].z*d/pinch,1,4);
    pinch=d;draw();syncTile();
  }else if(moved>6){
    const k=cover(i,imageArea(i));
    if(k.mx>1)P[i].x=clamp(P[i].x+(q.x-old.x)/k.mx,-1,1);
    if(k.my>1)P[i].y=clamp(P[i].y+(q.y-old.y)/k.my,-1,1);
    draw();
  }
});
function swapTiles(a,b){[P[a],P[b]]=[P[b],P[a]];savePhoto(a);savePhoto(b);save()}
const up=e=>{clearTimeout(hold);
  if(lift>=0){if(over>=0&&e.type==='pointerup')swapTiles(lift,over);lift=over=-1;draw()}
  pts.delete(e.pointerId);pinch=0;if(!pts.size){if(dragSplit){dragSplit=null;draw()}save()}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('click',e=>{
  if(moved>6)return;
  const q=pos(e);if(dragSt||splitAt(q))return;
  const i=tileAt(q);
  if(swapping&&i>=0){swapTiles(sel,i);swapping=false;select(i);return}
  select(i);
  if(i>=0&&!P[i].img)pick(i);
});
cv.addEventListener('wheel',e=>{
  const i=tileAt(pos(e));if(i<0||!P[i].img)return;
  e.preventDefault();P[i].z=clamp(P[i].z*Math.exp(-e.deltaY/500),1,4);draw();syncTile();save();
},{passive:false});

/* ---------- عکس‌ها ---------- */
let target=0;
function pick(i){target=i;$('one').value='';$('one').click()}
function load(src){return new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(src);
  im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u})}
async function prepare(file){
  const im=await load(file), s=Math.min(1,2200/Math.max(im.naturalWidth,im.naturalHeight));
  const k=document.createElement('canvas');
  k.width=Math.round(im.naturalWidth*s);k.height=Math.round(im.naturalHeight*s);
  k.getContext('2d').drawImage(im,0,0,k.width,k.height);
  return k;
}
async function put(i,file){
  try{const k=await prepare(file);Object.assign(P[i],{img:k,z:1,x:0,y:0});draw();savePhoto(i);save()}
  catch{alert('این فایل باز نشد. یک عکس دیگر انتخاب کنید.')}
}
$('one').onchange=async e=>{const f=e.target.files[0];if(f){await put(target,f);syncTile()}};
$('addMany').onclick=()=>{$('many').value='';$('many').click()};
$('many').onchange=async e=>{
  const files=[...e.target.files].slice(0,9);if(!files.length)return;
  let empty=[...Array(S.n).keys()].filter(i=>!P[i].img);
  if(files.length>empty.length){
    const filled=S.n-empty.length, need=Math.min(9,filled+files.length);
    if(need>S.n)setCount(need);
    empty=[...Array(S.n).keys()].filter(i=>!P[i].img);
    if(!empty.length)empty=[...Array(S.n).keys()];
  }
  for(let j=0;j<files.length&&j<empty.length;j++)await put(empty[j],files[j]);
};

/* ---------- پنل ---------- */
function select(i){if(i>=0)selSt=-1;sel=i;swapping=false;$('general').style.display=i<0?'contents':'none';$('tile').hidden=i<0;syncTile();draw()}
function syncTile(){
  if(sel<0)return;
  const p=P[sel];
  $('tileName').textContent='عکس '+fa(sel+1);
  if(document.activeElement!==$('caption'))$('caption').value=p.text;
  $('zoom').value=p.z*100;
  $('replace').textContent=p.img?'تعویض عکس':'انتخاب عکس';
  $('tileHint').textContent=swapping?'حالا روی خانه‌ی مقصد بزنید.':'عکس را با انگشت جابه‌جا کنید؛ با دو انگشت زوم کنید.';
}
function resize(dir){
  for(const [node,side] of rects[sel].path)node[1]=clamp(node[1]+(side?-1:1)*dir*.035,.15,.85);
  draw();save();
}
$('done').onclick=()=>select(-1);
$('bigger').onclick=()=>resize(1);
$('smaller').onclick=()=>resize(-1);
$('swap').onclick=()=>{swapping=!swapping;syncTile();draw()};
$('replace').onclick=()=>pick(sel);
$('remove').onclick=()=>{Object.assign(P[sel],fresh(),{text:P[sel].text});savePhoto(sel);save();syncTile();draw()};
$('caption').oninput=e=>{P[sel].text=e.target.value;draw();save()};
$('zoom').oninput=e=>{P[sel].z=e.target.value/100;draw();save()};

function chips(box,items,cls,isOn,onPick){
  [...box.querySelectorAll('button')].forEach(b=>b.remove());
  items.forEach(([key,label,style])=>{
    const b=document.createElement('button');b.className=cls;b.innerHTML=label;
    if(style)Object.assign(b.style,style);
    b.setAttribute('aria-pressed',isOn(key));b.setAttribute('aria-label',b.textContent||String(key));
    b.onclick=()=>{onPick(key);ui();draw();save()};box.append(b);
  });
}
function thumb(tree){
  let out='';
  (function w(t,x,y,wd,h){
    if(t===0){out+=`<rect x="${x+1}" y="${y+1}" width="${wd-2}" height="${h-2}" rx="3"/>`;return}
    const [d,p,a,b]=t;
    if(d==='r'){w(a,x,y,wd*p,h);w(b,x+wd*p,y,wd*(1-p),h)}else{w(a,x,y,wd,h*p);w(b,x,y+h*p,wd,h*(1-p))}
  })(tree,0,0,40,40);
  return `<svg viewBox="0 0 40 40">${out}</svg>`;
}
function setCount(n){S.n=n;S.li=0;S.tree=clone(LAYOUTS[n][0]);if(sel>=0)select(-1);ui();draw();save()}
function ui(){
  chips($('counts'),[1,2,3,4,5,6,7,8,9].map(n=>[n,fa(n)]),'chip num',k=>k===S.n,setCount);
  chips($('layouts'),LAYOUTS[S.n].map((t,i)=>[i,thumb(t)]),'layout',k=>k===S.li,i=>{S.li=i;S.tree=clone(LAYOUTS[S.n][i])});
  chips($('ratios'),Object.keys(RATIOS).map(k=>[k,k]),'chip',k=>k===S.ratio,k=>S.ratio=k);
  chips($('colors'),COLORS.map(k=>[k,'',{background:k.startsWith('grad:')?`linear-gradient(135deg,${k.slice(5)})`:k}]),'swatch',k=>k===S.bg,k=>S.bg=k);
  chips($('fonts'),Object.keys(FONTS).map(k=>[k,k,{fontFamily:FONTS[k][0]}]),'chip',k=>k===S.font,k=>{S.font=k;loadFonts()});
  chips($('places'),Object.entries(PLACES),'chip',k=>k===S.place,k=>S.place=k);
  $('gap').value=S.gap;$('radius').value=S.radius;$('tsize').value=S.tsize;$('title').value=S.title;
  $('circle').setAttribute('aria-pressed',S.circle);
  chips($('moods'),Object.keys(MOODS).map(k=>[k,k]),'chip',k=>Object.entries(MOODS[k]).every(([a,v])=>S[a]===v),k=>{Object.assign(S,MOODS[k]);loadFonts()});
  chips($('frames'),Object.entries(FRAMES),'chip',k=>k===S.frame,k=>S.frame=k);
  chips($('filters'),Object.entries(FILTERS),'chip',k=>k===S.filter,k=>S.filter=k);
  const b=document.createElement('button');b.className='chip';b.textContent='تار';b.setAttribute('aria-pressed',S.bg==='photo');
  b.onclick=()=>{S.bg='photo';ui();draw();save()};$('colors').append(b);
  syncSticker();
}
function showTab(name){
  document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x.dataset.tab===name));
  document.querySelectorAll('[data-body]').forEach(x=>x.hidden=x.dataset.body!==name);
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{showTab(b.dataset.tab);if(selSt>=0){selSt=-1;syncSticker();draw()}});
function syncSticker(){const s=S.stickers[selSt];$('stEdit').hidden=!s;if(s)$('ssize').value=s.s}
EMOJIS.forEach(e=>{const b=document.createElement('button');b.className='emoji';b.textContent=e;
  b.onclick=()=>{if(S.stickers.length>=20)return;const n=S.stickers.length%5;S.stickers.push({e,x:.38+n*.06,y:.38+n*.06,s:130});selSt=S.stickers.length-1;syncSticker();draw();save()};
  $('emojis').append(b)});
$('ssize').oninput=e=>{const s=S.stickers[selSt];if(s){s.s=+e.target.value;draw();save()}};
$('sdel').onclick=()=>{S.stickers.splice(selSt,1);selSt=-1;syncSticker();draw();save()};
$('custom').oninput=e=>{S.bg=e.target.value;ui();draw();save()};
const rand=a=>a[Math.floor(Math.random()*a.length)];
$('shuffle').onclick=()=>{
  if(sel>=0)select(-1);
  S.li=Math.floor(Math.random()*LAYOUTS[S.n].length);S.tree=clone(LAYOUTS[S.n][S.li]);
  Object.assign(S,MOODS[rand(Object.keys(MOODS))]);ui();draw();save();loadFonts();
};
let armed=0;
$('reset').onclick=()=>{
  if(!armed){$('reset').textContent='همه‌چیز پاک شود؟ دوباره بزنید';armed=setTimeout(()=>{armed=0;$('reset').textContent='شروع دوباره'},3000);return}
  clearTimeout(armed);armed=0;$('reset').textContent='شروع دوباره';
  P.forEach((p,i)=>{Object.assign(p,fresh());savePhoto(i)});
  Object.assign(S,MOODS['روشن'],{stickers:[],title:'',ratio:'۱:۱',circle:false});selSt=-1;setCount(3);
};
for(const k of ['gap','radius','tsize'])$(k).oninput=e=>{S[k]=+e.target.value;draw();save()};
$('title').oninput=e=>{S.title=e.target.value;draw();save()};
$('circle').onclick=()=>{S.circle=!S.circle;ui();draw();save()};

function loadFonts(){
  if(!document.fonts)return Promise.resolve();
  const [f,w]=FONTS[S.font];
  return Promise.race([document.fonts.load(`${w} 40px ${f}`,'متن').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]).then(draw);
}

/* ---------- خروجی ---------- */
let outFile=null, round_=false;
function render(){
  geometry();
  const s=2400/Math.max(W,H), k=document.createElement('canvas');
  k.width=Math.round(W*s);k.height=Math.round(H*s);
  const g=k.getContext('2d');g.imageSmoothingQuality='high';
  if(round_){g.beginPath();g.arc(k.width/2,k.height/2,Math.min(k.width,k.height)/2,0,Math.PI*2);g.clip()}
  g.scale(k.width/W,k.height/H);paint(g,false);
  k.toBlob(b=>{
    if(!b){alert('ساخت عکس انجام نشد. دوباره امتحان کنید.');return}
    outFile=new File([b],'ghab.png',{type:'image/png'});
    URL.revokeObjectURL($('result').src);
    $('result').src=URL.createObjectURL(b);$('sheet').hidden=false;
  },'image/png');
}
$('export').onclick=async()=>{select(-1);selSt=-1;syncSticker();await loadFonts();round_=false;$('shape').textContent='دایره‌ای';render()};
$('shape').onclick=()=>{round_=!round_;$('shape').textContent=round_?'مربع / کامل':'دایره‌ای';render()};
$('share').onclick=async()=>{
  if(navigator.canShare&&navigator.canShare({files:[outFile]})){
    try{await navigator.share({files:[outFile]});return}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a');a.href=$('result').src;a.download=outFile.name;a.click();
};
$('close').onclick=()=>$('sheet').hidden=true;

/* ---------- ذخیره روی خود دستگاه ---------- */
const db=new Promise(ok=>{try{const q=indexedDB.open('ghab',1);
  q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}catch{ok(null)}});
async function dbPut(k,v){const d=await db;if(!d)return;try{d.transaction('kv','readwrite').objectStore('kv').put(v,k)}catch{}}
async function dbGet(k){const d=await db;if(!d)return;return new Promise(ok=>{try{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok()}catch{ok()}})}
let timer, ready=false;
function save(){if(!ready)return;clearTimeout(timer);timer=setTimeout(()=>dbPut('state',{S,P:P.map(({img,...rest})=>rest)}),300)}
function savePhoto(i){const im=P[i].img;if(!im){dbPut('img'+i,null);return}im.toBlob(b=>dbPut('img'+i,b),'image/jpeg',.92)}
async function restore(){
  const data=await dbGet('state');
  if(data){
    Object.assign(S,data.S);
    data.P.forEach((p,i)=>Object.assign(P[i],p));
    for(let i=0;i<9;i++){const b=await dbGet('img'+i);if(b)try{P[i].img=await prepare(b)}catch{}}
  }
  ready=true;ui();draw();loadFonts();
}
new ResizeObserver(draw).observe($('stage'));
ui();draw();restore();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
