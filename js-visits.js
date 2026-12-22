// Small visit counter in the footer. Counts once per browser tab session.
(async()=>{
const host=document.querySelector('footer .wrap, .bf');
if(!host||!window.FIREBASE)return;
const {apiKey,projectId}=window.FIREBASE;
const docs=`projects/${projectId}/databases/(default)/documents`,name=docs+'/stats/visits',api='https://firestore.googleapis.com/v1/';
let counted=false;try{counted=sessionStorage.getItem('z5visit')==='1'}catch(e){}
try{
const r=counted?await fetch(`${api}${name}?key=${apiKey}`):await fetch(`${api}${docs}:commit?key=${apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:[{update:{name,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:[{fieldPath:'count',increment:{integerValue:'1'}}]}]})});
if(!r.ok)return;
const d=await r.json(),n=Number(counted?d.fields.count.integerValue:d.writeResults[0].transformResults[0].integerValue);
try{sessionStorage.setItem('z5visit','1')}catch(e){}
const p=document.createElement('p');
p.textContent=n.toLocaleString('en-IN')+(n===1?' visit':' visits');
p.style.cssText='margin:16px 0 0;text-align:center;font-size:11px;opacity:.65';
host.append(p);
}catch(e){}
})();
