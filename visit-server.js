// Forwards a visit from js-visitor-log.js to your private Telegram chat.
// Contains your bot token: keep the GitHub repository private.
const KEYS=['ts','page','referrer','deviceType','model','platform','language','screen','pixelRatio','connection','batteryLevel','batteryCharging','ip','city','region','country','isp','lat','lon','userAgent'];

module.exports=async(req,res)=>{
const done=code=>{res.statusCode=code;res.end()};
if(req.method!=='POST')return done(405);
let from='';try{from=new URL(req.headers.origin).host}catch(e){}
if(from!==req.headers.host)return done(403);
const token='8911926411:AAGqbbNCDVPW9Aced5emMZ-JDUnasuHNoz4',chat='-1004483020266';
try{
const d=typeof req.body==='string'?JSON.parse(req.body):req.body;
const lines=KEYS.filter(k=>d[k]!=null&&d[k]!=='').map(k=>k+': '+String(d[k]).slice(0,300));
if(!lines.length)return done(400);
const r=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text:('New visit\n'+lines.join('\n')).slice(0,4000),link_preview_options:{is_disabled:true}})});
done(r.ok?204:502);
}catch(e){done(400)}
};
