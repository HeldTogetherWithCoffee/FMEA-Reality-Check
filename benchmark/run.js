// Benchmark: node benchmark/run.js            scores the tool on the held-out half of the sensors
//            node benchmark/run.js dev        the half used while fixing the tool
//            node benchmark/run.js test old.html   score an older copy of index.html
const fs=require('fs'),path=require('path'),{L}=require('./load.js');
const half=process.argv[2]||'test',page=process.argv[3]||path.join(__dirname,'../index.html');
const src=fs.readFileSync(page,'utf8').match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const E=new Function(src+';return{capability,occFrom,gageRR,stability,analyse,DEFAULTS,mean,sd}')(),set=E.DEFAULTS,DAY=864e5;
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},shuffle=a=>{a=[...a];for(let i=a.length;i-->1;){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const one=(vals,{o=NaN,l=NaN,u=NaN,cut=null,t})=>E.analyse({fmea:[{key:'k',step:'',mode:'x',char:'c',s:5,o,d:NaN,reviewed:cut==null?NaN:(t?cut:(cut-1)*DAY)}],plan:[{step:'',char:'c',lsl:l,usl:u,reaction:'y'}],data:vals.map((v,i)=>({char:'c',v,t:t?t[i]:i*DAY,i}))},set).rows[0];
const q=(s,p)=>{const i=p*(s.length-1),a=Math.floor(i);return s[a]+(s[Math.min(a+1,s.length-1)]-s[a])*(i-a)};
// same strength of memory from one reading to the next, but no change over time (phase-randomised copy)
function surrogate(x){const n=x.length,m=E.mean(x),y=new Float64Array(n);for(let k=1;k<=n/2;k++){let a=0,b=0;for(let i=0;i<n;i++){const w=2*Math.PI*k*i/n;a+=(x[i]-m)*Math.cos(w);b+=(x[i]-m)*Math.sin(w)}const r=Math.hypot(a,b)*(k===n/2?1:2)/n,f=rnd()*2*Math.PI;for(let i=0;i<n;i++)y[i]+=r*Math.cos(2*Math.PI*k*i/n+f)}return[...y].map(v=>v+m)}
const pct=(a,b)=>+(100*a/b).toFixed(1),near=(a,b,d)=>Math.abs(a-b)<=d;
(async()=>{const R={half,known:[],sensors:{}};
 const add=(set,what,got,want,ok)=>{R.known.push({set,what,got,want,ok});console.log(ok?'  ok  ':' MISS ',set.padEnd(22),what.padEnd(34),'tool',got,'| published',want)};
 // 1. answers somebody else has published
 for(const n of['Lew','Lottery','Mavro','Michelso','PiDigits','NumAcc1','NumAcc2','NumAcc3','NumAcc4']){const d=await L.strd(n),m=E.mean(d.y),s=E.sd(d.y),dig=(a,b)=>a===b?15:Math.min(15,-Math.log10(Math.abs(a-b)/Math.abs(b)));add('NIST '+n,'mean and SD, correct digits',`${dig(m,d.mean).toFixed(1)} / ${dig(s,d.sd).toFixed(1)}`,'certified',Math.min(dig(m,d.mean),dig(s,d.sd))>=6)}
 const F=await L.furnace(),fc=E.capability(F,460,660);add('NIST furnace','Ppk (NIST calls it CPK)',fc.ppk.toFixed(3),'1.273',near(fc.ppk,1.273,.0006));add('NIST furnace','95% interval',`${fc.lo.toFixed(3)}-${fc.hi.toFixed(3)}`,'1.128-1.419',near(fc.lo,1.128,.003)&&near(fc.hi,1.419,.003));add('NIST furnace','out of spec, ppm',fc.ppm.toFixed(0),'91',near(fc.ppm,91,1.5));
 const g=E.gageRR(await L.gage(),8),G=(w,got,want,ok)=>add('Minitab gauge study',w,got,want,ok);G('gauge spread (SD)',g.grr.toFixed(5),'0.30237',near(g.grr,.30237,6e-6));G('part spread (SD)',g.part.toFixed(5),'1.04233',near(g.part,1.04233,6e-6));G('% of study variation',g.sv.toFixed(2),'27.86',near(g.sv,27.86,.006));G('% of tolerance',g.tol.toFixed(2),'22.68',near(g.tol,22.68,.006));G('interaction p-value',g.pInt.toFixed(3),'0.974',near(g.pInt,.974,.0006));G('distinct categories',String(g.ndc),'4',g.ndc===4);
 const M=await L.mass(),mv=M.map(x=>x.v),mt=M.map(x=>x.year*365.25*DAY),n85=M.filter(x=>x.year<1985).length,b=M.slice(0,n85).map(x=>x.v);add('NIST kilogram','baseline SD',E.sd(b).toFixed(5),'0.03065',near(E.sd(b),.03065,6e-6));
 const show=r=>`${r.res.stability.st}: ${r.res.stability.why}`;
 const mr=one(mv,{cut:(1985)*365.25*DAY-DAY,t:mt});add('NIST kilogram','change after 1985',show(mr),'process changed',['bad','check'].includes(mr.res.stability.st));
 const h=Math.floor(n85/2),mh=one(b,{cut:h});add('NIST kilogram','1975-79 against 1980-84',show(mh),'baseline, no change noted',mh.res.stability.st==='ok');
 const P=await L.rings(),pv=P.map(x=>x.v),pr=one(pv,{cut:125});add('Piston rings','phase 2 after phase 1',show(pr),'later samples go out of control',['bad','check'].includes(pr.res.stability.st));
 const p1=pv.slice(0,125),pa=one(p1,{cut:63});add('Piston rings','phase 1 on its own',show(pa),'in control',pa.res.stability.st==='ok');
 const pc=E.capability(p1,73.95,74.05);add('Piston rings','Cpk',pc.cpk.toFixed(3),'1.663',near(pc.cpk,1.663,.0006));
 const K=await L.machine();for(const k of[1,2,3]){const v=K.filter(x=>x.machine===k).map(x=>x.v),c=E.capability(v,.122,.128);add('NIST steel pins','machine '+k+', bad pins in '+v.length,(c.ppm*v.length/1e6).toFixed(1)+' estimated',c.out+' counted',Math.abs(c.ppm*v.length/1e6-c.out)<2)}
 // 2. real sensors
 for(const[name,all]of[['secom',await L.secom()],['mining',await L.mining()]]){const mid=Math.floor(all.length/2),S=(half==='dev'?all.slice(0,mid):all.slice(mid)).filter(s=>{if(s.pts.length<1000)return false;const c=new Map();for(const p of s.pts)c.set(p.v,(c.get(p.v)||0)+1);return c.size>=50&&Math.max(...c.values())<=.2*s.pts.length});
  const T={sensors:S.length,skewed:0,honest:{n:0,bad:0,check:0},rosy:{n:0,bad:0,check:0},clean:{n:0,bad:0,check:0},rating:{n:0,within1:0},still:{n:0,bad:0,check:0},moved:{n:0,bad:0,check:0},memory:{n:0,bad:0,check:0}};
  const tally=(t,st)=>{t.n++;if(st==='bad')t.bad++;if(st==='check')t.check++};
  for(const s of S){const v=s.pts.map(p=>p.v),A=v.filter((_,i)=>i%2===0),B=v.filter((_,i)=>i%2),step=A.length/300,a=Array.from({length:300},(_,i)=>A[Math.floor(i*step)]),sb=[...B].sort((x,y)=>x-y);if(!(E.sd(a)>0))continue;
   for(const p of[.005,.02,.04]){const l=q(sb,p/2),u=q(sb,1-p/2);if(!(u>l))continue;const true_=E.occFrom(1e6*B.filter(x=>x<l||x>u).length/B.length,set.ppm),r=one(a,{o:true_,l,u});tally(T.honest,r.res.occurrence.st);tally(T.rosy,one(a,{o:3,l,u}).res.occurrence.st);T.rating.n++;if(Math.abs(r.est-true_)<=1)T.rating.within1++}
   const lo=v.reduce((x,y)=>Math.min(x,y)),hi=v.reduce((x,y)=>Math.max(x,y)),w=(hi-lo)*.1;tally(T.clean,one(a,{o:6,l:lo-w,u:hi+w}).res.occurrence.st);
   const z=shuffle(v).slice(0,300),sdv=E.sd(z);tally(T.still,one(z,{cut:150}).res.stability.st);tally(T.moved,one(z.map((x,i)=>i>=150?x+sdv:x),{cut:150}).res.stability.st);
   const c0=Math.floor((v.length-400)*rnd()),sg=surrogate(v.slice(c0,c0+400));tally(T.memory,one(sg,{cut:200}).res.stability.st)}
  const show2=t=>`contradiction ${pct(t.bad,t.n)}%, worth checking ${pct(t.check,t.n)}% (n ${t.n})`;
  console.log(`\n${name}: ${T.sensors} sensors (${half})`);console.log('  honest rating      ',show2(T.honest));console.log('  no defects at all  ',show2(T.clean));console.log('  rosy rating of 3   ',show2(T.rosy));console.log('  estimate within 1  ',pct(T.rating.within1,T.rating.n)+'%');console.log('  nothing changed    ',show2(T.still));console.log('  moved by 1 sigma   ',show2(T.moved));console.log('  slow wander, no change',show2(T.memory));R.sensors[name]=T}
 fs.writeFileSync(path.join(__dirname,`results-${process.argv[4]||(half==='test'?'after':half)}.json`),JSON.stringify(R,null,1))})();
