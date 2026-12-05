// In-memory Firebase Realtime Database (REST) mock for Playwright tests.
// Usage: await ctx.route(/firebasedatabase\.app/, FB(store));  store is a plain object shared between pages.
// Supports GET, PUT, PATCH (multi-path keys), POST (push) and DELETE on /<path>.json. null deletes.
function clone(v){return v===undefined?null:JSON.parse(JSON.stringify(v))}
function prune(v){if(v&&typeof v==='object'){for(const k of Object.keys(v)){v[k]=prune(v[k]);if(v[k]===null)delete v[k]}return Object.keys(v).length?v:null}return v===undefined?null:v}
function parts(p){return p.split('/').filter(Boolean).map(decodeURIComponent)}
function get(store,ps){let o=store;for(const k of ps){if(!o||typeof o!=='object'||!(k in o))return null;o=o[k]}return clone(o)}
function set(store,ps,v){if(!ps.length){for(const k of Object.keys(store))delete store[k];if(v&&typeof v==='object')Object.assign(store,clone(v));return}
 let o=store;for(let i=0;i<ps.length-1;i++){const k=ps[i];if(!o[k]||typeof o[k]!=='object')o[k]={};o=o[k]}
 const last=ps[ps.length-1];const c=prune(clone(v));if(c===null)delete o[last];else o[last]=c;prune(store)}
let pushN=0;
module.exports=function FB(store){return async route=>{
 const req=route.request(),u=new URL(req.url()),m=req.method();
 const ps=parts(u.pathname.replace(/\.json$/,''));
 let body=null;try{body=req.postData()?JSON.parse(req.postData()):null}catch(e){body=null}
 const hdr={'access-control-allow-origin':'*','access-control-allow-methods':'GET,PUT,PATCH,POST,DELETE,OPTIONS','access-control-allow-headers':'*','content-type':'application/json'};
 if(m==='OPTIONS')return route.fulfill({status:204,headers:hdr,body:''});
 let out=null;
 if(m==='GET'){out=get(store,ps);if(u.searchParams.get('shallow')==='true'&&out&&typeof out==='object'){const s={};Object.keys(out).forEach(k=>s[k]=true);out=s}}
 else if(m==='PUT'){set(store,ps,body);out=body}
 else if(m==='PATCH'){for(const k of Object.keys(body||{}))set(store,ps.concat(parts(k)),body[k]);out=body}
 else if(m==='POST'){const name='-mock'+(++pushN).toString().padStart(6,'0');set(store,ps.concat([name]),body);out={name}}
 else if(m==='DELETE'){set(store,ps,null);out=null}
 return route.fulfill({status:200,headers:hdr,body:JSON.stringify(out)});
}};
