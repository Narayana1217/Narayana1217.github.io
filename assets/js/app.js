/* Portfolio template: router, pages, animations. Content comes from data.js. */
(function(){
'use strict';
var D=window.DATA,$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var G=window.gsap,ST=window.ScrollTrigger,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(G&&ST)G.registerPlugin(ST);
var ss={get:function(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
var view=$('#view'),cleanups=[],lenis=null,current=null,busy=false;
var ARROW='↗';
var allSkills=[];D.skills.forEach(function(g){g.items.forEach(function(s){allSkills.push({n:s,g:g})})});
function dec(s){return String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&')}
function usage(n){var k=n.toLowerCase();return D.projects.filter(function(p){return p.tags.some(function(t){var x=t.toLowerCase();return x===k||(k==='aws'&&x.indexOf('aws')===0)||(k==='kubernetes'&&x==='eks')})})}
function btn(href,label,kind,ext){return '<a class="btn btn-'+(kind||'p')+' mag" href="'+href+'"'+(ext?' target="_blank" rel="noopener"':'')+'><span class="t"><span>'+label+'</span><span>'+label+'</span></span><span class="ar" aria-hidden="true">'+ARROW+'</span></a>'}
function lines(arr){return arr.map(function(l){return '<span class="line"><span>'+l+'</span></span>'}).join('')}
function chips(a){return a.map(function(t){return '<span class="chip">'+t+'</span>'}).join('')}
function catCls(c){return D.cats.indexOf(c)%2?'f':'d'}
function pad2(n){return String(n).padStart(2,'0')}
function on(el,ev,fn,o){el.addEventListener(ev,fn,o);cleanups.push(function(){el.removeEventListener(ev,fn,o)})}
function every(fn,ms){var id=setInterval(fn,ms);cleanups.push(function(){clearInterval(id)})}
var toastT;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on')},1900)}
function copy(text,msg){function fb(){var ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();toast(ok?msg:'Copy was blocked. Select the text instead.')}try{navigator.clipboard.writeText(text).then(function(){toast(msg)},fb)}catch(e){fb()}}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ============ generative art for cards ============ */
function art(c,seed,mode){
  if(!c)return;var p=c.parentElement,w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;
  var dpr=Math.min(devicePixelRatio||1,2);c.width=w*dpr;c.height=h*dpr;var x=c.getContext('2d');x.scale(dpr,dpr);
  var r=rng(seed*997),acc='255,95,31',ice='138,180,255';
  var g=x.createRadialGradient(w*(.3+r()*.4),h*(.3+r()*.4),0,w/2,h/2,Math.max(w,h));g.addColorStop(0,'rgba('+acc+',.16)');g.addColorStop(.5,'rgba(19,22,29,1)');g.addColorStop(1,'#0b0d11');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(255,255,255,.035)';x.lineWidth=1;var s=28;for(var i=0;i<w;i+=s){x.beginPath();x.moveTo(i+.5,0);x.lineTo(i+.5,h);x.stroke()}for(i=0;i<h;i+=s){x.beginPath();x.moveTo(0,i+.5);x.lineTo(w,i+.5);x.stroke()}
  mode=mode||(seed%3);
  if(mode===0){/* node graph */
    var N=26,nodes=[];for(i=0;i<N;i++)nodes.push([w*.08+r()*w*.84,h*.12+r()*h*.76,r()]);
    for(i=0;i<N;i++)for(var j=i+1;j<N;j++){var dx=nodes[i][0]-nodes[j][0],dy=nodes[i][1]-nodes[j][1],d=Math.sqrt(dx*dx+dy*dy);if(d<w*.2){x.strokeStyle='rgba(255,255,255,'+(.16*(1-d/(w*.2)))+')';x.beginPath();x.moveTo(nodes[i][0],nodes[i][1]);x.lineTo(nodes[j][0],nodes[j][1]);x.stroke()}}
    nodes.forEach(function(n){var hot=n[2]>.82;x.fillStyle=hot?'rgb('+acc+')':'rgba(236,234,230,.7)';x.beginPath();x.arc(n[0],n[1],hot?4:2,0,7);x.fill();if(hot){x.strokeStyle='rgba('+acc+',.35)';x.beginPath();x.arc(n[0],n[1],12,0,7);x.stroke()}});
  }else if(mode===1){/* pod grid */
    var cols=Math.floor(w/22),rows=Math.floor(h/22),ox=(w-cols*22)/2+3,oy=(h-rows*22)/2+3;
    for(i=0;i<cols;i++)for(j=0;j<rows;j++){var v=r(),cx=(i/cols-.5),cy=(j/rows-.5),dd=Math.sqrt(cx*cx+cy*cy);if(v<dd*1.3-.15)continue;x.fillStyle=v>.93?'rgba('+acc+',.9)':v>.85?'rgba('+ice+',.6)':'rgba(94,227,161,'+(.12+v*.18)+')';x.fillRect(ox+i*22,oy+j*22,16,16)}
  }else{/* waves */
    for(i=0;i<22;i++){x.beginPath();var amp=10+r()*30,fr=.004+r()*.008,ph=r()*6,yb=h*.2+i*(h*.6/22);for(var k=0;k<=w;k+=6){var yy=yb+Math.sin(k*fr+ph)*amp*Math.sin(k/w*Math.PI);k?x.lineTo(k,yy):x.moveTo(k,yy)}x.strokeStyle=i%5===0?'rgba('+acc+',.7)':'rgba(236,234,230,'+(.05+i/80)+')';x.lineWidth=i%5===0?1.5:1;x.stroke()}
  }
  var vg=x.createLinearGradient(0,h*.5,0,h);vg.addColorStop(0,'rgba(11,13,17,0)');vg.addColorStop(1,'rgba(11,13,17,.7)');x.fillStyle=vg;x.fillRect(0,0,w,h);
}
function paintArt(){$$('canvas[data-art]',view).forEach(function(c){art(c,+c.dataset.art,c.dataset.mode?+c.dataset.mode:undefined)})}

/* ============ globe ============ */
function globe(c){
  var x=c.getContext('2d'),w,h,dpr=Math.min(devicePixelRatio||1,1.5),pts=[],hubs=[],arcs=[],rot=0,mx=0,my=0,tmx=0,tmy=0,raf,run=true,t0=performance.now();
  var N=900,ga=Math.PI*(3-Math.sqrt(5));for(var i=0;i<N;i++){var y=1-(i/(N-1))*2,rr=Math.sqrt(1-y*y),th=ga*i;pts.push([Math.cos(th)*rr,y,Math.sin(th)*rr])}
  var r=rng(42);for(i=0;i<14;i++)hubs.push(pts[(r()*N)|0]);
  for(i=0;i<16;i++){var a=hubs[(r()*hubs.length)|0],b=hubs[(r()*hubs.length)|0];if(a!==b)arcs.push([a,b,r(),.15+r()*.25])}
  function size(){w=c.clientWidth;h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
  size();
  function proj(p,R,cx,cy,ry,rx){var X=p[0]*Math.cos(ry)-p[2]*Math.sin(ry),Z=p[0]*Math.sin(ry)+p[2]*Math.cos(ry),Y=p[1]*Math.cos(rx)-Z*Math.sin(rx);Z=p[1]*Math.sin(rx)+Z*Math.cos(rx);var f=1/(1-Z*.18);return[cx+X*R*f,cy+Y*R*f,Z]}
  function slerp(a,b,t){var d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];d=Math.max(-1,Math.min(1,d));var om=Math.acos(d),so=Math.sin(om)||1e-6,k1=Math.sin((1-t)*om)/so,k2=Math.sin(t*om)/so,l=1+.32*Math.sin(Math.PI*t);return[(a[0]*k1+b[0]*k2)*l,(a[1]*k1+b[1]*k2)*l,(a[2]*k1+b[2]*k2)*l]}
  function frame(now){
    if(!run)return;raf=requestAnimationFrame(frame);
    var t=(now-t0)/1000;mx+=(tmx-mx)*.04;my+=(tmy-my)*.04;rot+=RM?0:.0016;
    var ry=rot+mx*.5,rx=.32+my*.25,R=Math.min(w,h)*.40,cx=w*.52,cy=h*.46;
    x.clearRect(0,0,w,h);
    var hg=x.createRadialGradient(cx,cy,R*.6,cx,cy,R*1.45);hg.addColorStop(0,'rgba(255,95,31,.0)');hg.addColorStop(.45,'rgba(255,95,31,.07)');hg.addColorStop(1,'rgba(255,95,31,0)');x.fillStyle=hg;x.beginPath();x.arc(cx,cy,R*1.45,0,7);x.fill();
    x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=1;x.beginPath();x.ellipse(cx,cy,R*1.28,R*.34,-.25,0,7);x.stroke();
    x.strokeStyle='rgba(138,180,255,.07)';x.beginPath();x.ellipse(cx,cy,R*1.5,R*.52,.4,0,7);x.stroke();
    var oa=t*.4;var ox=cx+Math.cos(oa)*R*1.28*Math.cos(-.25)-Math.sin(oa)*R*.34*Math.sin(-.25),oy=cy+Math.cos(oa)*R*1.28*Math.sin(-.25)+Math.sin(oa)*R*.34*Math.cos(-.25);
    for(var i=0;i<N;i++){var q=proj(pts[i],R,cx,cy,ry,rx);if(q[2]<-.15)continue;var al=.08+(q[2]+.15)*.62;x.fillStyle='rgba(236,234,230,'+al.toFixed(3)+')';var s=q[2]>.5?1.6:1.1;x.fillRect(q[0]-s/2,q[1]-s/2,s,s)}
    arcs.forEach(function(a){var prev=null;x.lineWidth=1;for(var k=0;k<=40;k++){var p=proj(slerp(a[0],a[1],k/40),R,cx,cy,ry,rx);if(prev&&p[2]>-.05&&prev[2]>-.05){x.strokeStyle='rgba(255,95,31,'+(.12+p[2]*.25).toFixed(3)+')';x.beginPath();x.moveTo(prev[0],prev[1]);x.lineTo(p[0],p[1]);x.stroke()}prev=p}
      var tt=(t*a[3]+a[2])%1,pp=proj(slerp(a[0],a[1],tt),R,cx,cy,ry,rx);if(pp[2]>0){x.fillStyle='rgba(255,95,31,.22)';x.beginPath();x.arc(pp[0],pp[1],7,0,7);x.fill();x.fillStyle='#ff8a4c';x.beginPath();x.arc(pp[0],pp[1],2.4,0,7);x.fill()}});
    hubs.forEach(function(hb,i){var q=proj(hb,R,cx,cy,ry,rx);if(q[2]<0)return;var pu=(t*.8+i*.37)%1;x.strokeStyle='rgba(255,95,31,'+((1-pu)*.6*q[2]).toFixed(3)+')';x.beginPath();x.arc(q[0],q[1],3+pu*14,0,7);x.stroke();x.fillStyle='#ff5f1f';x.beginPath();x.arc(q[0],q[1],2.6,0,7);x.fill()});
    x.fillStyle='#8ab4ff';x.beginPath();x.arc(ox,oy,3,0,7);x.fill();
  }
  raf=requestAnimationFrame(frame);
  function mv(e){tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5}
  on(window,'pointermove',mv);on(window,'resize',size);
  var io=new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!run){run=true;raf=requestAnimationFrame(frame)}else if(!v){run=false;cancelAnimationFrame(raf)}});io.observe(c);
  cleanups.push(function(){run=false;cancelAnimationFrame(raf);io.disconnect()});
}

/* ============ pages ============ */
var curKey='home';
var CMD={about:'cat about.txt',skills:'ls -la ~/skills',projects:'ls ~/work',cases:'./case_studies.sh',blog:'ls ~/writing',contact:'mail '+D.handle};
function pageHead(k,dl,ds){var hd=D.head(k,dl,ds),i=0;D.pages.forEach(function(p,j){if(p[0]===k)i=j});var K=k.toUpperCase(),lbl=D.pages[i][1];
  return '<header class="ph man"><div class="man-scan" aria-hidden="true"></div><canvas class="man-art" data-scene="'+k+'" aria-hidden="true"></canvas><div class="wrap"><div class="man-top" data-r><span>'+K+'(1)</span><span>'+D.name+' Manual · '+pad2(i)+' / '+pad2(D.pages.length-1)+'</span><span>'+K+'(1)</span></div>'+
  '<div class="man-g"><h1 class="h-xl">'+lines(hd.lines)+'</h1></div>'+
  '<dl class="man-dl"><div data-r><dt>Name</dt><dd>'+k+' — '+lbl.toLowerCase()+'</dd></div><div data-r><dt>Synopsis</dt><dd class="mono"><b>$</b> '+CMD[k]+'</dd></div><div data-r><dt>Description</dt><dd>'+hd.sub+'</dd></div></dl></div></header>'}
function vizHTML(s,i){
  if(s.viz==='pipeline')return '<div class="viz"><div class="pipe" data-viz="pipeline" data-i="'+i+'"></div></div>';
  if(s.viz==='grid'){var L=s.items.length?s.items:['ok','busy','new'];return '<div class="viz" style="flex-direction:column;gap:14px"><div class="pods" data-viz="grid"></div><div class="legend"><span><b style="background:#5ee3a1"></b>'+(L[0]||'')+'</span><span><b style="background:#ff5f1f"></b>'+(L[1]||'')+'</span><span><b style="background:#8ab4ff"></b>'+(L[2]||'')+'</span></div></div>'}
  if(s.viz==='code')return '<div class="viz"><div class="tf" data-viz="code" data-i="'+i+'"></div></div>';
  return '<div class="viz"><div class="up"><div class="up-top"><b class="lat">42</b><span>'+(s.items[0]||'live sample')+'</span></div><svg data-viz="chart" viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true"></svg></div></div>';
}
var P={};
P.home=function(){
  var feat=D.projects.slice(0,4),srv=D.services,proc=D.process;
  return '<section class="hero"><canvas id="globe" aria-hidden="true"></canvas><div class="wrap">'+
  '<div class="hero-top" data-hi><span class="status"><i></i>'+D.availability+'</span><span class="status mono" id="heroTime">'+D.city+'</span></div>'+
  '<h1 class="h-xl" data-hero>'+lines(D.heroLines)+'</h1>'+
  '<div class="hero-foot"><p class="lede" data-hi>'+D.lede+'</p>'+
  '<div class="hero-cta" data-hi>'+btn('#projects','See the work')+btn('#contact','Get in touch','g')+'</div>'+
  '<div class="scroll-hint" data-hi aria-hidden="true">SCROLL<i></i></div></div></div></section>'+
  '<div class="stats-band"><div class="wrap">'+D.stats.map(function(s){return '<div class="stat" data-r><b><span data-count="'+s[0]+'">0</span><sup>'+s[1]+'</sup></b><span>'+s[2]+'</span></div>'}).join('')+'</div></div>'+
  (D.allItems.length?'<div class="marquee" aria-hidden="true"><div class="mq-track">'+(function(){var s=D.allItems.slice(0,14).map(function(t){return '<span>'+t+'</span>'}).join('');return s+s})()+'</div></div>':'')+
  (D.intro.length?'<section class="sec"><div class="wrap"><span class="eyebrow" data-r>About</span><p class="intro-big" id="introBig" style="margin-top:28px">'+D.intro.map(function(w){return '<span class="w'+(w.s?' s':'')+'">'+w.w+'</span>'}).join(' ')+'</p><p style="margin-top:40px" data-r>'+btn('#about','More about me','g')+'</p></div></section>':'')+
  (srv.length?'<section class="sec" style="padding-top:0"><div class="wrap"><div class="head-row"><div><span class="eyebrow" data-r>What I do</span><h2 class="h-l" style="margin-top:20px">'+lines([['One','Two','Three','Four'][srv.length-1]+' thing'+(srv.length>1?'s':'')+',','done <span class="s">properly</span>.'])+'</h2></div><p class="lede" data-r style="max-width:38ch">Each card below is a small live system. They run while you read.</p></div>'+
  '<div class="bento">'+srv.map(function(s,i){return '<div class="card spot bx b'+(i+1)+'" data-r><span class="idx">'+pad2(i+1)+(s.label?' / '+s.label:'')+'</span><h3>'+s.title+'</h3><p>'+s.text+'</p>'+vizHTML(s,i)+'</div>'}).join('')+'</div></div></section>':'')+
  (feat.length?'<section class="sec" style="padding-top:0"><div class="wrap"><div class="head-row"><div><span class="eyebrow" data-r>Selected work</span><h2 class="h-l" style="margin-top:20px">'+lines(['Recent','<span class="s">work</span>.'])+'</h2></div>'+'<div data-r>'+btn('#projects','All '+D.projects.length+' projects','g')+'</div></div>'+
  '<div class="feat">'+feat.map(function(p,i){return '<a class="fp" href="#project-'+p.slug+'" data-seed="'+p.seed+'" data-cur="View" data-r><span class="idx">'+pad2(i+1)+(p.year?' / '+p.year:'')+'</span><h3>'+p.t+'</h3><div class="tags">'+chips(p.tags.slice(0,3))+'</div><span class="go" aria-hidden="true">'+ARROW+'</span></a>'}).join('')+'</div></div></section>':'')+
  (proc.length?'<section class="flow-sec" id="flowSec"><div class="flow-pin"><div class="wrap"><div class="flow-grid"><div><span class="eyebrow">Process</span><h2 class="h-l" style="margin:20px 0 34px">'+lines(['How I','<span class="s">work</span>.'])+'</h2><div class="flow-steps"><div class="flow-bar"><i id="flowBar"></i></div>'+
  proc.map(function(s,i){return '<div class="fs'+(i?'':' on')+'"><span class="k">'+pad2(i+1)+'</span><div><h4>'+s.title+'</h4><p>'+s.text+'</p></div></div>'}).join('')+
  '</div></div><div class="term-mock" aria-hidden="true"><div class="tm-bar"><i></i><i></i><i></i><span>'+D.handle+'.log</span></div><div class="tm-body" id="flowLog"></div></div></div></div></div></section>':'')+
  '<section class="cta-big"><div class="cta-glow"></div><div class="wrap"><span class="eyebrow" data-r>Next step</span><h2 style="margin-top:26px">'+lines(D.cta.lines)+'</h2><p data-r>'+D.cta.text+'</p><div data-r>'+btn('#contact','Start a conversation')+'</div></div></section>';
};
P.about=function(){
  return pageHead('about',['About','<span class="s">me</span>.'],'Who I am and how I work.')+
  '<section class="sec"><div class="wrap ab-g"><aside class="ab-side"><div class="portrait" data-r><canvas data-art="23" data-mode="0"></canvas><div class="cap"><span>'+D.name+'</span><span>'+D.city+'</span></div></div>'+(D.facts.length?'<div class="card facts" data-r>'+D.facts.map(function(f){return '<div class="fact"><span>'+f[0]+'</span><b>'+f[1]+'</b></div>'}).join('')+'</div>':'')+'</aside>'+
  '<div><div class="bio">'+D.bio.map(function(b){return '<p data-r>'+b+'</p>'}).join('')+'</div>'+
  (D.timeline.length?'<h2 class="h-m" style="margin-top:70px" data-r>Timeline</h2><div class="tline">'+D.timeline.map(function(t){return '<div class="ev" data-r><time>'+t.when+'</time><div><h4>'+t.title+'</h4><p>'+(t.org?'<b style="color:var(--text);font-weight:450">'+t.org+'.</b> ':'')+t.text+'</p></div></div>'}).join('')+'</div>':'')+'</div></div></section>'+
  (D.principles.length?'<section class="sec" style="padding-top:0"><div class="wrap"><div class="head-row"><h2 class="h-l">'+lines([['One','Two','Three'][D.principles.length-1],'<span class="s">principle'+(D.principles.length>1?'s':'')+'</span>.'])+'</h2></div><div class="prin">'+
  D.principles.map(function(p,i){return '<div class="card spot pr" data-r><span class="k">'+['i','ii','iii'][i]+'</span><div><h4>'+p.title+'</h4><p>'+p.text+'</p></div></div>'}).join('')+'</div></div></section>':'');
};
P.skills=function(){
  return pageHead('skills',['The <span class="s">toolkit</span>.'],allSkills.length+' skills, grouped by what they do. Pick a layer to filter.')+
  '<section class="sec"><div class="wrap"><div class="stack" id="stack">'+D.skills.slice().reverse().map(function(g,i){return '<button class="layer" type="button" data-g="'+g.id+'" aria-pressed="false" data-r><div><span class="idx">L'+(D.skills.length-i)+'</span><h3>'+g.full+'</h3></div><div class="ls">'+chips(g.items)+'</div><span class="ct">'+g.items.length+' →</span></button>'}).join('')+'</div>'+
  '<div class="head-row" style="margin:90px 0 0"><h2 class="h-m" id="skTitle">Everything</h2><label class="search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="skQ" type="search" placeholder="Filter skills" aria-label="Filter skills"></label></div>'+
  '<div class="sk-detail" id="skD" role="region" aria-live="polite"></div><div class="sk-g" id="skG"></div></div></section>';
};
P.projects=function(){
  return pageHead('projects',['Selected','<span class="s">work</span>.'],D.projects.length+' projects. Each opens into its own page.')+
  '<section class="sec"><div class="wrap"><div class="pj-bar"><div class="seg" id="pjSeg"></div><label class="search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="pjQ" type="search" placeholder="Search by name or tech" aria-label="Search projects"></label></div><div class="pj-g" id="pjG"></div></div></section>';
};
function pjCard(p,i){return '<a class="card pj tilt spot" href="#project-'+p.slug+'" data-cur="Open"><div class="pj-vis"><canvas data-art="'+p.seed+'"></canvas><span class="cat '+catCls(p.cat)+'">'+p.cat+'</span><span class="num">'+pad2(i+1)+'</span></div><div class="pj-b"><h3>'+p.t+'</h3><p>'+p.d+'</p><div class="pj-tags">'+chips(p.tags.slice(0,4))+(p.tags.length>4?'<span class="chip">+'+(p.tags.length-4)+'</span>':'')+'</div><div class="pj-more"><span>'+p.year+(p.cs?' · case study':'')+'</span><span>Open '+ARROW+'</span></div></div></a>'}
P.project=function(slug){
  var i=-1;D.projects.forEach(function(p,k){if(p.slug===slug)i=k});if(i<0)return null;var p=D.projects[i],prev=D.projects[(i-1+D.projects.length)%D.projects.length],next=D.projects[(i+1)%D.projects.length];
  var links=(p.repo?btn(p.repo,'View code','g',1):'')+(p.live?btn(p.live,'Live site','p',1):'')+(p.cs?btn('#case-'+p.cs,'Read the case study','p'):'');
  return '<header class="ph"><div class="ph-glow"></div><div class="wrap"><div class="ph-top"><a class="back" href="#projects" data-r><span>←</span> All work</a><span class="cat '+catCls(p.cat)+'" data-r>'+p.cat+(p.year?' · '+p.year:'')+'</span></div><h1 class="h-l">'+lines([p.t])+'</h1><div class="dt-hero" data-r><canvas data-art="'+p.seed+'"></canvas></div></div></header>'+
  '<section><div class="wrap dt-g"><aside class="dt-meta" data-r><div><span>Type</span><b>'+p.cat+'</b></div>'+(p.year?'<div><span>Year</span><b>'+p.year+'</b></div>':'')+(p.short?'<div><span>Focus</span><b>'+p.short+'</b></div>':'')+'<div><span>Stack</span><div class="pj-tags" style="margin-top:6px">'+chips(p.tags)+'</div></div></aside>'+
  '<div class="dt-body"><div class="blk"><h2 data-r>Overview</h2><p data-r>'+p.d+'</p></div>'+(p.hl.length?'<div class="blk"><h2 data-r>Highlights</h2><ul class="hl">'+p.hl.map(function(h){return '<li data-r>'+h+'</li>'}).join('')+'</ul></div>':'')+(links?'<div class="hero-cta" data-r>'+links+'</div>':'')+'</div></div></section>'+
  (D.projects.length>1?'<div class="wrap"><nav class="pn" aria-label="More projects"><a href="#project-'+prev.slug+'"><span>← Previous</span><b>'+prev.t+'</b></a><a href="#project-'+next.slug+'"><span>Next →</span><b>'+next.t+'</b></a></nav></div>':'');
};
P.cases=function(){
  return pageHead('cases',['Problems,','<span class="s">solved</span>.'],'Projects told end to end.')+
  '<section class="sec"><div class="wrap cs-l">'+D.cases.map(function(c,i){return '<a class="card spot cs-c" href="#case-'+c.slug+'" data-cur="Read" data-r><div class="l"><div><span class="cat '+catCls(c.cat)+'">'+c.cat+'</span><h3 style="margin-top:20px">'+c.title+'</h3><p class="lede" style="margin-top:14px;font-size:17px">'+c.sub+'</p></div><div class="cs-m">'+(c.dur?'<div><span>Duration</span><b>'+c.dur+'</b></div>':'')+(c.end?'<div><span>Shipped</span><b>'+c.end+'</b></div>':'')+'<div><span>Stack</span><b>'+c.tech.length+' tools</b></div></div></div><div class="r"><canvas data-art="'+(31+i*7)+'" data-mode="'+(i%3)+'"></canvas></div></a>'}).join('')+'</div></section>';
};
P['case']=function(slug){
  var i=-1;D.cases.forEach(function(c,k){if(c.slug===slug)i=k});if(i<0)return null;var c=D.cases[i],nx=D.cases[(i+1)%D.cases.length];
  return '<header class="ph"><div class="ph-glow"></div><div class="wrap"><div class="ph-top"><a class="back" href="#cases" data-r><span>←</span> All case studies</a><span class="cat '+catCls(c.cat)+'" data-r>'+c.cat+'</span></div><h1 class="h-l">'+lines([c.title])+'</h1><div class="ph-sub"><p class="lede" data-r>'+c.sub+'</p><div class="cs-m" data-r>'+(c.start?'<div><span>Started</span><b>'+c.start+'</b></div>':'')+(c.dur?'<div><span>Duration</span><b>'+c.dur+'</b></div>':'')+(c.end?'<div><span>Shipped</span><b>'+c.end+'</b></div>':'')+'</div></div></div></header>'+
  '<section class="sec"><div class="wrap"><div class="tabs" role="tablist" id="csTabs"><span class="ink" id="csInk"></span>'+[['ov','Challenge'],['so','Solution'],['re','Results']].map(function(t,k){return '<button type="button" role="tab" id="tab-'+t[0]+'" aria-selected="'+(!k)+'" aria-controls="pane-'+t[0]+'" tabindex="'+(k?-1:0)+'">'+t[1]+'</button>'}).join('')+'</div>'+
  '<div id="pane-ov" role="tabpanel" aria-labelledby="tab-ov"><p class="intro-big" style="font-size:clamp(26px,3vw,42px);max-width:28ch;margin-bottom:50px">'+c.challenge+'</p>'+(c.nodes.length>1?'<h3 class="h-m" style="font-size:24px;margin-bottom:16px">How it fits together</h3><div class="card arch">'+archSVG(c.nodes)+'</div>':'')+(c.tech.length?'<h3 class="h-m" style="font-size:24px;margin:50px 0 16px">Stack</h3><div class="pj-tags">'+chips(c.tech)+'</div>':'')+'</div>'+
  '<div id="pane-so" role="tabpanel" aria-labelledby="tab-so" hidden><ol class="steps">'+c.steps.map(function(s,k){return '<li><span class="k">'+pad2(k+1)+'</span><div><h4>'+s[0]+'</h4><p>'+s[1]+'</p></div></li>'}).join('')+'</ol></div>'+
  '<div id="pane-re" role="tabpanel" aria-labelledby="tab-re" hidden><div class="res-g">'+c.results.map(function(r){return '<div class="card spot"><span class="k">'+r[0]+'</span><p>'+r[1]+'</p></div>'}).join('')+'</div></div>'+
  '<div class="hero-cta" style="margin-top:70px" data-r>'+btn('#contact','Discuss a similar project')+(D.cases.length>1?btn('#case-'+nx.slug,'Next: '+nx.title,'g'):'')+'</div></div></section>';
};
function archSVG(n){
  var W=Math.max(760,n.length*150),H=170,bw=124,gap=(W-40-bw*n.length)/(n.length-1),s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Flow: '+n.join(' to ')+'">';
  for(var i=0;i<n.length-1;i++){var x1=20+i*(bw+gap)+bw,x2=x1+gap;s+='<path class="ed" d="M'+x1+' 85 L'+x2+' 85"/><path class="fl" d="M'+x1+' 85 L'+x2+' 85" style="animation-delay:'+(i*.15)+'s"/>'}
  n.forEach(function(t,i){var x=20+i*(bw+gap);s+='<g class="nd'+(i===n.length-1?' hot':'')+'"><rect x="'+x+'" y="60" width="'+bw+'" height="50" rx="12"/><text x="'+(x+bw/2)+'" y="90" text-anchor="middle">'+t+'</text></g><text x="'+(x+bw/2)+'" y="140" text-anchor="middle" fill="#727682" style="font:400 11px Geist Mono,monospace">'+pad2(i+1)+'</text>'});
  return s+'</svg>';
}
P.blog=function(){
  return pageHead('blog',['Notes &amp;','<span class="s">writing</span>.'],'Write-ups on things I’ve built and learned.')+
  '<section class="sec"><div class="wrap cs-l">'+D.posts.map(function(p,i){return '<a class="card spot post-c" href="#post-'+p.slug+'" data-cur="Read" data-r><div class="vis"><canvas data-art="'+(41+i*5)+'" data-mode="2"></canvas></div><div class="b"><div class="pj-tags">'+(i?'':'<span class="chip" style="color:var(--acc);border-color:rgba(255,95,31,.4)">Latest</span>')+(p.level?'<span class="chip">'+p.level+'</span>':'')+'</div><h3>'+p.t+'</h3><p>'+p.d+'</p><div class="pj-tags">'+chips(p.tags.map(function(t){return '#'+t}))+'</div><div class="post-meta"><span>'+p.date+'</span>'+(p.read?'<span>'+p.read+' read</span>':'')+'</div></div></a>'}).join('')+'</div></section>';
};
P.post=function(slug){
  var p=D.posts.filter(function(x){return x.slug===slug})[0];if(!p)return null;
  return '<header class="ph"><div class="wrap"><div class="ph-top"><a class="back" href="#blog" data-r><span>←</span> All writing</a><span class="mono" style="font-size:12px;color:var(--faint)" data-r>'+p.date+(p.read?' · '+p.read:'')+'</span></div><h1 class="h-l" style="max-width:16ch">'+lines([p.t])+'</h1></div></header>'+
  '<article class="wrap"><div class="article"><p data-r>'+p.d+'</p>'+p.sections.map(function(s,i){return (s.h?'<h2 data-r>'+(i+1)+'. '+s.h+'</h2>':'')+(s.p?'<p data-r>'+s.p+'</p>':'')+(s.code?'<pre data-r>'+s.code+'</pre>':'')}).join('')+
  '<div class="hero-cta" style="margin-top:50px" data-r>'+btn('#blog','More writing','g')+btn('#contact','Get in touch')+'</div></div></article>';
};
P.contact=function(){
  var L=D.links[0];
  return pageHead('contact',['Say <span class="s">hello</span>.'],'Tell me a little about what you’re working on and I’ll reply soon.')+
  '<section class="sec"><div class="wrap ct-g"><form class="form" id="cf" novalidate data-r>'+
  '<div class="topics" role="group" aria-label="What is this about">'+D.topics.map(function(t,i){return '<button type="button" aria-pressed="'+(!i)+'">'+t+'</button>'}).join('')+'</div>'+
  '<div class="fl"><input id="cN" placeholder=" " autocomplete="name"><label for="cN">Your name</label><span class="er" id="eN"></span></div>'+
  '<div class="fl"><input id="cE" type="email" placeholder=" " autocomplete="email"><label for="cE">Email address</label><span class="er" id="eE"></span></div>'+
  '<div class="fl"><input id="cC" placeholder=" " autocomplete="organization"><label for="cC">Company (optional)</label></div>'+
  '<div class="fl"><textarea id="cM" placeholder=" "></textarea><label for="cM">What are you working on?</label><span class="er" id="eM"></span></div>'+
  '<div class="f-act"><button class="btn btn-p mag" type="submit"><span class="t"><span>Prepare message</span><span>Prepare message</span></span><span class="ar" aria-hidden="true">'+ARROW+'</span></button><span class="mono" style="font-size:12px;color:var(--faint)">Opens in your email app. Nothing is sent from this page.</span></div>'+
  '<div class="f-res" id="cR" role="status"></div></form>'+
  '<div class="ct-info">'+(D.email?'<div class="card ci spot" data-r><div><span>Email</span><b>'+D.email+'</b></div><button class="mini" type="button" data-copy>Copy</button></div>':'')+
  D.links.map(function(l){return '<div class="card ci spot" data-r><div><span>'+l.label+'</span><b>'+l.url.replace(/^https:\/\/(www\.)?/,'').replace(/\/$/,'')+'</b></div><a class="mini" href="'+l.url+'" target="_blank" rel="noopener">Open '+ARROW+'</a></div>'}).join('')+
  '<div class="card ci" data-r style="flex-direction:column;align-items:flex-start"><span>Local time'+(D.city?' in '+D.city:'')+'</span><div class="clock" id="clock">--:--</div><span class="mono" style="color:var(--dim);text-transform:none;letter-spacing:0" id="clockNote">'+D.tzLabel+'</span></div>'+
  '<div class="card ci" data-r><div><span>Status</span><b style="display:flex;align-items:center;gap:10px"><i style="width:9px;height:9px;border-radius:50%;background:var(--ok);display:inline-block"></i>'+D.availability+'</b></div></div></div></div></section>'+
  (D.faq.length?'<section class="sec" style="padding-top:0"><div class="wrap ab-g"><h2 class="h-l">'+lines(['Good to','<span class="s">know</span>.'])+'</h2><div class="faq">'+
  D.faq.map(function(q,i){return '<details'+(i?'':' open')+' data-r><summary>'+q[0]+'<i aria-hidden="true"></i></summary><p class="a">'+q[1]+'</p></details>'}).join('')+'</div></div></section>':'');
};
P.nf=function(){return '<section class="hero" style="min-height:90svh;justify-content:center"><div class="wrap"><span class="eyebrow">Error 404</span><h1 class="h-xl" style="margin:24px 0">'+lines(['Page not','<span class="s">found</span>.'])+'</h1><p class="lede" style="margin-bottom:34px">That page doesn’t exist.</p>'+btn('#home','Back to home')+'</div></section>'};

/* ============ page behaviour ============ */
var INIT={};
INIT.home=function(){
  var g=$('#globe');if(g)globe(g);
  $$('[data-viz="pipeline"]',view).forEach(function(pipe){var st=D.services[+pipe.dataset.i].items.slice(0,6);if(!st.length)st=['plan','build','test','ship'];pipe.innerHTML=st.map(function(s,i){return (i?'<div class="conn"><i></i></div>':'')+'<div class="stg"><div class="n">'+pad2(i+1)+'</div><small>'+s+'</small></div>'}).join('');
    var sg=$$('.stg',pipe),cn=$$('.conn',pipe),k=0;function stepP(){if(k>st.length){k=0;sg.forEach(function(s){s.className='stg'});cn.forEach(function(c){c.className='conn'});return}sg.forEach(function(s,i){s.className='stg'+(i<k?' done':i===k?' run':'')});cn.forEach(function(c,i){c.className='conn'+(i<k?' done':'')});k++}stepP();every(stepP,850)});
  $$('[data-viz="grid"]',view).forEach(function(pods){pods.innerHTML=new Array(48).join('<i></i>')+'<i></i>';var pe=$$('i',pods);every(function(){pe.forEach(function(p){if(p.className&&Math.random()<.5)p.className=''});var a=pe[(Math.random()*48)|0];a.className=Math.random()<.5?'p':'n'},700)});
  $$('[data-viz="code"]',view).forEach(function(tf){var L=D.services[+tf.dataset.i].items.map(function(l){return l.replace(/^\+ ?/,'<span class="a">+</span> ').replace(/^~ ?/,'<span class="y">~</span> ').replace(/^\$ ?/,'<span class="c">$</span> ')});if(!L.length)return;var ti=0;function stepT(){if(ti>=L.length){ti=0;tf.innerHTML=''}tf.innerHTML+=L[ti]+'<br>';ti++}stepT();every(stepT,650)});
  $$('[data-viz="chart"]',view).forEach(function(sp){var lat=sp.parentElement.querySelector('.lat'),data=[];for(var i=0;i<40;i++)data.push(38+Math.random()*14);
    function drawS(){data.shift();var l=data[data.length-1]+(Math.random()-.5)*10;l=Math.max(28,Math.min(70,l));data.push(l);var pts=data.map(function(v,i){return[(i/(data.length-1))*400,110-((v-20)/60)*100]});var d='M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' L');var last=pts[pts.length-1];
    sp.innerHTML='<defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff5f1f" stop-opacity=".35"/><stop offset="1" stop-color="#ff5f1f" stop-opacity="0"/></linearGradient></defs>'+[25,55,85].map(function(y){return '<line x1="0" x2="400" y1="'+y+'" y2="'+y+'" stroke="rgba(255,255,255,.06)"/>'}).join('')+'<path d="'+d+' L400 110 L0 110Z" fill="url(#sg)"/><path d="'+d+'" fill="none" stroke="#ff5f1f" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="4" fill="#ff5f1f"/>';lat.textContent=Math.round(l)}
    drawS();every(drawS,900)});
  /* featured hover preview */
  if(FINE){var pv=document.createElement('div');pv.className='fp-prev';pv.innerHTML='<canvas></canvas>';document.body.appendChild(pv);cleanups.push(function(){pv.remove()});var pc=pv.querySelector('canvas'),px=0,py=0,tx=0,ty=0,live=true;
    (function loop(){if(!live)return;px+=(tx-px)*.15;py+=(ty-py)*.15;pv.style.left=px+'px';pv.style.top=py+'px';requestAnimationFrame(loop)})();cleanups.push(function(){live=false});
    $$('.fp').forEach(function(a){on(a,'mouseenter',function(e){tx=px=e.clientX;ty=py=e.clientY;pv.classList.add('on');art(pc,+a.dataset.seed)});on(a,'mouseleave',function(){pv.classList.remove('on')});on(a,'mousemove',function(e){tx=e.clientX;ty=e.clientY})})}
  /* word scrub */
  var words=$$('#introBig .w');
  if(G&&ST&&!RM){G.to(words,{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'#introBig',start:'top 80%',end:'bottom 45%',scrub:.6}})}else words.forEach(function(w){w.style.opacity=1});
  /* pinned flow */
  var logs=D.process.map(function(p){var l=p.log.length?p.log:['→ '+p.title,'✓ done'];return l.map(function(x){return x.replace(/^→/,'<span class="b">→</span>').replace(/^✓/,'<span class="g">✓</span>')})});if(!logs.length)return;var NS=logs.length;
  var fl=$('#flowLog'),fs=$$('.fs'),bar=$('#flowBar'),lastS=-1;
  function setStep(n){if(n===lastS)return;lastS=n;fs.forEach(function(f,i){f.classList.toggle('on',i<=n)});var h='';for(var i=0;i<=n;i++)h+=logs[i].join('<br>')+'<br><br>';fl.innerHTML=h+'<span class="o">█</span>'}
  setStep(0);
  if(G&&ST&&innerWidth>900&&!RM){ST.create({trigger:'#flowSec .flow-pin',start:'top top',end:'+=220%',pin:true,scrub:true,onUpdate:function(s){bar.style.transform='scaleY('+s.progress+')';setStep(Math.min(NS-1,Math.floor(s.progress*NS*1.0001)))}})}
  else{setStep(NS-1);bar.style.transform='scaleY(1)'}
};
INIT.skills=function(){
  var cur=null,q='';
  function card(s){var u=usage(s.n);return '<button type="button" class="card spot sk'+(u.length?' lnk':'')+'" data-n="'+s.n+'"><div class="sk-top"><span class="sk-ic">'+s.n.replace(/^AWS /,'').slice(0,2).toUpperCase()+'</span><small>'+s.g.name+'</small></div><div><h4>'+s.n+'</h4><span class="use">'+(u.length?'In '+u.length+' project'+(u.length>1?'s':'')+' →':'In my toolkit')+'</span></div></button>'}
  function render(){var list=allSkills.filter(function(s){return(!cur||s.g.id===cur)&&s.n.toLowerCase().indexOf(q)>-1});$('#skG').innerHTML=list.length?list.map(card).join(''):'<p class="empty">Nothing matches “'+q+'”.</p>';$('#skTitle').textContent=cur?D.skills.filter(function(g){return g.id===cur})[0].full:'Every tool';$('#skD').classList.remove('on');
    if(G&&!RM)G.from('#skG .sk',{y:24,opacity:0,duration:.6,stagger:.03,ease:'expo.out'})}
  window.__skHot=-1;$$('.layer').forEach(function(l){var ix=D.skills.map(function(g){return g.id}).indexOf(l.dataset.g);on(l,'mouseenter',function(){window.__skHot=ix});on(l,'mouseleave',function(){window.__skHot=cur?D.skills.map(function(g){return g.id}).indexOf(cur):-1});on(l,'click',function(){cur=cur===l.dataset.g?null:l.dataset.g;$$('.layer').forEach(function(x){var a=x.dataset.g===cur;x.classList.toggle('on',a);x.setAttribute('aria-pressed',String(a))});render();$('#skTitle').scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})})});
  on($('#skQ'),'input',function(e){q=e.target.value.trim().toLowerCase();render()});
  on($('#skG'),'click',function(e){var b=e.target.closest('.sk');if(!b)return;var u=usage(b.dataset.n),d=$('#skD');d.innerHTML='<h4>'+b.dataset.n+'</h4>'+(u.length?'<p style="color:var(--dim)">Used in:</p><ul>'+u.map(function(p){return '<li><a href="#project-'+p.slug+'">'+p.t+'</a></li>'}).join('')+'</ul>':'<p style="color:var(--dim)">Part of my day-to-day toolkit; not tied to a project listed here yet.</p>');d.classList.add('on')});
  render();
};
INIT.projects=function(){
  var cat='All',q='';
  function seg(){$('#pjSeg').innerHTML=[['All',D.projects.length]].concat(D.cats.map(function(c){return[c,D.projects.filter(function(p){return p.cat===c}).length]})).map(function(c){return '<button type="button" aria-pressed="'+(cat===c[0])+'" data-c="'+c[0]+'">'+c[0]+'<sup>'+c[1]+'</sup></button>'}).join('')}
  function render(){var list=[];D.projects.forEach(function(p,i){if((cat==='All'||p.cat===cat)&&(p.t+' '+p.d+' '+p.tags.join(' ')).toLowerCase().indexOf(q)>-1)list.push(pjCard(p,i))});$('#pjG').innerHTML=list.length?list.join(''):'<p class="empty" style="grid-column:1/-1">No projects match. Clear the search to see them all.</p>';paintArt();bindTilt();if(G&&!RM)G.from('#pjG .pj',{y:40,opacity:0,duration:.8,stagger:.06,ease:'expo.out'})}
  seg();on($('#pjSeg'),'click',function(e){var b=e.target.closest('button');if(!b)return;cat=b.dataset.c;seg();render()});
  on($('#pjQ'),'input',function(e){q=e.target.value.trim().toLowerCase();render()});
  var pre=ss.get('pjq');if(pre){ss.set('pjq','');$('#pjQ').value=pre;q=pre.toLowerCase()}
  render();
};
INIT['case']=function(){
  var tabs=$$('#csTabs button'),ink=$('#csInk');
  function sel(t,focus){tabs.forEach(function(b){var a=b===t;b.setAttribute('aria-selected',String(a));b.tabIndex=a?0:-1;$('#'+b.getAttribute('aria-controls')).hidden=!a});ink.style.width=t.offsetWidth+'px';ink.style.transform='translateX('+t.offsetLeft+'px)';if(focus)t.focus();var p=$('#'+t.getAttribute('aria-controls'));if(G&&!RM)G.from(p.children,{y:20,opacity:0,duration:.6,stagger:.06,ease:'expo.out'});if(ST)ST.refresh()}
  tabs.forEach(function(b,i){on(b,'click',function(){sel(b)});on(b,'keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();sel(tabs[(i+d+tabs.length)%tabs.length],true)}})});
  requestAnimationFrame(function(){ink.style.width=tabs[0].offsetWidth+'px'});on(window,'resize',function(){var a=tabs.filter(function(b){return b.getAttribute('aria-selected')==='true'})[0];ink.style.width=a.offsetWidth+'px';ink.style.transform='translateX('+a.offsetLeft+'px)'});
};
INIT.post=function(){var pr=$('#progress');function u(){var h=document.documentElement.scrollHeight-innerHeight;pr.style.transform='scaleX('+(h>0?scrollY/h:0)+')'}on(window,'scroll',u,{passive:true});u();cleanups.push(function(){pr.style.transform='scaleX(0)'})};
INIT.contact=function(){
  var topic=dec(D.topics[0]||'Hello');
  $$('.topics button').forEach(function(b){on(b,'click',function(){topic=b.textContent;$$('.topics button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});
  var F=[['cN','eN','Required',function(v){return!!v}],['cE','eE','Enter a valid email',function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)}],['cM','eM','Tell me a little',function(v){return v.length>4}]];
  function check(){var first=null;F.forEach(function(f){var i=$('#'+f[0]),ok=f[3](i.value.trim());i.parentElement.classList.toggle('bad',!ok);i.setAttribute('aria-invalid',String(!ok));$('#'+f[1]).textContent=ok?'':f[2];if(!ok&&!first)first=i});return first}
  F.forEach(function(f){on($('#'+f[0]),'input',function(){if($('#'+f[0]).getAttribute('aria-invalid')==='true')check()})});
  on($('#cf'),'submit',function(e){e.preventDefault();var bad=check();if(bad){bad.focus();if(G&&!RM)G.fromTo(bad.parentElement,{x:-8},{x:0,duration:.5,ease:'elastic.out(1,.3)'});return}
    var n=$('#cN').value.trim(),em=$('#cE').value.trim(),co=$('#cC').value.trim(),m=$('#cM').value.trim(),sub=topic+' — '+n+(co?' ('+co+')':''),body=m+'\n\n'+n+(co?', '+co:'')+'\n'+em;
    var r=$('#cR');r.innerHTML='<h4>Your message is ready.</h4><p>Nothing has been sent yet. Open it in your email app, or copy it and send it to '+D.email+'.</p><div class="hero-cta"><a class="mini" id="mOpen">Open in email app '+ARROW+'</a><button class="mini" type="button" id="mCopy">Copy message</button></div>';
    $('#mOpen').href='mailto:'+D.emailRaw+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body);
    $('#mCopy').onclick=function(){copy('To: '+D.emailRaw+'\nSubject: '+sub+'\n\n'+body,'Message copied')};r.classList.add('on');if(G&&!RM)G.from(r,{y:20,opacity:0,duration:.6,ease:'expo.out'})});
};

/* ============ shared motion ============ */
function bindTilt(){if(!FINE||RM)return;$$('.tilt',view).forEach(function(c){if(c._t)return;c._t=1;c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(1000px) rotateX('+(-y*5)+'deg) rotateY('+(x*6)+'deg) translateY(-4px)'});c.addEventListener('pointerleave',function(){c.style.transform=''})})}
function bindMag(root){if(!FINE||RM)return;$$('.mag',root).forEach(function(b){if(b._m)return;b._m=1;b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;if(G)G.to(b,{x:x*.25,y:y*.35,duration:.6,ease:'power3.out'})});b.addEventListener('pointerleave',function(){if(G)G.to(b,{x:0,y:0,scale:1,duration:.9,ease:'elastic.out(1,.35)'})});b.addEventListener('pointerdown',function(){if(G)G.to(b,{scale:.95,duration:.15})});b.addEventListener('pointerup',function(){if(G)G.to(b,{scale:1,duration:.6,ease:'elastic.out(1,.4)'})})})}
function counters(){$$('[data-count]',view).forEach(function(el){var n=+el.dataset.count;if(!G||RM){el.textContent=n;return}var o={v:0};G.to(o,{v:n,duration:1.8,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 92%',once:true},onUpdate:function(){el.textContent=Math.round(o.v)}})})}
function reveals(isHome){
  if(!G||RM)return;
  var heads=$$('h1 .line>span, h2 .line>span',view).filter(function(s){return !s.closest('[data-hero]')&&!s.closest('.ph h1')});
  heads.forEach(function(s){G.from(s,{yPercent:115,rotate:3,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:s.parentElement,start:'top 92%',once:true}})});
  $$('[data-r]',view).forEach(function(el){G.from(el,{y:46,opacity:0,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 92%',once:true}})});
}
function heroIntro(){
  if(!G||RM)return;var tl=G.timeline({delay:.05});
  tl.from('[data-hero] .line>span',{yPercent:120,rotate:4,duration:1.4,stagger:.1,ease:'expo.out'})
    .from('[data-hi]',{y:30,opacity:0,duration:1,stagger:.08,ease:'expo.out'},'-=1.0')
    .from('#globe',{opacity:0,scale:.9,duration:2,ease:'expo.out'},0);
}

/* ============ router ============ */
function parse(){var h=(location.hash||'#home').slice(1);if(!h)h='home';var m=h.match(/^(project|case|post)-(.+)$/);if(m)return{p:m[1],arg:m[2],key:h};if(h==='work')h='projects';if(h==='writing')h='blog';return{p:P[h]&&['project','case','post','nf'].indexOf(h)<0?h:'nf',key:h}}
function navKey(r){return r.p==='project'?'projects':r.p==='case'?'cases':r.p==='post'?'blog':r.p}
function teardown(){cleanups.forEach(function(f){try{f()}catch(e){}});cleanups=[];if(ST)ST.getAll().forEach(function(t){t.kill()});if(G)G.killTweensOf($$('#view *'))}
function render(r){
  teardown();curKey=navKey(r);var html=P[r.p](r.arg);if(html==null){r={p:'nf',key:r.key};html=P.nf()}
  view.innerHTML='<div class="page page-'+r.p+'">'+html+'</div>';
  if(r.p==='home')view.firstChild.classList.remove('page');
  current=r;var label=(D.pages.filter(function(p){return p[0]===navKey(r)})[0]||[0,'Not found'])[1];
  var h1=$('h1',view);document.title=(r.p==='home'?dec(D.name)+' — '+dec(D.role):(h1?h1.textContent:label)+' · '+dec(D.name));
  setNav(navKey(r));
  if(lenis)lenis.scrollTo(0,{immediate:true,force:true});else scrollTo(0,0);
  paintArt();bindTilt();bindMag(view);
  if(INIT[r.p])INIT[r.p](r.arg);$$('canvas[data-scene]',view).forEach(function(c){if(SC[c.dataset.scene])makeScene(c,SC[c.dataset.scene]())});if(r.p==='home'){heroWeight();marquee()}cardReveal();
  counters();reveals();if(r.p==='home'||r.p==='nf')heroIntro();else if(G&&!RM)G.from('.ph h1 .line>span',{yPercent:120,rotate:3,duration:1.3,stagger:.08,ease:'expo.out',delay:.05});
  if(ST)requestAnimationFrame(function(){ST.refresh()});
  view.focus({preventScroll:true});tick();
}
function go(){
  var r=parse();if(current&&r.key===current.key){if(lenis)lenis.scrollTo(0,{duration:1.2});else scrollTo({top:0,behavior:RM?'auto':'smooth'});return}
  if(!current||!G||RM){render(r);return}
  if(busy){render(r);return}busy=true;
  var lbl=(D.pages.filter(function(p){return p[0]===navKey(r)})[0]||[0,'404'])[1],w=$('#wipe');
  $('#wipeT').innerHTML=lbl.split(' ')[0]+(r.arg?'<i>.</i>':'<i>.</i>');
  var cols=$$('#wipe > i'),lb=$('#wipeT');
  G.timeline({onComplete:function(){busy=false}})
   .set(cols,{transformOrigin:'50% 100%',scaleY:0})
   .to(cols,{scaleY:1,duration:.55,stagger:{each:.045,from:'start'},ease:'expo.inOut'})
   .fromTo(lb,{opacity:0,yPercent:50},{opacity:1,yPercent:0,duration:.45,ease:'expo.out'},'-=.3')
   .add(function(){render(r)})
   .to(lb,{opacity:0,yPercent:-50,duration:.3,ease:'expo.in'},'+=.08')
   .set(cols,{transformOrigin:'50% 0%'})
   .to(cols,{scaleY:0,duration:.6,stagger:{each:.045,from:'start'},ease:'expo.inOut'},'-=.12');
}

/* ============ nav ============ */
var links=$('#links');
D.pages.forEach(function(p){var a=document.createElement('a');a.href='#'+p[0];a.textContent=p[1];a.dataset.k=p[0];links.appendChild(a)});
$('#mlinks').innerHTML=D.pages.map(function(p,i){return '<a href="#'+p[0]+'" data-k="'+p[0]+'"><small>'+pad2(i+1)+'</small>'+p[1]+'</a>'}).join('');
$('#fpages').innerHTML=D.pages.map(function(p,i){return '<li><a href="#'+p[0]+'"><small>'+pad2(i)+'</small>'+p[1]+'</a></li>'}).join('');
function movePill(a){var pill=$('#pill');if(!a){pill.style.width='0';return}pill.style.width=a.offsetWidth+'px';pill.style.transform='translateX('+(a.offsetLeft)+'px)'}
function setNav(k){var cr=$('#crumb');if(cr&&current){var t=current.p==='project'?'work/'+current.arg:current.p==='case'?'cases/'+current.arg:current.p==='post'?'blog/'+current.arg:k;if(cr.textContent!==t){cr.textContent=t;cr.parentElement.classList.remove('typing');void cr.offsetWidth;cr.parentElement.classList.add('typing')}}$$('#links a,#mlinks a').forEach(function(a){var on=a.dataset.k===k;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});movePill($('#links a.on'))}
addEventListener('resize',function(){movePill($('#links a.on'))});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){movePill($('#links a.on'))});
var burger=$('#burger'),mnav=$('#mnav');
function menu(o){mnav.classList.toggle('open',o);burger.setAttribute('aria-expanded',String(o));document.body.style.overflow=o?'hidden':'';if(lenis)o?lenis.stop():lenis.start();if(o&&G&&!RM)G.from('#mlinks a',{yPercent:100,opacity:0,duration:.8,stagger:.05,ease:'expo.out',delay:.15})}
burger.addEventListener('click',function(){menu(!mnav.classList.contains('open'))});
$('#mlinks').addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
var lastY=0,nav=$('#nav');
addEventListener('scroll',function(){var y=scrollY;nav.classList.toggle('solid',y>30);nav.classList.toggle('hide',y>lastY&&y>400&&!mnav.classList.contains('open'));lastY=y},{passive:true});

/* ============ cursor + spotlight ============ */
if(FINE&&!RM){document.body.classList.add('has-cur');var cd=$('.cur'),cr=$('.cur-ring'),mx=-100,my=-100,rx=-100,ry=-100;
  addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;cd.style.transform='translate('+mx+'px,'+my+'px) translate(-50%,-50%)'},{passive:true});
  (function loop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;cr.style.transform='translate('+rx+'px,'+ry+'px) translate(-50%,-50%)';requestAnimationFrame(loop)})();
  document.addEventListener('mouseover',function(e){var t=e.target.closest('[data-cur],a,button,input,textarea,summary,label');cr.classList.remove('hov','lbl');cr.textContent='';if(!t)return;if(t.dataset.cur){cr.classList.add('lbl');cr.textContent=t.dataset.cur}else cr.classList.add('hov')});
  document.addEventListener('mouseleave',function(){cr.style.opacity=0;cd.style.opacity=0});document.addEventListener('mouseenter',function(){cr.style.opacity=1;cd.style.opacity=1});
}
document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.spot');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
document.addEventListener('click',function(e){var c=e.target.closest('[data-copy]');if(c){copy(D.emailRaw,'Email copied');return}var o=e.target.closest('[data-open]');if(o)o.dataset.open==='pal'?openPal():openTerm()});
var fmt;try{fmt=new Intl.DateTimeFormat('en-GB',{timeZone:D.tz,hour:'2-digit',minute:'2-digit',hour12:false})}catch(e){}
function tick(){var t=fmt?fmt.format(new Date()):'--:--';var ht=$('#heroTime');if(ht&&fmt){var hh=+t.slice(0,2);ht.innerHTML=(hh<5?'Late night':hh<12?'Good morning':hh<17?'Good afternoon':'Good evening')+(D.city?' from '+D.city:'')+' · <time>'+t+'</time>'}$('#fclock').textContent=t;var c=$('#clock');if(c){c.textContent=t;var h=+t.slice(0,2),n=$('#clockNote');if(n)n.textContent=(D.tzLabel?dec(D.tzLabel)+' · ':'')+(h>=9&&h<21?'probably at the desk':'probably offline, replies soon')}}
tick();setInterval(tick,10000);$('#yr').textContent=new Date().getFullYear();
var resizeT;addEventListener('resize',function(){clearTimeout(resizeT);resizeT=setTimeout(function(){paintArt()},200)});

/* ============ overlays: palette + terminal ============ */
var palOv=$('#palOv'),palIn=$('#palIn'),palList=$('#palList'),pSel=0,pItems=[],lastFocus=null;
function cmds(){var a=[];D.pages.forEach(function(p){a.push({g:'Pages',t:p[1],k:'#'+p[0],f:function(){location.hash=p[0]}})});
  D.projects.forEach(function(p){a.push({g:'Projects',t:p.t,k:p.cat,f:function(){location.hash='project-'+p.slug}})});
  D.cases.forEach(function(c){a.push({g:'Case studies',t:c.title,k:c.dur,f:function(){location.hash='case-'+c.slug}})});
  a.push({g:'Actions',t:'Copy email address',k:D.email,f:function(){copy(D.emailRaw,'Email copied')}});a.push({g:'Actions',t:'Open terminal',k:'`',f:openTerm});a.push({g:'Actions',t:'Open GitHub',k:'external',f:function(){window.open(D.github,'_blank','noopener')}});return a}
function palRender(){var q=palIn.value.trim().toLowerCase();pItems=cmds().filter(function(c){return !q||(c.t+' '+c.k+' '+c.g).toLowerCase().indexOf(q)>-1});if(pSel>=pItems.length)pSel=Math.max(0,pItems.length-1);var h='',g='';pItems.forEach(function(c,i){if(c.g!==g){g=c.g;h+='<li class="g" role="presentation">'+g+'</li>'}h+='<li class="it" role="option" id="po'+i+'" data-i="'+i+'" aria-selected="'+(i===pSel)+'"><span>'+c.t+'</span><small>'+c.k+'</small></li>'});palList.innerHTML=h||'<li class="g">No results for “'+q+'”</li>';palIn.setAttribute('aria-activedescendant',pItems.length?'po'+pSel:'');var s=$('#po'+pSel);if(s)s.scrollIntoView({block:'nearest'})}
function openPal(){closeTerm(true);lastFocus=document.activeElement;palOv.classList.add('open');palIn.value='';pSel=0;palRender();palIn.focus()}
function closePal(keep){if(!palOv.classList.contains('open'))return;palOv.classList.remove('open');if(lenis)lenis.start();if(!keep&&lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
palIn.addEventListener('input',function(){pSel=0;palRender()});
palIn.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();pSel=Math.min(pSel+1,pItems.length-1);palRender()}else if(e.key==='ArrowUp'){e.preventDefault();pSel=Math.max(pSel-1,0);palRender()}else if(e.key==='Enter'){e.preventDefault();var c=pItems[pSel];if(c){closePal(true);setTimeout(c.f,40)}}});
palList.addEventListener('click',function(e){var li=e.target.closest('.it');if(!li)return;var c=pItems[+li.dataset.i];closePal(true);setTimeout(c.f,40)});
palList.addEventListener('mousemove',function(e){var li=e.target.closest('.it');if(li&&+li.dataset.i!==pSel){pSel=+li.dataset.i;$$('.it',palList).forEach(function(x){x.setAttribute('aria-selected',String(+x.dataset.i===pSel))})}});
palOv.addEventListener('mousedown',function(e){if(e.target===palOv)closePal()});
$('#palBtn').addEventListener('click',openPal);

var termOv=$('#termOv'),tOut=$('#tOut'),tIn=$('#tIn'),hist=[],hi=0,booted=false;
function L(html,c){var d=document.createElement('div');d.className='l '+(c||'');d.innerHTML=html;tOut.appendChild(d);tOut.scrollTop=tOut.scrollHeight}
function pd(s,n){s=String(s);while(s.length<n)s+=' ';return s}
var T={
 help:function(){L('Commands','o');[['whoami','who I am'],['ls','list pages'],['cd <page>','go to a page'],['projects','list projects'],['open <n>','open project n'],['skills [layer]','cloud | containers | iac | cicd | obs | dev'],['contact','reach me'],['neofetch','system info'],['clear','clear screen'],['exit','close terminal']].forEach(function(r){L('  <span class="o">'+pd(r[0],16)+'</span><span class="d">'+r[1]+'</span>')});L('Tab completes · ↑↓ history','d')},
 whoami:function(){L(D.name,'g');L(D.role+(D.location?' · '+D.location:''));L(D.allItems.slice(0,6).join(' · '),'d')},
 ls:function(){L(D.pages.map(function(p){return '<button type="button" data-cd="'+p[0]+'">'+p[0]+'/</button>'}).join('   '))},
 cd:function(a){var t=(a[0]||'home').replace(/\/$/,'').toLowerCase();if(t==='~'||t==='..')t='home';if(t==='work')t='projects';if(t==='writing')t='blog';if(!D.pages.some(function(p){return p[0]===t})){L('cd: no such page: '+t,'r');return}L('→ /'+t,'g');closeTerm();location.hash=t},
 projects:function(){D.projects.forEach(function(p,i){L('<span class="o">'+pd(i+1,3)+'</span><button type="button" data-run="open '+(i+1)+'">'+p.t+'</button> <span class="d">'+p.cat+'</span>')})},
 open:function(a){var p=D.projects[(+a[0]||0)-1];if(!p){L('usage: open 1-'+D.projects.length,'r');return}L('→ '+p.t,'g');closeTerm();location.hash='project-'+p.slug},
 skills:function(a){var g=a[0]?D.skills.filter(function(x){return x.id===a[0]}):D.skills;if(!g.length){L('unknown layer. try: '+D.skills.map(function(x){return x.id}).join(' '),'r');return}g.forEach(function(x){L('<span class="o">'+pd(x.id,12)+'</span>'+x.items.join(', '))})},
 contact:function(){if(D.email)L('email   '+D.email);D.links.forEach(function(l){L(pd(dec(l.label).toLowerCase(),8)+l.url)});L('<button type="button" data-run="copy">copy email</button>')},
 copy:function(){copy(D.emailRaw,'Email copied');L('copied','g')},
 neofetch:function(){var art=['   ▄▄▄▄▄▄▄  ','  █ ▄▄▄▄ █  ','  █ █▀▀█ █  ','  █ ▀▀▀▀ █  ','   ▀▀▀▀▀▀▀  '],info=[['user',D.handle+'@portfolio'],['role',D.role],['location',D.location||'—']].concat(D.skills.slice(0,4).map(function(g){return[dec(g.name).toLowerCase(),g.items.slice(0,3).join(', ')]}),[['projects',String(D.projects.length)]]);info.forEach(function(r,i){L('<span class="o">'+(art[i]||pd('',12))+'</span>  <span class="b">'+pd(r[0],10)+'</span>'+r[1])})},
 sudo:function(a){if(a.join(' ')==='hire-me'){L('[sudo] access granted.','g');closeTerm();location.hash='contact'}else L('visitor is not in the sudoers file. Try: sudo hire-me','r')},
 clear:function(){tOut.innerHTML=''},exit:function(){closeTerm()},date:function(){L(new Date().toString())},echo:function(a){L(a.join(' ').replace(/</g,'&lt;'))}
};
function run(line){line=line.trim();L('<span class="o">~ %</span> '+line.replace(/</g,'&lt;'));if(!line)return;if(hist[hist.length-1]!==line)hist.push(line);hi=hist.length;var p=line.split(/\s+/),c=p[0].toLowerCase();if(T[c])T[c](p.slice(1));else L(c.replace(/</g,'&lt;')+': command not found. Type help.','r')}
function openTerm(){closePal(true);lastFocus=lastFocus||document.activeElement;termOv.classList.add('open');if(!booted){booted=true;L('Last login: '+new Date().toDateString()+' on ttys001','d');L('Welcome. Type <button type="button" data-run="help">help</button>, or try <button type="button" data-run="neofetch">neofetch</button>.')}tIn.focus()}
function closeTerm(keep){if(!termOv.classList.contains('open'))return;termOv.classList.remove('open');if(lenis)lenis.start();if(!keep&&lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});lastFocus=null}
tIn.addEventListener('keydown',function(e){if(e.key==='Enter'){run(tIn.value);tIn.value=''}else if(e.key==='ArrowUp'){e.preventDefault();if(hi>0)tIn.value=hist[--hi]}else if(e.key==='ArrowDown'){e.preventDefault();if(hi<hist.length-1)tIn.value=hist[++hi];else{hi=hist.length;tIn.value=''}}else if(e.key==='Tab'){e.preventDefault();var p=tIn.value.split(' '),pool=p.length>1?(p[0]==='cd'?D.pages.map(function(x){return x[0]}):p[0]==='skills'?D.skills.map(function(x){return x.id}):[]):Object.keys(T),m=pool.filter(function(x){return x.indexOf(p[p.length-1])===0});if(m.length===1){p[p.length-1]=m[0];tIn.value=p.join(' ')+(p.length>1?'':' ')}else if(m.length)L(m.join('  '),'d')}else if(e.key==='l'&&e.ctrlKey){e.preventDefault();tOut.innerHTML=''}});
tOut.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.run)run(b.dataset.run);if(b.dataset.cd)run('cd '+b.dataset.cd);tIn.focus()});
termOv.addEventListener('mousedown',function(e){if(e.target===termOv)closeTerm()});
$('#termBtn').addEventListener('click',openTerm);$('#fab').addEventListener('click',openTerm);
function trap(e,ov){if(e.key!=='Tab'||!ov.classList.contains('open'))return;var f=$$('input,button',ov).filter(function(x){return x.offsetParent});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
document.addEventListener('keydown',function(e){
  var typing=/INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palOv.classList.contains('open')?closePal():openPal();return}
  if(e.key==='Escape'){if(palOv.classList.contains('open'))closePal();else if(termOv.classList.contains('open'))closeTerm();else if(mnav.classList.contains('open'))menu(false);return}
  if(e.key==='`'&&!typing){e.preventDefault();termOv.classList.contains('open')?closeTerm():openTerm();return}
  if(e.key==='/'&&!typing){e.preventDefault();openPal()}
  trap(e,palOv);if(!palOv.classList.contains('open'))trap(e,termOv);
});


/* ============ v3 interactions ============ */
var GL='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&/_';
function scramble(el){if(RM||el._s||el.children.length)return;var orig=el.textContent,n=0;el._s=1;var w=el.style.minWidth;el.style.display=getComputedStyle(el).display==='inline'?'inline-block':'';el.style.minWidth=el.offsetWidth+'px';var id=setInterval(function(){el.textContent=orig.split('').map(function(c,i){if(c===' '||i<n)return c;return GL[(Math.random()*GL.length)|0]}).join('');n+=Math.max(1,orig.length/12);if(n>=orig.length){clearInterval(id);el.textContent=orig;el.style.minWidth=w;el._s=0}},28)}
document.addEventListener('mouseover',function(e){if(!FINE)return;var t=e.target.closest('.links a,.eyebrow,.ph-cmd,.foot li a,.foot li button,.mini,.idx');if(t&&!t.contains(e.relatedTarget))scramble(t)});
function heroWeight(){var h=$('[data-hero]',view);if(!h||!FINE||RM)return;$$('.line>span',h).forEach(function(sp){if(sp.querySelector('.s'))return;var words=sp.textContent.split(' ');sp.innerHTML=words.map(function(w){return '<span class="wd">'+w.split('').map(function(c){return '<span class="ch">'+c+'</span>'}).join('')+'</span>'}).join(' ')});
  var chs=$$('.ch',h),raf=0,px=-1e4,py=-1e4,pos=null;function meas(){pos=chs.map(function(c){var r=c.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2+scrollY]})}on(window,'resize',function(){pos=null});function upd(){raf=0;if(!pos)meas();chs.forEach(function(c,i){var dx=pos[i][0]-px,dy=pos[i][1]-scrollY-py,d=Math.sqrt(dx*dx+dy*dy),k=Math.max(0,1-d/260);c.style.setProperty('--w',Math.round(300+k*400))})}
  on(window,'pointermove',function(e){px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(upd)});on(h,'pointerleave',function(){px=py=-1e4;upd()});upd()}
function marquee(){var t=$('.mq-track',view);if(!t||!G||RM)return;t.classList.add('js');var tw=G.to(t,{xPercent:-50,repeat:-1,duration:42,ease:'none'}),dir=1;cleanups.push(function(){tw.kill()});
  if(lenis){var f=function(e){var v=e.velocity||0;if(v)dir=v>0?1:-1;G.to(tw,{timeScale:dir*(1+Math.min(Math.abs(v)/4,6)),duration:.3,overwrite:true});G.to(tw,{timeScale:dir,duration:1.2,delay:.3})};var un=lenis.on('scroll',f);cleanups.push(function(){if(typeof un==='function')un();else if(lenis.off)lenis.off('scroll',f)})}
  on(t.parentElement,'mouseenter',function(){G.to(tw,{timeScale:0,duration:.6})});on(t.parentElement,'mouseleave',function(){G.to(tw,{timeScale:dir,duration:.6})})}
function cardReveal(){if(!G||!ST||RM)return;$$('.pj-vis,.dt-hero,.cs-c .r,.post-c .vis,.portrait',view).forEach(function(v){G.fromTo(v,{clipPath:'inset(18% 10% 18% 10% round 22px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1.4,ease:'expo.out',clearProps:'clipPath',scrollTrigger:{trigger:v,start:'top 90%',once:true}})})}
var totop=document.createElement('button');totop.className='totop';totop.type='button';totop.setAttribute('aria-label','Back to top');totop.innerHTML='<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="24"/></svg>↑';document.body.appendChild(totop);
totop.addEventListener('click',function(){if(lenis)lenis.scrollTo(0,{duration:1.4});else scrollTo({top:0,behavior:RM?'auto':'smooth'})});
addEventListener('scroll',function(){var h=document.documentElement.scrollHeight-innerHeight,p=h>0?scrollY/h:0;totop.classList.toggle('on',scrollY>innerHeight*.8);totop.querySelector('circle').style.strokeDashoffset=151*(1-p)},{passive:true});
var keysOv=document.createElement('div');keysOv.className='ov';keysOv.setAttribute('role','dialog');keysOv.setAttribute('aria-modal','true');keysOv.setAttribute('aria-label','Keyboard shortcuts');
keysOv.innerHTML='<div class="keys"><h3>Keyboard shortcuts</h3>'+[['Search everything','⌘K or /'],['Open terminal','`'],['Next / previous tab','← →'],['Close any panel','Esc'],['Show this list','?']].map(function(k){return '<div><span>'+k[0]+'</span><kbd>'+k[1]+'</kbd></div>'}).join('')+'<p style="margin-top:16px"><button class="mini" type="button" id="keysX">Close</button></p></div>';document.body.appendChild(keysOv);
function keys(o){keysOv.classList.toggle('open',o);if(o)$('#keysX').focus()}
keysOv.addEventListener('mousedown',function(e){if(e.target===keysOv)keys(false)});$('#keysX').addEventListener('click',function(){keys(false)});
document.addEventListener('keydown',function(e){var typing=/INPUT|TEXTAREA/.test(document.activeElement.tagName);if(e.key==='?'&&!typing){e.preventDefault();keys(!keysOv.classList.contains('open'))}else if(e.key==='Escape'&&keysOv.classList.contains('open'))keys(false)});



/* ============ shell fill ============ */
(function(){var set=function(s,v,html){var e=$(s);if(e)e[html?'innerHTML':'textContent']=v};
  set('#badgeTxt',(dec(D.name)+' · '+dec(D.role)+' · ').toUpperCase());set('#badgeI',dec(D.initial));set('#whoName',dec(D.name));
  set('#mnavMeta',dec([D.emailRaw,dec(D.city)].filter(Boolean).join(' · ')));set('#ftQ',D.footerQ,1);
  set('#ftLinks',D.links.map(function(l){return '<a href="'+l.url+'" target="_blank" rel="noopener">'+l.label+' <span>↗</span></a>'}).join('')+(D.email?'<button type="button" data-copy>Email <span>⧉</span></button>':''),1);
  var li=$('#ftLinks');if(li){var par=li.parentElement;Array.prototype.slice.call(li.children).forEach(function(c){var x=document.createElement('li');x.appendChild(c);par.insertBefore(x,li)});li.remove()}
  set('#ftAvail',dec(D.availability));set('#ftLoc',dec(D.location)+(D.tzLabel?' · '+dec(D.tzLabel):''));set('#ftName',dec(D.name));set('#ftCity',dec(D.city));
  set('#ftWord',D.first.toLowerCase()+(D.last?'<em>'+D.last.toLowerCase().replace(/\s+/g,'')+'</em>':''),1);
  $$('.hn').forEach(function(e){e.textContent=D.handle});
})();
/* ============ footer ============ */
(function(){var fw=$('#ftWord');if(fw){fw.innerHTML=fw.innerHTML.replace(/>([^<]+)</g,function(m,t){return '>'+t.split('').map(function(c){return '<span>'+c+'</span>'}).join('')+'<'});fw.innerHTML=fw.innerHTML.replace(/^([a-z]+)/,function(m){return m.split('').map(function(c){return '<span>'+c+'</span>'}).join('')});
  var ch=$$('span',fw),pos=null,raf=0,px=-1e4;function meas(){pos=ch.map(function(c){var r=c.getBoundingClientRect();return r.left+r.width/2})}addEventListener('resize',function(){pos=null});
  function upd(){raf=0;if(!pos)meas();ch.forEach(function(c,i){var k=Math.max(0,1-Math.abs(pos[i]-px)/220);c.style.setProperty('--w',Math.round(200+k*600));c.style.setProperty('--y',(-k*10).toFixed(1)+'%')})}
  if(FINE&&!RM){fw.addEventListener('pointermove',function(e){px=e.clientX;if(!raf)raf=requestAnimationFrame(upd)});fw.addEventListener('pointerleave',function(){px=-1e4;upd()});fw.addEventListener('pointerenter',function(){pos=null})}}
  var log=$('#ftLog'),inp=$('#ftIn');function out(t){log.innerHTML='<span class="d">~ %</span> '+t}
  function exec(c){c=c.trim();if(!c)return;var k=c.split(/\s+/)[0].toLowerCase();
    if(k==='ls'){out(D.pages.map(function(p){return '<button type="button" data-ft="cd '+p[0]+'">'+p[0]+'/</button>'}).join(' '));return}
    if(k==='cd'){var t=(c.split(/\s+/)[1]||'home').replace('/','');if(D.pages.some(function(p){return p[0]===t})){out('→ /'+t);location.hash=t}else out('<span class="r">no such page: '+t.replace(/</g,'')+'</span>');return}
    if(c==='sudo hire-me'){out('access granted → contact');location.hash='contact';return}
    if(k==='help'){out('ls · cd &lt;page&gt; · sudo hire-me · or anything else to open the full terminal');return}
    openTerm();run(c)}
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){exec(inp.value);inp.value=''}});
  log.addEventListener('click',function(e){var b=e.target.closest('[data-ft]');if(b)exec(b.dataset.ft)});
  document.addEventListener('click',function(e){if(e.target.closest('[data-keys]'))keys(true)});
})();


/* ============ header scenes ============ */
function makeScene(c,draw){var x=c.getContext('2d'),w,h,dpr=Math.min(devicePixelRatio||1,1.5),run=true,raf,t0=performance.now(),mx=0,my=0,emx=0,emy=0;
  function size(){w=c.clientWidth;h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;x.setTransform(dpr,0,0,dpr,0,0)}size();on(window,'resize',size);
  on(window,'pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
  function f(now){if(!run)return;raf=requestAnimationFrame(f);emx+=(mx-emx)*.05;emy+=(my-emy)*.05;x.clearRect(0,0,w,h);draw(x,w,h,(now-t0)/1000,emx,emy)}
  if(RM){draw(x,w,h,3,0,0)}else raf=requestAnimationFrame(f);
  var io=new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!run&&!RM){run=true;raf=requestAnimationFrame(f)}else if(!v){run=false;cancelAnimationFrame(raf)}});io.observe(c);
  cleanups.push(function(){run=false;cancelAnimationFrame(raf);io.disconnect()})}
var O='255,95,31',W='236,234,230',B='138,180,255';
var SC={
 projects:function(){return function(x,w,h,t,mx,my){var N=11,s=Math.min(w/(N*2.3),h/(N*1.5)),cx=w*.6+mx*30,cy=h*.3+my*20,co=.866,si=.5,c2=(N-1)/2+mx*4,r2=(N-1)/2+my*4;
   for(var d=0;d<=2*(N-1);d++)for(var i=0;i<N;i++){var j=d-i;if(j<0||j>=N)continue;var dd=Math.sqrt((i-c2)*(i-c2)+(j-r2)*(j-r2)),k=(Math.sin(dd*.85-t*2.1)+1)/2,H=s*(.25+k*k*2.2),px=cx+(i-j)*s*co,py=cy+(i+j)*s*si,hot=k>.975&&((i*7+j*3)%4===0);
    var N0=[px,py-H],E0=[px+s*co,py+s*si-H],S0=[px,py+2*s*si-H],W0=[px-s*co,py+s*si-H];
    x.fillStyle=hot?'rgba('+O+',.55)':'rgba(255,255,255,.035)';x.beginPath();x.moveTo(W0[0],W0[1]);x.lineTo(S0[0],S0[1]);x.lineTo(px,py+2*s*si);x.lineTo(px-s*co,py+s*si);x.fill();
    x.fillStyle=hot?'rgba('+O+',.32)':'rgba(255,255,255,.018)';x.beginPath();x.moveTo(S0[0],S0[1]);x.lineTo(E0[0],E0[1]);x.lineTo(px+s*co,py+s*si);x.lineTo(px,py+2*s*si);x.fill();
    x.fillStyle=hot?'rgba(255,138,76,.95)':'rgba('+W+','+(.05+k*.16).toFixed(3)+')';x.strokeStyle=hot?'rgba(255,200,170,.6)':'rgba(255,255,255,'+(.06+k*.12).toFixed(3)+')';x.beginPath();x.moveTo(N0[0],N0[1]);x.lineTo(E0[0],E0[1]);x.lineTo(S0[0],S0[1]);x.lineTo(W0[0],W0[1]);x.closePath();x.fill();x.stroke()}}},
 skills:function(){return function(x,w,h,t,mx,my){var L=D.skills.length,s=Math.min(w*.24,h*.42),cx=w*.5+mx*24,cy=h*.82,gap=s*.3,hot=window.__skHot;x.font='500 11px Geist Mono,monospace';
   for(var k=0;k<L;k++){var on=k===hot,z=k*gap+Math.sin(t*1.1+k*.8)*5+(on?14:0)+my*k*3,y=cy-z,a=s,b=s*.5,th=10;
    x.fillStyle=on?'rgba('+O+',.45)':'rgba(255,255,255,.03)';x.beginPath();x.moveTo(cx-a,y);x.lineTo(cx,y+b);x.lineTo(cx,y+b+th);x.lineTo(cx-a,y+th);x.fill();
    x.fillStyle=on?'rgba('+O+',.25)':'rgba(255,255,255,.015)';x.beginPath();x.moveTo(cx,y+b);x.lineTo(cx+a,y);x.lineTo(cx+a,y+th);x.lineTo(cx,y+b+th);x.fill();
    x.fillStyle=on?'rgba(255,95,31,.22)':k===L-1?'rgba('+O+',.1)':'rgba(19,22,29,.92)';x.strokeStyle=on?'rgba('+O+',.9)':'rgba(255,255,255,.16)';x.beginPath();x.moveTo(cx,y-b);x.lineTo(cx+a,y);x.lineTo(cx,y+b);x.lineTo(cx-a,y);x.closePath();x.fill();x.stroke();
    x.strokeStyle=on?'rgba('+O+',.35)':'rgba(255,255,255,.05)';for(var g=1;g<4;g++){var f=g/4;x.beginPath();x.moveTo(cx-a+a*f,y-b*f);x.lineTo(cx+a*f,y+b-b*f);x.stroke()}
    var n=D.skills[k].items.length;for(var q=0;q<n;q++){var u=(q+.5)/n*.8+.1,v=.5+Math.sin(q*2.1+k)*.25,px=cx-a+a*(u+v)-a*.0,py=y-b+b*(u+(1-v))*1;px=cx+(u-v)*a;py=y+(u+v-1)*b;x.fillStyle=on?'#ffb48c':'rgba('+W+',.55)';x.fillRect(px-1.5,py-1.5,3,3)}
    x.strokeStyle=on?'rgba('+O+',.7)':'rgba(255,255,255,.12)';x.beginPath();x.moveTo(cx+a,y);x.lineTo(cx+a+28,y);x.stroke();x.fillStyle=on?'#ff8a4c':'rgba(141,144,154,.9)';x.fillText('L'+(k+1)+'  '+dec(D.skills[k].full).toUpperCase(),cx+a+36,y+4)}}},
 cases:function(){var nodes=null,edges=[],lw=0;return function(x,w,h,t,mx,my){if(!nodes||lw!==w){lw=w;var r=rng(77);nodes=[];for(var i=0;i<26;i++)nodes.push([w*.3+r()*w*.66,h*.12+r()*h*.76,r()]);edges=[];nodes.forEach(function(a,i){var d=nodes.map(function(b,j){return[j,Math.hypot(a[0]-b[0],a[1]-b[1])]}).sort(function(p,q){return p[1]-q[1]});for(var k=1;k<3;k++)if(d[k][0]>i)edges.push([i,d[k][0],r()])})}
   var ox=mx*-20,oy=my*-14;edges.forEach(function(e){var a=nodes[e[0]],b=nodes[e[1]];x.strokeStyle='rgba(255,255,255,.1)';x.beginPath();x.moveTo(a[0]+ox,a[1]+oy);x.lineTo(b[0]+ox,b[1]+oy);x.stroke();var p=(t*(.18+e[2]*.25)+e[2])%1;var px=a[0]+(b[0]-a[0])*p+ox,py=a[1]+(b[1]-a[1])*p+oy;x.fillStyle='rgba('+O+',.25)';x.beginPath();x.arc(px,py,6,0,7);x.fill();x.fillStyle='#ff8a4c';x.beginPath();x.arc(px,py,2,0,7);x.fill()});
   nodes.forEach(function(n,i){var big=n[2]>.8,pu=(t*.6+i*.13)%1;x.fillStyle=big?'#13161d':'rgba('+W+',.6)';x.strokeStyle=big?'rgba('+O+',.9)':'transparent';x.beginPath();x.arc(n[0]+ox,n[1]+oy,big?7:2.2,0,7);x.fill();if(big){x.stroke();x.strokeStyle='rgba('+O+','+((1-pu)*.5).toFixed(3)+')';x.beginPath();x.arc(n[0]+ox,n[1]+oy,7+pu*18,0,7);x.stroke()}})}},
 about:function(){return function(x,w,h,t,mx,my){var cx=w*.62+mx*30,cy=h*.5+my*20,R=Math.min(w*.32,h*.4),orb=[[1,.34,.35,.5],[.78,.5,-.6,-.7],[1.18,.24,1.1,.32],[.55,.9,.2,1.1]].map(function(o,i){return o.concat([dec((D.skills[i]&&D.skills[i].items[0])||'')])});
   var g=x.createRadialGradient(cx,cy,0,cx,cy,R*.6);g.addColorStop(0,'rgba('+O+',.25)');g.addColorStop(1,'rgba('+O+',0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*.6,0,7);x.fill();
   x.font='500 11px Geist Mono,monospace';orb.forEach(function(o,k){var rx=R*o[0],ry=R*o[0]*o[1],rot=o[2]+t*.05;x.strokeStyle='rgba(255,255,255,.12)';x.beginPath();x.ellipse(cx,cy,rx,ry,rot,0,7);x.stroke();
    for(var d=0;d<3;d++){var an=t*o[3]+d*2.094,ex=Math.cos(an)*rx,ey=Math.sin(an)*ry,px=cx+ex*Math.cos(rot)-ey*Math.sin(rot),py=cy+ex*Math.sin(rot)+ey*Math.cos(rot),front=Math.sin(an)>0;x.fillStyle=d?'rgba('+W+','+(front?.8:.25)+')':'#ff5f1f';x.beginPath();x.arc(px,py,d?2.5:4.5,0,7);x.fill();if(!d){x.fillStyle='rgba(236,234,230,.7)';x.fillText(o[4],px+10,py+4)}}});
   x.fillStyle='#ff5f1f';x.beginPath();x.arc(cx,cy,30,0,7);x.fill();x.fillStyle='#120600';x.font='italic 400 38px Instrument Serif,serif';x.textAlign='center';x.fillText(dec(D.initial),cx,cy+9);x.textAlign='left'}},
 blog:function(){var cols=null,lw=0,words=D.allItems.length?D.allItems.map(dec):['hello world'];return function(x,w,h,t,mx,my){if(!cols||lw!==w){lw=w;var r=rng(9);cols=[];for(var cx2=w*.35;cx2<w;cx2+=22)cols.push([cx2,r()*h,.5+r()*1.3,words[(r()*words.length)|0],r()])}
   x.font='400 13px Geist Mono,monospace';cols.forEach(function(c){var len=c[3].length,y=(c[1]+t*c[2]*60)%(h+len*16)-len*16;for(var i=0;i<len;i++){var head=i===len-1,a=(i/len)*.5;x.fillStyle=head?(c[4]>.7?'#ff8a4c':'rgba(236,234,230,.95)'):c[4]>.7?'rgba('+O+','+a.toFixed(2)+')':'rgba('+W+','+(a*.55).toFixed(2)+')';x.fillText(c[3][i],c[0]+mx*10,y+i*16)}})}},
 contact:function(){var bl=[],r=rng(31);for(var i=0;i<9;i++)bl.push([r()*6.283,.25+r()*.7]);return function(x,w,h,t,mx,my){var cx=w*.64+mx*16,cy=h*.52+my*12,R=Math.min(w*.3,h*.44),a=t*1.1%6.283;
   for(var k=1;k<=4;k++){x.strokeStyle='rgba(255,255,255,'+(k===4?.16:.07)+')';x.beginPath();x.arc(cx,cy,R*k/4,0,7);x.stroke()}
   x.strokeStyle='rgba(255,255,255,.06)';x.beginPath();x.moveTo(cx-R,cy);x.lineTo(cx+R,cy);x.moveTo(cx,cy-R);x.lineTo(cx,cy+R);x.stroke();
   for(var s=0;s<40;s++){x.fillStyle='rgba('+O+','+(.16*(1-s/40)).toFixed(3)+')';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,a-(s+1)*.03,a-s*.03);x.closePath();x.fill()}
   x.strokeStyle='rgba('+O+',.9)';x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.stroke();
   x.font='500 10px Geist Mono,monospace';bl.forEach(function(b,i){var d=(a-b[0]+6.283)%6.283,al=Math.max(0,1-d/3),px=cx+Math.cos(b[0])*R*b[1],py=cy+Math.sin(b[0])*R*b[1];x.fillStyle='rgba('+O+','+(.15+al*.85).toFixed(3)+')';x.beginPath();x.arc(px,py,2.5+al*2,0,7);x.fill();if(al>0){x.strokeStyle='rgba('+O+','+(al*.5).toFixed(3)+')';x.beginPath();x.arc(px,py,4+(1-al)*16,0,7);x.stroke()}});
   x.fillStyle='#ff5f1f';x.beginPath();x.arc(cx,cy,4,0,7);x.fill();x.fillStyle='rgba(236,234,230,.8)';x.fillText(D.handle+'.inbox',cx+10,cy-8);x.fillStyle='rgba(141,144,154,.9)';x.fillText(dec((D.city||'').toUpperCase()+(D.tzLabel?' · '+D.tzLabel:'')),cx+10,cy+6)}}
};

/* ============ ambient shader ============ */
(function(){var c=document.createElement('canvas');c.id='fx';c.setAttribute('aria-hidden','true');document.body.insertBefore(c,document.body.firstChild);var gl=c.getContext('webgl',{antialias:false,alpha:false});if(!gl){c.remove();return}
  var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
  fs='precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}'+
  'void main(){vec2 p=(gl_FragCoord.xy-.5*r)/r.y*2.;p.y-=s;vec2 q=vec2(fb(p+t*.035),fb(p+vec2(5.2,1.3)-t*.028));float f=fb(p+2.2*q);float c=abs(fract(f*10.)-.5);float ln=smoothstep(.07,0.,c);vec2 mm=(m-.5*r)/r.y*2.;mm.y-=s;float md=length(p-mm);float gw=exp(-md*md*2.2);'+
  'vec3 base=vec3(.027,.031,.043);vec3 o=vec3(1.,.373,.122);vec3 col=base+o*ln*(.035+gw*.42)*smoothstep(.2,.8,f)+o*gw*.045+vec3(.54,.7,1.)*ln*.012;vec2 uv=gl_FragCoord.xy/r;col*=1.-.35*length(uv-.5);gl_FragColor=vec4(col,1.);}';
  function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){c.remove();return}gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  var ur=gl.getUniformLocation(pr,'r'),ut=gl.getUniformLocation(pr,'t'),um=gl.getUniformLocation(pr,'m'),us=gl.getUniformLocation(pr,'s'),K=.5,mx=innerWidth/2,my=innerHeight/2,ex=mx,ey=my,last=0,t0=performance.now(),vis=true;
  function size(){c.width=Math.ceil(innerWidth*K);c.height=Math.ceil(innerHeight*K);gl.viewport(0,0,c.width,c.height)}size();addEventListener('resize',size);
  addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY},{passive:true});document.addEventListener('visibilitychange',function(){vis=!document.hidden;if(vis)requestAnimationFrame(fr)});
  function draw(now){ex+=(mx-ex)*.06;ey+=(my-ey)*.06;gl.uniform2f(ur,c.width,c.height);gl.uniform1f(ut,(now-t0)/1000);gl.uniform2f(um,ex*K,(innerHeight-ey)*K);gl.uniform1f(us,scrollY/innerHeight*.35);gl.drawArrays(gl.TRIANGLES,0,3)}
  function fr(now){if(!vis)return;requestAnimationFrame(fr);if(now-last<25)return;last=now;draw(now)}
  if(RM)draw(performance.now()+8000);else requestAnimationFrame(fr)})();


/* overlays scroll natively */
['#palList','#tOut'].forEach(function(s){var el=$(s);if(el)['wheel','touchmove'].forEach(function(ev){el.addEventListener(ev,function(e){e.stopPropagation()},{passive:true})})});
/* ============ boot ============ */
if(window.Lenis&&!RM){lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true});if(G){lenis.on('scroll',ST.update);G.ticker.add(function(t){lenis.raf(t*1000)});G.ticker.lagSmoothing(0)}else{(function r(t){lenis.raf(t);requestAnimationFrame(r)})(0)}}
try{history.scrollRestoration='manual'}catch(e){}
addEventListener('load',function(){if(!location.hash||location.hash==='#home'){if(lenis)lenis.scrollTo(0,{immediate:true,force:true});scrollTo(0,0)}});
addEventListener('hashchange',go);
var boot=$('#boot');
function finishBoot(){if(!boot)return;var b=boot;boot=null;ss.set('booted','1');if(G&&!RM){G.to(b,{yPercent:-100,duration:1,ease:'expo.inOut',onComplete:function(){b.remove()}});setTimeout(go,350)}else{b.remove();go()}}
if(ss.get('booted')||RM||!G){boot.remove();boot=null;go()}
else{var log=['<b>[ ok ]</b> mounting /home/'+D.handle,'<b>[ ok ]</b> loading '+D.projects.length+' projects','<b>[ ok ]</b> indexing '+D.allItems.length+' skills','<b>[ ok ]</b> warming up visuals','<b>[ ok ]</b> portfolio.service started'],bl=$('#bootLog'),o={v:0};
  log.forEach(function(l,i){setTimeout(function(){if(bl)bl.innerHTML+=l+'<br>'},120+i*230)});
  G.to(o,{v:100,duration:1.6,ease:'power2.inOut',onUpdate:function(){$('#bootN').textContent=Math.round(o.v);$('#bootLine').style.transform='scaleX('+o.v/100+')'},onComplete:function(){setTimeout(finishBoot,180)}});
  boot.addEventListener('click',finishBoot);}
})();
