const crypto=require('crypto'),{AsyncLocalStorage}=require('async_hooks'),R=require('./blog-render');
const env=process.env,ctx=new AsyncLocalStorage(),USER='devz5meta',PASS='9d777b993a6ddb3c5d9c5d1aef9c9f00:a9ce5e1c013a2a27efd079b5a8c36d24dd49db35613b3fcb970840263506541dca5c08d723cc10974fb45e82159812d87898e18ca9a036dfcfb9efafd4a6b935';
const fail=(m,s=400)=>{throw Object.assign(new Error(m),{s})};
const same=(a,b)=>a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const repo=()=>env.VERCEL_GIT_REPO_OWNER&&`${env.VERCEL_GIT_REPO_OWNER}/${env.VERCEL_GIT_REPO_SLUG}`;
const cookie=(v,age)=>`z5t=${v}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${age}`;
async function gh(path,method='GET',body,raw){const r=await fetch(`https://api.github.com/repos/${repo()}${path&&'/'+path}`,{method,headers:{Authorization:`Bearer ${ctx.getStore()}`,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','User-Agent':'z5meta'},body:body&&JSON.stringify(body)});if(r.status===401)fail('GitHub rejected the token. Sign in again.',401);if(!r.ok)fail(`GitHub error ${r.status}. ${r.status===422?'Repository changed, try again.':'Check token and repository settings.'}`,502);return raw?r.text():r.json()}
const branch=()=>env.VERCEL_GIT_COMMIT_REF||'main';
const load=async()=>{const head=(await gh(`git/ref/heads/${branch()}`)).object.sha;return{head,posts:JSON.parse(await gh(`contents/blog-posts.json?ref=${head}`,'GET',null,true))}};
const types={jpg:'ffd8ff',png:'89504e47',webp:'52494646',gif:'47494638'};
const slugify=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70).replace(/-$/,'');
const str=(v,n)=>String(v??'').trim().slice(0,n);
function clean(b,old){const p={id:old?.id||crypto.randomUUID(),title:str(b.title,160),slug:str(b.slug,80),category:str(b.category,40)||'General',summary:str(b.summary,400),content:str(b.content,60000).replace(/\r/g,''),seoTitle:str(b.seoTitle,70),metaDescription:str(b.metaDescription,170),status:b.status==='published'?'published':'draft'};
if(!p.title)fail('Add a title.');if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug))fail('Slug can use lowercase letters, numbers and single hyphens.');
p.images=(Array.isArray(b.images)?b.images:[]).slice(0,20).map(i=>{if(!/^blog-img-[a-z0-9-]+\.(jpg|png|webp|gif)$/.test(i.path))fail('Invalid image path.');return{path:i.path,sha:/^[0-9a-f]{40}$/.test(i.sha)?i.sha:undefined,w:parseInt(i.w)||1200,h:parseInt(i.h)||800,alt:str(i.alt,200),caption:str(i.caption,300),description:str(i.description,1000)}});
if(p.images.some(i=>!i.alt))fail('Every image needs ALT text.');
if(p.status==='published'&&(!p.summary||!p.content||!p.images.length))fail('Publishing needs a description, content and a featured image.');
p.updated=new Date().toISOString();p.published=old?.published||(p.status==='published'?p.updated:undefined);return p}
async function commit(head,posts,prev,next){
const tree=[],put=(path,content)=>tree.push({path,mode:'100644',type:'blob',content}),del=path=>tree.push({path,mode:'100644',type:'blob',sha:null});
const live=posts.filter(p=>p.status==='published').sort((a,b)=>b.published.localeCompare(a.published));
if(next){for(const i of next.images){if(i.sha)tree.push({path:i.path,mode:'100644',type:'blob',sha:i.sha});delete i.sha}}
if(prev){const used=new Set(posts.flatMap(p=>p.images.map(i=>i.path)));for(const i of prev.images)if(!used.has(i.path))del(i.path);
if(prev.status==='published'&&!live.some(p=>p.slug===prev.slug))del(`post-${prev.slug}.html`)}
if(next?.status==='published')put(`post-${next.slug}.html`,R.article(next));
put('blog-posts.json',JSON.stringify(posts,null,1));put('blog.html',R.index(live));
put('sitemap.xml',R.sitemap(await gh(`contents/sitemap.xml?ref=${head}`,'GET',null,true),live));
const base=(await gh(`git/commits/${head}`)).tree.sha,t=await gh('git/trees','POST',{base_tree:base,tree}),c=await gh('git/commits','POST',{message:'Blog update',tree:t.sha,parents:[head]});
await gh(`git/refs/heads/${branch()}`,'PATCH',{sha:c.sha})}
const handler=async(req,res)=>{res.setHeader('Cache-Control','no-store');try{
if(req.method!=='POST')fail('Use POST.',405);
if(!/json/.test(req.headers['content-type']||'')||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host))fail('Request blocked.',403);
if(!repo())fail('In Vercel, turn on access to System Environment Variables, then redeploy.',500);
const b=req.body||{};
if(b.action==='login'){const[salt,hash]=PASS.split(':'),h=crypto.scryptSync(String(b.password||'').slice(0,200),salt,64).toString('hex');
if(!(same(h,hash)&&b.username===USER)){await new Promise(r=>setTimeout(r,1500));fail('Wrong username or password.',401)}
const t=String(b.token||'').trim();if(!/^\w{20,255}$/.test(t))fail('Paste your GitHub token.',401);
if(!(await ctx.run(t,()=>gh(''))).permissions?.push)fail('That token cannot write to this repository.',401);res.setHeader('Set-Cookie',cookie(t,604800));return res.status(200).json({ok:true})}
if(b.action==='logout'){res.setHeader('Set-Cookie',cookie('',0));return res.status(200).json({ok:true})}
if(!ctx.getStore()||!(await gh('')).permissions?.push)fail('Sign in to continue.',401);
if(b.action==='upload'){const buf=Buffer.from(String(b.data||''),'base64'),ext=Object.keys(types).find(k=>buf.toString('hex',0,4).startsWith(types[k]));
if(!ext||(ext==='webp'&&buf.toString('ascii',8,12)!=='WEBP'))fail('Only JPG, PNG, WebP or GIF images are allowed.');if(buf.length>3e6)fail('Each image must be under 3 MB.');
const name=`${slugify(b.name)||'z5meta-image'}-${crypto.createHash('sha256').update(buf).digest('hex').slice(0,8)}.${ext}`;
const blob=await gh('git/blobs','POST',{content:buf.toString('base64'),encoding:'base64'});return res.status(200).json({path:`blog-img-${name}`,sha:blob.sha})}
const{head,posts}=await load();
if(b.action==='list')return res.status(200).json({posts});
const i=posts.findIndex(p=>p.id===b.id),prev=posts[i];
if(b.action==='delete'){if(!prev)fail('Post not found.',404);posts.splice(i,1);await commit(head,posts,prev);return res.status(200).json({ok:true})}
if(b.action==='save'){const p=clean(b.post||{},prev),others=posts.filter(x=>x!==prev);
if(others.some(x=>x.slug===p.slug))fail('That slug is already used.');
const alts=others.flatMap(x=>x.images.map(m=>m.alt.toLowerCase()));for(const m of p.images){const a=m.alt.toLowerCase();if(alts.includes(a))fail(`ALT text must be unique: “${m.alt}”`);alts.push(a)}
if(prev)posts[i]=p;else posts.push(p);await commit(head,posts,prev,p);return res.status(200).json({ok:true,id:p.id})}
fail('Unknown action.')}catch(x){res.status(x.s||500).json({error:x.s?x.message:'Server error. Try again.'})}};
module.exports=(req,res)=>ctx.run(req.headers.cookie?.match(/z5t=(\w+)/)?.[1]||'',()=>handler(req,res));
