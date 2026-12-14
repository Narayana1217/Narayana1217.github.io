/* Reads data.js (window.SITE), fills in defaults, and escapes all text. You normally do not need to edit this file. */
(function(){
'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function acc(s){return esc(s).replace(/\*([^*]+)\*/g,'<span class="s">$1</span>')}
function plain(s){return String(s==null?'':s).replace(/\*/g,'')}
function slug(s){return String(s||'item').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'item'}
function https(u){return typeof u==='string'&&/^https:\/\//i.test(u)?u:''}
function arr(a){return Array.isArray(a)?a:[]}
function hash(s){var h=7;s=String(s);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)%97+1}
var raw=window.SITE;
if(!raw||typeof raw!=='object'){document.body.innerHTML='<p style="font:16px system-ui;color:#eee;padding:40px">Could not read <b>data.js</b>. Open it and check for a missing comma or quote, then reload. Your browser console shows the exact line.</p>';throw new Error('data.js did not load or has a syntax error')}

function normalize(r){
  r=r||{};var o={raw:r};
  var name=plain(r.name||'Your Name').trim(),parts=name.split(/\s+/);
  o.name=esc(name);o.first=esc(parts[0]);o.last=esc(parts.slice(1).join(' '));o.initial=esc((parts[0]||'Y')[0].toLowerCase());
  o.handle=slug(parts[0]).replace(/-/g,'');o.role=esc(r.role||'Your role');o.location=esc(r.location||'');o.city=esc((r.location||'').split(',')[0]);
  o.tz=r.timezone||'UTC';o.tzLabel=esc(r.tzLabel||'');o.emailRaw=r.email||'';o.email=esc(r.email||'');
  o.links=arr(r.links).map(function(l){return{label:esc(l.label||'Link'),url:https(l.url)}}).filter(function(l){return l.url});
  o.availability=esc(r.availability||'Available for new projects');o.template=!!r.template;
  var hero=r.hero||{};o.heroLines=(arr(hero.lines).length?hero.lines:['Hello, I’m',name.split(' ')[0]+'.']).slice(0,3).map(acc);o.lede=esc(hero.lede||(name+', '+(r.role||'')+(r.location?' in '+r.location:'')+'.'));
  o.intro=[];var on=false;String(r.intro||'').split(/\s+/).forEach(function(w){if(!w)return;var st=w.charAt(0)==='*',en=/\*[.,;:!?]?$/.test(w);if(st)on=true;o.intro.push({w:esc(w.replace(/\*/g,'')),s:on});if(en)on=false});
  o.services=arr(r.services).slice(0,4).map(function(s,i){return{label:esc(s.label||''),title:esc(s.title||''),text:esc(s.text||''),viz:['pipeline','grid','code','chart'].indexOf(s.viz)>-1?s.viz:['pipeline','grid','code','chart'][i],items:arr(s.items).map(esc)}});
  o.process=arr(r.process).slice(0,4).map(function(p){return{title:esc(p.title||''),text:esc(p.text||''),log:arr(p.log).map(esc)}});
  var cta=r.cta||{};o.cta={lines:(arr(cta.lines).length?cta.lines:['Let’s','*talk*.']).map(acc),text:esc(cta.text||'')};
  var H=r.headings||{};o.head=function(k,dl,ds){var h=H[k]||{};return{lines:(arr(h.lines).length?h.lines:dl).map(acc),sub:esc(h.sub||ds)}};
  o.bio=arr(r.bio).map(acc);o.facts=arr(r.facts).map(function(f){return[esc(f[0]),esc(f[1])]});
  o.timeline=arr(r.timeline).map(function(t){return{when:esc(t.when),title:esc(t.title),org:esc(t.org||''),text:esc(t.text||'')}});
  o.principles=arr(r.principles).slice(0,3).map(function(p){return{title:esc(p.title),text:esc(p.text)}});
  var ids={};o.skills=arr(r.skills).slice(0,6).map(function(g){var id=slug(g.name);while(ids[id])id+='x';ids[id]=1;return{id:id,name:esc(String(g.name||'').split(/[\s&]/)[0]),full:esc(g.name||''),items:arr(g.items).map(esc)}}).filter(function(g){return g.items.length});
  var used={};function uniq(s){var b=slug(s),k=b,n=2;while(used[k])k=b+'-'+n++;used[k]=1;return k}
  var cases=arr(r.cases).map(function(c){return{slug:uniq('c-'+c.title),title:esc(c.title),sub:esc(c.subtitle||''),cat:esc(c.category||'Project'),start:esc(c.start||''),end:esc(c.end||''),dur:esc(c.duration||''),challenge:esc(c.challenge||''),tech:arr(c.stack).map(esc),nodes:(arr(c.flow).length?c.flow:arr(c.stack).slice(0,5)).slice(0,7).map(esc),steps:arr(c.steps).map(function(s){return[esc(s.title),esc(s.text)]}),results:arr(c.results).slice(0,3).map(function(x){return[esc(x.label),esc(x.text)]}),project:c.project||''}});
  o.cases=cases;
  o.projects=arr(r.projects).map(function(p){var cs=cases.filter(function(c){return c.project&&c.project===p.title})[0];return{slug:uniq(p.title),t:esc(p.title||'Untitled'),short:esc(p.summary||''),cat:esc(p.category||'Project'),year:esc(p.year||''),d:esc(p.description||''),tags:arr(p.tags).map(esc),hl:arr(p.highlights).map(esc),repo:https(p.repo),live:https(p.live),cs:cs?cs.slug:null,seed:hash(p.title)}});
  o.cats=[];o.projects.forEach(function(p){if(o.cats.indexOf(p.cat)<0)o.cats.push(p.cat)});
  o.posts=arr(r.posts).map(function(p){return{slug:uniq('p-'+p.title),t:esc(p.title),d:esc(p.summary||''),tags:arr(p.tags).map(esc),level:esc(p.level||''),read:esc(p.read||''),date:esc(p.date||''),sections:arr(p.sections).map(function(s){return{h:esc(s.heading||''),p:esc(s.text||''),code:s.code?esc(s.code):''}})}});
  o.stats=arr(r.stats).slice(0,4).map(function(s){return[+s.value||0,esc(s.suffix||''),esc(s.label||'')]});
  if(!o.stats.length){var n=0;o.skills.forEach(function(g){n+=g.items.length});o.stats=[[o.projects.length,'','projects'],[n,'','skills'],[o.skills.length,'','skill areas'],[o.timeline.length,'','roles & milestones']]}
  var c=r.contact||{};o.topics=(arr(c.topics).length?c.topics:['Full-time role','Freelance project','Just saying hi']).slice(0,5).map(esc);
  o.faq=arr(r.faq).map(function(f){return[esc(f.q),esc(f.a)]});
  o.footerQ=acc((r.footer&&r.footer.question)||'Have something that needs to *ship*?');
  o.pages=[['home','Home'],['about','About'],['skills','Skills'],['projects','Work']];if(o.cases.length)o.pages.push(['cases','Case studies']);if(o.posts.length)o.pages.push(['blog','Writing']);o.pages.push(['contact','Contact']);
  o.allItems=[];o.skills.forEach(function(g){g.items.forEach(function(s){o.allItems.push(s)})});
  o.github=o.links[0]?o.links[0].url:'';
  return o;
}
window.DATA=normalize(raw);


/* friendly checks: printed in the browser console */
(function(r){var w=[];if(!r.name)w.push('name is empty');if(!r.email)w.push('email is empty (contact form needs it)');if(!(r.projects||[]).length)w.push('projects is empty');if(!(r.skills||[]).length)w.push('skills is empty');
  (r.links||[]).forEach(function(l,i){if(l.url&&!/^https:\/\//.test(l.url))w.push('links['+i+'].url must start with https:// ('+l.url+')')});
  (r.projects||[]).forEach(function(p,i){['repo','live'].forEach(function(k){if(p[k]&&!/^https:\/\//.test(p[k]))w.push('projects['+i+'].'+k+' must start with https://')})});
  if(w.length&&window.console)console.warn('[portfolio] Check data.js:\n - '+w.join('\n - '))})(raw);
/* favicon from your initial */
(function(){try{var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');x.fillStyle='#ff5f1f';x.beginPath();x.arc(32,32,32,0,7);x.fill();x.fillStyle='#120600';x.font='italic 44px Georgia,serif';x.textAlign='center';x.fillText(String(raw.name||'Y')[0].toLowerCase(),32,46);var l=document.querySelector('link[rel=icon]')||document.createElement('link');l.rel='icon';l.href=c.toDataURL();document.head.appendChild(l)}catch(e){}})();
})();
