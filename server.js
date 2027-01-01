const express = require('express');
const session = require('express-session');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const app = express();
const file = path.join(__dirname, 'data', 'portfolio.json');
const port = process.env.PORT || 3000;
const password = process.env.ADMIN_PASSWORD;
if (!password) { console.error('Set ADMIN_PASSWORD before starting the server.'); process.exit(1); }
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({limit:'32kb'}));
app.use(session({secret:process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:3600000}}));
app.use(express.static(path.join(__dirname,'public'),{index:'index.html'}));
app.get('/admin',(req,res)=>res.sendFile(path.join(__dirname,'public','admin.html')));
const read = async()=>JSON.parse(await fs.readFile(file,'utf8'));
let queue=Promise.resolve();
function modify(fn){const job=queue.then(async()=>{const data=await read();const result=fn(data);const tmp=file+'.tmp';await fs.writeFile(tmp,JSON.stringify(data,null,2));await fs.rename(tmp,file);return result;});queue=job.catch(()=>{});return job;}
const clean=(value,max=160)=>typeof value==='string'?value.trim().slice(0,max):'';
const validUrl=value=>!value || /^https:\/\//i.test(value);
const auth=(req,res,next)=>req.session.admin?next():res.status(401).json({error:'Please log in.'});
app.get('/api/auth', (req,res)=>res.json({authenticated:!!req.session.admin}));
app.post('/api/login',(req,res)=>{if(typeof req.body.password!=='string')return res.status(400).json({error:'Password required.'});const a=Buffer.from(req.body.password);const b=Buffer.from(password);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:'Incorrect password.'});req.session.regenerate(err=>{if(err)return res.status(500).json({error:'Login failed.'});req.session.admin=true;res.json({ok:true});});});
app.post('/api/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get('/api/profile',async(req,res,next)=>{try{res.json((await read()).profile)}catch(e){next(e)}});
app.get('/api/achievements',async(req,res,next)=>{try{res.json((await read()).achievements)}catch(e){next(e)}});
app.put('/api/profile',auth,async(req,res,next)=>{try{const keys=['name','title','bio','email','github','location'];const p={};for(const k of keys)p[k]=clean(req.body[k],k==='bio'?600:180);if(!p.name||!validUrl(p.github))return res.status(400).json({error:'Name required and GitHub must be an HTTPS URL.'});res.json(await modify(d=>(d.profile=p,p)))}catch(e){next(e)}});
for(const type of ['projects','skills']){
 app.get('/api/'+type,async(req,res,next)=>{try{res.json((await read())[type])}catch(e){next(e)}});
 const parse=body=>{const o=type==='projects'?{title:clean(body.title),description:clean(body.description,600),stack:clean(body.stack),link:clean(body.link,300)}:{name:clean(body.name),level:clean(body.level,60)};if(!(type==='projects'?o.title:o.name)|| (type==='projects'&&!validUrl(o.link)))return null;return o;};
 app.post('/api/'+type,auth,async(req,res,next)=>{try{const o=parse(req.body);if(!o)return res.status(400).json({error:'Check required fields and HTTPS link.'});res.status(201).json(await modify(d=>{const item={id:crypto.randomUUID(),...o};d[type].unshift(item);return item;}))}catch(e){next(e)}});
 app.put('/api/'+type+'/:id',auth,async(req,res,next)=>{try{const o=parse(req.body);if(!o)return res.status(400).json({error:'Check required fields and HTTPS link.'});const result=await modify(d=>{const i=d[type].findIndex(x=>x.id===req.params.id);if(i<0)return null;return d[type][i]={id:req.params.id,...o}});if(!result)return res.status(404).json({error:'Not found.'});res.json(result)}catch(e){next(e)}});
 app.delete('/api/'+type+'/:id',auth,async(req,res,next)=>{try{const found=await modify(d=>{const i=d[type].findIndex(x=>x.id===req.params.id);if(i<0)return false;d[type].splice(i,1);return true});res.status(found?200:404).json(found?{ok:true}:{error:'Not found.'})}catch(e){next(e)}});
}
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({error:'Server error. Please try again.'})});
app.listen(port,()=>console.log('Portfolio running at http://localhost:'+port));
