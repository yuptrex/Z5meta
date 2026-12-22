const R=require('./blog-render'),C=require('./js-firebase-config');
async function get(path){if(C.apiKey.startsWith('PASTE'))return null;const r=await fetch(`https://firestore.googleapis.com/v1/projects/${C.projectId}/databases/(default)/documents/${path}${path.includes('?')?'&':'?'}key=${C.apiKey}`);if(r.status===404)return null;if(!r.ok)throw Error('Firestore '+r.status);return r.json()}
const post=d=>JSON.parse(d.fields.json.stringValue);
async function posts(){const out=[];let t='';do{const j=await get('posts?pageSize=300'+(t&&'&pageToken='+t))||{};out.push(...(j.documents||[]).map(post));t=j.nextPageToken||''}while(t);return out.sort((a,b)=>b.published.localeCompare(a.published))}
module.exports=async(req,res)=>{const q=req.query||{},html='text/html; charset=utf-8';
const send=(code,type,body,cache='public, s-maxage=60')=>{res.statusCode=code;res.setHeader('Content-Type',type);res.setHeader('Cache-Control',code===200?cache:'no-store');res.end(body)};
const missing=()=>send(404,html,'<h1>Not found</h1><a href="/blog/">Back to the blog</a>');
try{
if(q.img){const d=/^blog-img-[a-z0-9-]+\.jpg$/.test(q.img)&&await get('images/'+q.img);return d?send(200,'image/jpeg',Buffer.from(d.fields.data.bytesValue,'base64'),'public, max-age=86400, s-maxage=86400'):missing()}
if(q.slug){const d=/^[a-z0-9-]+$/.test(q.slug)&&await get('posts/'+q.slug);return d?send(200,html,R.article(post(d))):missing()}
const list=await posts();
if(q.map){const empty=list.length?'':`<url><loc>${(process.env.SITE_URL||'https://z5meta.vercel.app')}/blog/</loc></url>`;return send(200,'application/xml',R.sitemap(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${empty}</urlset>`,list))}
send(200,html,R.index(list))}catch(e){send(503,'text/plain','The blog is temporarily unavailable.')}};
