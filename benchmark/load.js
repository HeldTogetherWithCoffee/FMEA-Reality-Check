// Downloads each public dataset once, from its original publisher, and turns it into plain rows.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),DIR=path.join(__dirname,'data');
const NIST='https://www.itl.nist.gov/div898/',SRC={
 furnace:NIST+'handbook/datasets/FURNACE.DAT',machine:NIST+'handbook/datasets/MACHINE.DAT',mass:NIST+'handbook/datasets/MASS.DAT',
 gage:'https://support.minitab.com/en-us/datasets/media/generated-content/datasets/GageData.MWX',
 rings:'https://cran.r-project.org/src/contrib/qcc_2.7.tar.gz',
 secom:'https://archive.ics.uci.edu/static/public/179/secom.zip',
 mining:'https://www.kaggle.com/api/v1/datasets/download/edumagalhaes/quality-prediction-in-a-mining-process'};
for(const n of['Lew','Lottery','Mavro','Michelso','PiDigits','NumAcc1','NumAcc2','NumAcc3','NumAcc4'])SRC[n]=NIST+'strd/univ/data/'+n+'.dat';
async function raw(k){fs.mkdirSync(DIR,{recursive:true});const f=path.join(DIR,k+path.extname(SRC[k]).toLowerCase());if(!fs.existsSync(f)){console.log('downloading',SRC[k]);let r;for(const u of[SRC[k],SRC[k].replace('src/contrib/','src/contrib/Archive/qcc/')]){r=await fetch(u);if(r.ok)break}if(!r.ok)throw Error(k+': '+r.status);fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()))}return fs.readFileSync(f)}
function unzip(b){const out={};let e=b.length-22;while(b.readUInt32LE(e)!==0x06054b50)e--;let p=b.readUInt32LE(e+16);for(let n=b.readUInt16LE(e+10);n--;){const m=b.readUInt16LE(p+10),z=b.readUInt32LE(p+20),l=b.readUInt16LE(p+28),name=b.toString('utf8',p+46,p+46+l),o=b.readUInt32LE(p+42),s=o+30+b.readUInt16LE(o+26)+b.readUInt16LE(o+28);out[name]=()=>m?zlib.inflateRawSync(b.subarray(s,s+z)):b.subarray(s,s+z);p+=46+l+b.readUInt16LE(p+30)+b.readUInt16LE(p+32)}return out}
function untar(b,want){for(let p=0;p<b.length;){const n=b.toString('latin1',p,p+100).replace(/\0.*/s,''),z=parseInt(b.toString('latin1',p+124,p+136),8)||0;if(n.endsWith(want))return b.subarray(p+512,p+512+z);p+=512+Math.ceil(z/512)*512}}
const table=(b,skip)=>b.toString('latin1').split(/\r?\n/).slice(skip).map(l=>l.trim().split(/\s+/).map(Number)).filter(r=>r.length>1&&r.every(x=>!isNaN(x)));
const L={
 async strd(n){const l=(await raw(n)).toString('latin1').split(/\r?\n/),cert=t=>+l.find(x=>x.includes(t)).split(':')[1].trim().split(/\s+/)[0],i=l.findIndex(x=>/^-{5,}/.test(x));return{mean:cert('Sample Mean'),sd:cert('Sample Standard Deviation'),y:l.slice(i+1).filter(x=>x.trim()).map(Number)}},
 async furnace(){return table(await raw('furnace'),25).map(r=>r[3])},
 async machine(){return table(await raw('machine'),25).map(r=>({machine:r[0],v:r[4]}))},
 async mass(){return table(await raw('mass'),25).map(r=>({year:1900+r[0],v:r[2]}))},
 async gage(){const z=unzip(await raw('gage')),c=JSON.parse(z[Object.keys(z).find(k=>k.endsWith('sheet.json'))]()).Data.Columns.map(x=>x.WorksheetVarBody.VarData.VarDataBody);return c[2].NumericData.map((v,i)=>({part:String(c[0].NumericData[i]),op:c[1].TextData[i],value:v}))},
 async rings(){const t=untar(zlib.gunzipSync(await raw('rings')),'data/pistonrings.txt.gz');return zlib.gunzipSync(t).toString().trim().split(/\r?\n/).slice(1).map(l=>l.trim().split(/\s+/)).map(r=>({v:+r[0],sample:+r[1],trial:r[2]==='TRUE'}))},
 async secom(){const z=unzip(await raw('secom')),rows=z['secom.data']().toString().trim().split(/\r?\n/).map(l=>l.trim().split(/\s+/).map(Number)),t=z['secom_labels.data']().toString().trim().split(/\r?\n/).map(l=>{const m=/(\d+)\/(\d+)\/(\d+) (\d+):(\d+)/.exec(l);return Date.UTC(m[3],m[2]-1,m[1],m[4],m[5])});
  const ix=t.map((_,i)=>i).sort((a,b)=>t[a]-t[b]||a-b);return rows[0].map((_,c)=>({name:'SECOM sensor '+(c+1),pts:ix.map(i=>({t:t[i],v:rows[i][c]})).filter(p=>!isNaN(p.v))}))},
 async mining(){const z=unzip(await raw('mining')),s=Object.values(z)[0]().toString().split(/\r?\n/),q=l=>l.replace(/"(\d+),(\d+)"/g,'$1.$2').split(','),head=q(s[0]),out=head.slice(1).map(n=>({name:'Flotation '+n,pts:[]}));let last='';
  for(let i=1;i<s.length;i++){if(!s[i]||s[i].slice(0,13)===last)continue;last=s[i].slice(0,13);const r=q(s[i]),t=Date.parse(r[0].replace(' ','T')+'Z');out.forEach((o,c)=>{const v=+r[c+1];if(!isNaN(v))o.pts.push({t,v})})}return out}};
module.exports={L,SRC};
