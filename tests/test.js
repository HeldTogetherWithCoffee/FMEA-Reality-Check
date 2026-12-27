const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const src=html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const E=new Function(src+';return{parseCsv,num,parseDates,parseSpec,capability,occFrom,gageRR,stability,records,analyse,sampleTables,makeTab,findTable,tail,fP,DEFAULTS,norm}')();
const near=(a,b,t,m)=>assert(Math.abs(a-b)<=t,`${m}: got ${a}, expected ${b}`);
// AIAG MSA reference study (10 parts, 3 appraisers, 3 trials); published ANOVA: GRR .30237, PV 1.04233, 27.86%, ndc 4
const A=`.29 -.56 1.34 .47 -.80 .02 .59 -.31 2.26 -1.36|.41 -.68 1.17 .50 -.92 -.11 .75 -.20 1.99 -1.25|.64 -.58 1.27 .64 -.84 -.21 .66 -.17 2.01 -1.31|.08 -.47 1.19 .01 -.56 -.20 .47 -.63 1.80 -1.68|.25 -1.22 .94 1.03 -1.20 .22 .55 .08 2.12 -1.62|.07 -.68 1.34 .20 -1.28 .06 .83 -.34 2.19 -1.50|.04 -1.38 .88 .14 -1.46 -.29 .02 -.46 1.77 -1.49|-.11 -1.13 1.09 .20 -1.07 -.67 .01 -.56 1.45 -1.77|-.15 -.96 .67 .11 -1.45 -.49 .21 -.49 1.87 -2.16`.split('|').map(l=>l.split(' ').map(Number));
const g=E.gageRR(A.flatMap((r,i)=>r.map((value,p)=>({part:'p'+p,op:'o'+(i/3|0),value}))),8);
console.log('AIAG',g);near(g.grr,.30237,1e-4,'GRR');near(g.part,1.04233,1e-4,'PV');near(g.sv,27.86,.02,'%GRR');assert.equal(g.ndc,4);
near(E.tail(3)*1e6,1349.898,.01,'3 sigma');near(E.tail(1.96),.0249979,1e-6,'z');near(E.fP(4.9646,1,10),.05,1e-4,'F(1,10)');near(E.fP(2.7109,5,20),.05,1e-4,'F(5,20)');
const c=E.capability([1,2,3,4,5],0,6);near(c.s,1.581139,1e-5,'sd');near(c.ppk,3/(3*1.581139),1e-5,'ppk');near(c.cpk,3/(3/1.128),1e-5,'cpk');
assert(isNaN(E.num('25,003')));assert.equal(E.num('25,003',true),25.003);assert.equal(E.num('25,01'),25.01);assert.equal(E.num('1,234.5'),1234.5);assert(isNaN(E.num('12 mm')));
const d=(a,o='dmy')=>E.parseDates(a,o).map(t=>isNaN(t)?null:new Date(t).toISOString().slice(0,16));
assert.deepEqual(d(['03/04/2026']),['2026-04-03T00:00']);assert.deepEqual(d(['03/04/2026','03/25/2026']),['2026-03-04T00:00','2026-03-25T00:00']);assert.deepEqual(d(['46244','31/02/2026','2026-08-10 14:30']),['2026-08-10T00:00',null,'2026-08-10T14:30']);
const sp=(s,l,u)=>{const r=E.parseSpec(s);[l,u].forEach((x,i)=>isNaN(x)?assert(isNaN(r[i]),s):near(r[i],x,1e-9,s))};
sp('25.00 ± 0.02 mm',24.98,25.02);sp('25 +/- 0.1',24.9,25.1);sp('3.95 - 4.05',3.95,4.05);sp('Ra max 1.6',NaN,1.6);sp('≥ 40',40,NaN);
assert.deepEqual(E.parseCsv('a;b\r\n"x;1";"q""z"\r\n'),{rows:[['a','b'],['x;1','q"z']],comma:true});
const m=E.findTable([['ACME PFMEA'],['Process Step','Potential Failure Mode','Sev','Current Controls Detection','Occ','Det','Sev']],'fmea');assert.equal(m.row,1);assert.equal(m.map.d,5);assert.equal(m.map.s,2);
// sample end to end
const S=E.sampleTables(),D={};for(const k in S)D[k]=E.records(E.makeTab(S[k],k),k,E.DEFAULTS).out;
const R=E.analyse(D,E.DEFAULTS);
R.rows.forEach(r=>console.log(r.f.mode.padEnd(30),Object.entries(r.res).map(([k,v])=>k+':'+v.st+' ('+v.why+')').join(' | '),r.cap?`ppk ${r.cap.ppk.toFixed(2)} cpk ${r.cap.cpk.toFixed(2)}`:''));
console.log(R.findings.map(f=>f.st+' '+f.title));
// false alarms: 2000 stable, capable, correctly rated processes
let bad=0,chk=0,s=7;const u=()=>(s=s*48271%2147483647)/2147483647,n=()=>Math.sqrt(-2*Math.log(u()))*Math.cos(2*Math.PI*u());
for(let i=0;i<2000;i++){const data=Array.from({length:120},(_,j)=>({char:'x',v:n(),t:j*864e5,i:j}));const r=E.analyse({fmea:[{key:'a',step:'',mode:'m',char:'x',s:5,o:3,d:5,reviewed:78*864e5}],plan:[{step:'',char:'x',lsl:-4.42,usl:4.42,reaction:'y'}],data},E.DEFAULTS);bad+=r.findings.filter(f=>f.st==='bad').length;chk+=r.findings.filter(f=>f.st==='check').length}
console.log('false contradictions per 2000:',bad,' false checks:',chk);assert(bad<40);
if(process.argv[2]==='write')for(const k in S)fs.writeFileSync(path.join(__dirname,'../examples',{fmea:'pfmea',plan:'control-plan',data:'measurements',gage:'gauge-study'}[k]+'.csv'),S[k].map(r=>r.map(c=>/[",]/.test(c)?`"${c}"`:c).join(',')).join('\r\n')+'\r\n');
// PDF report: every page, object offset and finding is present, for the sample and for awkward input
const pdfSrc=html.match(/<script id="report">([\s\S]*?)<\/script>/)[1];
const {makeReport,pdfDoc}=new Function(src+pdfSrc+';return{makeReport,pdfDoc}')();
const zlib=require('zlib'),readPdf=u=>{const b=Buffer.from(u),t=b.toString('latin1'),at=+t.match(/startxref\n(\d+)/)[1];assert.equal(t.slice(at,at+4),'xref');
 t.slice(at).split('\n').filter(l=>/ 00000 n/.test(l)).forEach((l,i)=>assert(t.slice(+l.slice(0,10)).startsWith(`${i+1} 0 obj`),'object offset '+(i+1)));
 let text='';for(const m of t.matchAll(/Length (\d+)>>stream\n/g)){const p=m.index+m[0].length,c=zlib.inflateSync(b.subarray(p,p+ +m[1])).toString('latin1');for(const h of c.matchAll(/<([0-9a-f]+)> Tj/g))text+=Buffer.from(h[1],'hex').toString('latin1')+'\n'}
 return{pages:+t.match(/Count (\d+)/)[1],text}};
// Lopsided, clean readings must not be called out of spec; repeated readings must not count as new evidence
{let s=7;const u=()=>(s=s*16807%2147483647)/2147483647,g=()=>Math.sqrt(-2*Math.log(u()))*Math.cos(2*Math.PI*u()),x=Array.from({length:300},()=>Math.exp(g()*.6)),c=E.capability(x,NaN,9);
 assert.equal(c.how,'bent');assert(c.normalPpm<c.ppm);assert(E.capability(x.map(()=>g()),-9,9).how==='normal');
 let v=0,bad=0;for(let k=0;k<200;k++){const p=Array.from({length:200},(_,i)=>({t:i*864e5,v:v=.9*v+g()})),q=E.stability(p,99*864e5);if(Math.abs(q.shift)>=.5&&Math.abs(q.tr)>=3)bad++}console.log('wandering but unchanged, called a shift:',bad,'of 200');assert(bad<40)}
// Built-in demos on real NIST readings give the story they are described with
{const {DEMOS}=new Function(src+';return{DEMOS}')(),run=id=>{const T=DEMOS.find(d=>d.id===id).tables(),X={};for(const k in T){const r=E.records(E.makeTab(T[k],k),k,E.DEFAULTS);assert.equal(r.warn.length,0,id+' '+k+' '+r.warn);X[k]=r.out}return E.analyse(X,E.DEFAULTS)};
 const show=(id,A)=>console.log('demo',id,A.rows.map(r=>[r.est,...Object.entries(r.res).map(([k,v])=>k+':'+v.st+' '+v.why)].join(' | ')));
 const p=run('pins'),f=run('film'),k=run('kilogram');show('pins',p);show('film',f);show('kilogram',k);
 assert.deepEqual(p.rows.map(r=>r.cap.out),[0,10,10]);assert.equal(p.rows[1].res.occurrence.st,'bad');assert.equal(p.rows[2].res.occurrence.st,'bad');
 assert.equal(f.rows[0].cap.ppk.toFixed(3),'1.273');assert.equal(f.findings.length,0);assert.equal(k.rows[0].res.stability.st,'bad')}
const pdfTests=(async()=>{
 const A=E.analyse(D,E.DEFAULTS),key=A.findings[0].key,opt={set:E.DEFAULTS,files:['a.csv'],date:'1 January 2026'};
 const p=readPdf(await makeReport({...opt,A,notes:{[key]:'Check the insert log'}}));for(const w of ['Check the insert log','Limits used','4','Contradiction','Page 1 of '+p.pages])assert(p.text.includes(w),w);
 for(const f of A.findings)assert(p.text.replace(/\n/g,' ').includes(f.title.split(' ').slice(0,3).join(' ')),f.title);
 const many={fmea:Array.from({length:60},(_,i)=>({...D.fmea[i%7],key:'k'+i,mode:'Größe '+i+' '+'verylongword'.repeat(i%9)})),plan:D.plan,data:D.data,gage:D.gage},M=E.analyse(many,E.DEFAULTS),q=readPdf(await makeReport({...opt,A:M}));
 assert(q.pages>10&&q.text.includes('Größe 59'));
 const w=pdfDoc();assert(w.wrap('verylongword'.repeat(20),100,9).every(l=>w.width(l,9)<=100));assert.equal(w.wrap('verylongword'.repeat(20),100,9).join(''),'verylongword'.repeat(20));
 console.log('PDF pages',p.pages,'and',q.pages)})();
pdfTests.then(()=>console.log('ALL PASS'),e=>{console.error(e);process.exit(1)});
