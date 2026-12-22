// Visitor logger: sends one visit per browser session to /visit, which forwards it to Telegram.
(async()=>{
try{
if(sessionStorage.getItem('z5vlog')==='1')return;
}catch(e){}
const ua=navigator.userAgent||'';
const isMobileUA=/Mobi|Android|iPhone|iPod/.test(ua);
const isTabletUA=/iPad|Tablet/.test(ua)||(navigator.maxTouchPoints>1&&/Macintosh/.test(ua));
const deviceType=isTabletUA?'tablet':(isMobileUA?'mobile':'desktop');

const data={
ts:new Date().toISOString(),
page:location.pathname,
referrer:document.referrer||null,
userAgent:ua,
deviceType:deviceType,
platform:navigator.platform||null,
language:navigator.language||null,
screen:screen.width+'x'+screen.height,
pixelRatio:window.devicePixelRatio||1,
connection:(navigator.connection&&navigator.connection.effectiveType)||null,
model:null,
batteryLevel:null,
batteryCharging:null,
ip:null,city:null,region:null,country:null,isp:null,lat:null,lon:null
};

// Real device model: only exposed via UA-Client-Hints, and only in Chromium browsers.
// Firefox and Safari never return a model here — this will stay null for those visitors.
try{
if(navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues){
const hv=await navigator.userAgentData.getHighEntropyValues(['model']);
data.model=hv.model||null;
}
}catch(e){}

// Battery %: removed from Firefox and Safari entirely (fingerprinting concerns).
// Mostly only reports for Android Chrome visitors.
try{
if(navigator.getBattery){
const b=await navigator.getBattery();
data.batteryLevel=Math.round(b.level*100);
data.batteryCharging=b.charging;
}
}catch(e){}

// IP + approximate (city-level) location via a free, keyless lookup.
// No permission prompt, unlike navigator.geolocation — but it's rate-limited (~1k req/day on ipapi.co)
// and fails silently if ad-blockers or the user's own network block it.
try{
const r=await fetch('https://ipapi.co/json/');
if(r.ok){
const g=await r.json();
data.ip=g.ip||null;
data.city=g.city||null;
data.region=g.region||null;
data.country=g.country_name||null;
data.isp=g.org||null;
data.lat=g.latitude||null;
data.lon=g.longitude||null;
}
}catch(e){}

try{
const r=await fetch('/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true});
if(r.ok)sessionStorage.setItem('z5vlog','1');
}catch(e){}
})();
