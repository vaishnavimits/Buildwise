const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const COL=['#f2a900','#1f8a93','#7a8896','#d9622b','#4b6cb7'];
const FALLBACK=[{id:'cement',cat:'Binding',name:'Cement (OPC 53)',unit:'bag (50 kg)',rate:400},{id:'steel',cat:'Reinforcement',name:'TMT Steel Fe500',unit:'kg',rate:65},{id:'bricks',cat:'Masonry',name:'Red Clay Bricks',unit:'piece',rate:9},{id:'sand',cat:'Aggregate',name:'River Sand',unit:'cft',rate:55},{id:'aggregate',cat:'Aggregate',name:'Stone Aggregate 20 mm',unit:'cft',rate:45}];
async function loadXML(){try{const r=await fetch('data/materials.xml');if(!r.ok)throw 0;const x=new DOMParser().parseFromString(await r.text(),'application/xml');
 if(x.querySelector('parsererror'))throw 0;return{list:$$('material',x).map(m=>({id:m.getAttribute('id'),cat:m.getAttribute('category'),name:$('name',m).textContent,unit:$('unit',m).textContent,rate:+$('rate',m).textContent})),src:'Loaded from materials.xml (well-formed XML).'}}
 catch(e){return{list:FALLBACK,src:'XML could not be fetched (use Live Server). Showing default rates.'}}}
function donut(el,v){const t=v.reduce((a,b)=>a+b,0);let a=0;el.style.background='conic-gradient('+v.map((x,i)=>{const s=a/t*100;a+=x;return`${COL[i]} ${s}% ${a/t*100}%`}).join(',')+')'}
// 1 menu, 2 dark mode
const mb=$('#menuBtn');mb.onclick=()=>mb.setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
const tb=$('#themeBtn');const theme=d=>{document.body.classList.toggle('dark',d);tb.textContent=d?'Light':'Dark';try{localStorage.setItem('bwDark',d)}catch(e){}};
try{theme(localStorage.getItem('bwDark')==='true')}catch(e){}tb.onclick=()=>theme(!document.body.classList.contains('dark'));
// 3 counters
$$('[data-count]').forEach(el=>{const t=+el.dataset.count,s=Math.max(1,Math.ceil(t/60));let c=0;const id=setInterval(()=>{c=Math.min(t,c+s);el.textContent=c.toLocaleString('en-IN');if(c>=t)clearInterval(id)},25)});
// 4 live quick estimate + growing house
const qa=$('#qArea');if(qa){const G={basic:1500,standard:1900,premium:2600};
 const house=f=>{let s='<rect x="4" y="110" width="112" height="4" fill="currentColor" opacity=".4"/>';
  for(let i=0;i<f;i++){const y=88-i*24;s+=`<rect x="20" y="${y}" width="80" height="22" rx="2" fill="#f2a900" opacity="${1-i*.1}"/>`+[30,54,78].map(x=>`<rect x="${x}" y="${y+6}" width="12" height="10" fill="#14181f"/>`).join('')}
  const t=88-(f-1)*24;$('#houseSvg').innerHTML=s+`<path d="M14 ${t} L60 ${t-26} L106 ${t} Z" fill="currentColor"/>`};
 const upd=()=>{const a=+qa.value,f=+$('input[name=qf]:checked').value,g=$('input[name=qg]:checked').value;
  $('#qAreaOut').textContent=a.toLocaleString('en-IN')+' sq ft';$('#qTotal').textContent=inr(a*f*G[g]);
  $('#qPer').textContent=`${inr(G[g])}/sq ft, ${(a*f).toLocaleString('en-IN')} sq ft total`;$('#qTime').textContent='Build time about '+Math.ceil(2+a*f/350)+' months';house(f)};
 $$('.quick input').forEach(i=>i.oninput=upd);upd();
 // 5 interactive budget donut
 const P=[['Structure',35],['Masonry and plaster',15],['Electrical and plumbing',15],['Flooring and finishing',25],['Contingency',10]];
 donut($('#donut'),P.map(p=>p[1]));const lg=$('#legend');
 P.forEach(([n,v],i)=>{const li=document.createElement('li'),b=document.createElement('button');b.innerHTML=`<i style="background:${COL[i]}"></i>${n}<span style="margin-left:auto">${v}%</span>`;
  const show=()=>{$('#dPct').textContent=v+'%';$('#dName').textContent=n;$$('#legend button').forEach(x=>x.classList.remove('on'));b.classList.add('on')};
  b.onclick=show;b.onmouseenter=show;li.append(b);lg.append(li);if(!i)show()})}
// 6 detailed estimator + save + EMI
const form=$('#estForm');if(form){let last=0,lastArea=0;
 loadXML().then(({list})=>list.forEach(m=>{const i=$('#r-'+m.id);if(i)i.value=m.rate}));
 const v=id=>parseFloat($(id).value)||0;
 const hist=()=>{try{return JSON.parse(localStorage.getItem('bwHist'))||[]}catch(e){return[]}};
 const drawHist=()=>{const h=hist(),tb=$('#hist tbody');tb.innerHTML='';$('#histNote').hidden=h.length>0;
  h.forEach((x,i)=>{const r=tb.insertRow();r.innerHTML=`<td>${x.d}</td><td>${x.a} sq ft</td><td>${inr(x.t)}</td><td><button class="chip" aria-label="Remove estimate">Remove</button></td>`;
   $('button',r).onclick=()=>{h.splice(i,1);try{localStorage.setItem('bwHist',JSON.stringify(h))}catch(e){}drawHist()}})};
 drawHist();
 form.addEventListener('submit',e=>{e.preventDefault();const err=$('#estErr');
  const A=v('#area')*v('#floors'),R=['cement','steel','bricks','sand','aggregate'].map(k=>v('#r-'+k));
  if(v('#area')<100){err.textContent='Enter an area of at least 100 sq ft.';$('#area').classList.add('bad');return}
  if(R.some(r=>r<=0)){err.textContent='Every material rate must be above zero.';return}
  err.textContent='';$('#area').classList.remove('bad');
  const rows=[['Cement',.4*A,'bags',R[0]],['Steel',4*A,'kg',R[1]],['Bricks',8*A,'pcs',R[2]],['Sand',1.8*A,'cft',R[3]],['Aggregate',1.35*A,'cft',R[4]]].map(([n,q,u,r])=>({n,q,u,c:q*r}));
  const mat=rows.reduce((a,r)=>a+r.c,0),lab=mat*v('#labour')/100,fin=A*v('#finish'),buf=(mat+lab+fin)*.05,tot=mat+lab+fin+buf;last=tot;lastArea=A;
  const parts=[['Materials',mat],['Labour',lab],['Finishing',fin],['Contingency 5%',buf]];
  const res=$('#result');res.innerHTML=`<h2>Your estimate</h2><p class="big">${inr(tot)}</p><p class="muted">${A.toLocaleString('en-IN')} sq ft, ${inr(tot/A)} per sq ft</p><div class="donut" id="rd"><div class="hole"><b>${Math.round(mat/tot*100)}%</b><span>materials</span></div></div>`;
  donut($('#rd'),parts.map(p=>p[1]));
  const ul=document.createElement('ul');ul.className='legend';parts.forEach(([n,c],i)=>{const li=document.createElement('li');li.innerHTML=`<button><i style="background:${COL[i]}"></i>${n}<span style="margin-left:auto">${inr(c)}</span></button>`;ul.append(li)});res.append(ul);
  const t=document.createElement('table');t.innerHTML='<thead><tr><th>Material</th><th class="num">Quantity</th><th class="num">Cost</th></tr></thead>';
  const tb=t.createTBody();rows.forEach(r=>tb.insertRow().innerHTML=`<td>${r.n}</td><td class="num">${Math.round(r.q).toLocaleString('en-IN')} ${r.u}</td><td class="num">${inr(r.c)}</td>`);res.append(t);
  const bs=document.createElement('div');bs.className='btns';bs.style.marginTop='1rem';
  const sv=document.createElement('button');sv.className='btn';sv.textContent='Save estimate';
  sv.onclick=()=>{const h=hist();h.unshift({d:new Date().toLocaleDateString('en-IN'),a:A,t:Math.round(tot)});try{localStorage.setItem('bwHist',JSON.stringify(h.slice(0,8)))}catch(e){}drawHist();sv.textContent='Saved'};
  const pr=document.createElement('button');pr.className='btn ghost';pr.textContent='Print';pr.style.color='inherit';pr.onclick=()=>print();bs.append(sv,pr);res.append(bs);
  $('#emiAmt').value=Math.round(tot*.7)});
 $('#resetBtn').onclick=()=>{$('#result').innerHTML='<h2>Your estimate</h2><p class="muted">Press Calculate to see your cost breakup.</p>';$('#estErr').textContent=''};
 $('#emiForm').addEventListener('submit',e=>{e.preventDefault();const P=v('#emiAmt'),r=v('#emiRate')/1200,n=v('#emiYrs')*12,o=$('#emiOut');
  if(P<=0||r<=0||n<=0){o.textContent='Enter amount, interest and years above zero.';return}
  const emi=P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);o.textContent=`EMI ${inr(emi)} / month, total interest ${inr(emi*n-P)}`})}
// 7 XML table: search, filter, sort
const tbody=$('#matTable tbody');if(tbody){let list=[],key='name',dir=1;
 const draw=()=>{const q=$('#search').value.toLowerCase(),c=$('#cat').value,mx=Math.max(...list.map(m=>m.rate));tbody.innerHTML='';
  const f=list.filter(m=>m.name.toLowerCase().includes(q)&&(!c||m.cat===c)).sort((a,b)=>(a[key]>b[key]?1:-1)*dir);
  if(!f.length){tbody.insertRow().innerHTML='<td colspan="5">No material found. Try another search.</td>';return}
  f.forEach(m=>tbody.insertRow().innerHTML=`<td>${m.name}</td><td>${m.cat}</td><td>${m.unit}</td><td>${m.rate}</td><td><span class="meter" style="width:${Math.max(4,m.rate/mx*100)}%"></span></td>`)};
 loadXML().then(r=>{list=r.list;$('#xmlStatus').textContent=r.src;[...new Set(list.map(m=>m.cat))].forEach(c=>$('#cat').add(new Option(c,c)));
  $('#search').oninput=draw;$('#cat').onchange=draw;$$('th button').forEach(b=>b.onclick=()=>{dir=key===b.dataset.k?-dir:1;key=b.dataset.k;draw()});draw()})}
// 8 project filter + 9 lightbox
$$('.chip[data-f]').forEach(b=>b.onclick=()=>{$$('.chip[data-f]').forEach(x=>x.classList.remove('on'));b.classList.add('on');
 $$('.card[data-t]').forEach(c=>c.classList.toggle('hide',b.dataset.f!=='all'&&c.dataset.t!==b.dataset.f))});
const lb=$('#lb');if(lb){$$('.pj img').forEach(i=>i.onclick=()=>{$('img',lb).src=i.src;$('img',lb).alt=i.alt;lb.showModal()});$('#lbX').onclick=()=>lb.close()}
// 10 contact validation
const cf=$('#contactForm');if(cf)cf.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 const chk=(id,t,m)=>{const el=$(id),sp=el.nextElementSibling,bad=!t(el.value.trim());el.classList.toggle('bad',bad);sp.textContent=bad?m:'';if(bad)ok=false};
 chk('#cname',v=>/^[A-Za-z ]{3,}$/.test(v),'Enter your name using at least 3 letters.');
 chk('#cemail',v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),'Enter a valid email like name@example.com.');
 chk('#cphone',v=>/^[6-9]\d{9}$/.test(v),'Enter a 10 digit mobile number starting with 6 to 9.');
 chk('#ctype',v=>v!=='','Select a project type.');chk('#cmsg',v=>v.length>=10,'Write at least 10 characters.');
 $('#ok').textContent=ok?`Thank you, ${$('#cname').value.trim()}. Your request is sent.`:'';if(ok)cf.reset()});

// 11 budget reverse calculator
const bi=$('#budget');if(bi){const GR=[['Basic',1500],['Standard',1900],['Premium',2600]];
 const f=()=>{const b=+bi.value*100000,mx=b/1500;$('#bLbl').textContent='₹'+bi.value+' lakh';const ul=$('#bOut');ul.innerHTML='';
  GR.forEach(([n,r])=>{const a=Math.floor(b/r),li=document.createElement('li');li.innerHTML=`<span>${n}</span><i class="meter" style="width:${a/mx*100}%"></i><strong>${a.toLocaleString('en-IN')} sq ft</strong>`;ul.append(li)})};
 bi.oninput=f;f()}
// 12 room planner with live floor plan
const rl=$('#rooms');if(rl){const R=[['Bedroom',140],['Living room',250],['Kitchen',120],['Bathroom',50],['Dining',120],['Study or pooja',80],['Balcony',60],['Parking',150]],
 RT={basic:1500,standard:1900,premium:2600},cnt=[2,1,1,2,0,0,1,0];
 const upd=()=>{const pl=$('#plan');pl.innerHTML='';let net=0;
  R.forEach(([nm,ar],i)=>{for(let k=0;k<cnt[i];k++){net+=ar;const d=document.createElement('div'),s=Math.sqrt(ar);d.className='room';d.style.flex=`${s*6} 1 ${s*6}px`;d.style.minHeight=s*5+'px';d.style.background=COL[i%5];d.textContent=nm;pl.append(d)}});
  if(!net)pl.innerHTML='<p class="muted">Add a room to start your plan.</p>';
  const tot=net*1.15,g=$('input[name=pg]:checked').value;
  $('#pTotal').textContent=inr(tot*RT[g]);$('#pInfo').textContent=`${net} sq ft of rooms + 15% walls and passages = ${Math.round(tot)} sq ft. About ${Math.ceil(2+tot/350)} months to build.`};
 R.forEach(([nm,ar],i)=>{const li=document.createElement('li');li.innerHTML=`<span>${nm}<small>${ar} sq ft</small></span><div class="step"><button type="button" aria-label="Remove ${nm}">-</button><output>${cnt[i]}</output><button type="button" aria-label="Add ${nm}">+</button></div>`;
  const[m,p]=$$('button',li),o=$('output',li);m.onclick=()=>{cnt[i]=Math.max(0,cnt[i]-1);o.textContent=cnt[i];upd()};p.onclick=()=>{cnt[i]=Math.min(8,cnt[i]+1);o.textContent=cnt[i];upd()};rl.append(li)});
 $$('input[name=pg]').forEach(i=>i.onchange=upd);upd()}
