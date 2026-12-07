import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const target = document.querySelector('#projects-grid');
const dialog = document.createElement('dialog');
dialog.className = 'project-modal';
dialog.setAttribute('aria-labelledby','project-modal-title');
dialog.innerHTML = '<div class="pm-header"><h2 id="project-modal-title"></h2><button type="button" class="pm-close" aria-label="Close project">×</button></div><div class="pm-body"></div>';
document.body.append(dialog);
const style = document.createElement('style');
style.textContent = `
.project-modal{position:fixed;inset:0;margin:auto;padding:0;border:1px solid #e2e8f0;border-radius:18px;background:white;color:var(--navy,#0f172a);width:min(960px,calc(100% - 32px));max-width:none;max-height:88vh;max-height:88dvh;overflow:auto;box-shadow:0 24px 80px #0f172a55;overscroll-behavior:contain}
.project-modal::backdrop{background:rgba(15,23,42,.68)}
.pm-header{position:sticky;top:0;z-index:1;background:white;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 28px;border-bottom:1px solid #e2e8f0}
.pm-header h2{font-size:clamp(19px,3vw,28px);line-height:1.25;margin:0}
.pm-close{flex:none;width:40px;height:40px;border:0;border-radius:10px;background:#f1f5f9;color:#0f172a;font-size:28px;cursor:pointer}
.pm-body{padding:24px 28px 32px;line-height:1.7}
.pm-body p{white-space:pre-wrap;margin:0 0 20px;color:#475569}
.pm-body strong{display:block;background:#eff6ff;color:#1d4ed8;padding:14px;border-radius:10px;margin-bottom:24px;white-space:pre-wrap}
.pm-images{display:grid;gap:18px;margin-top:16px}
.pm-images img{display:block;width:100%;height:auto;object-fit:contain;border:1px solid #e2e8f0;border-radius:10px}
.pm-open{margin-top:14px;align-self:flex-start;border:0;cursor:pointer;font-family:inherit}
@media(max-width:600px){.pm-header,.pm-body{padding:16px}.project-modal{width:calc(100% - 20px);max-height:94dvh}}
`;
style.textContent += '.pm-section{margin:0 0 24px;padding:18px 20px;border:1px solid #e2e8f0;border-radius:12px}.pm-section h3{font-size:18px;color:#0f172a;margin:0 0 10px}.pm-section p,.pm-section strong{margin:0}.pm-meta{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}.pm-meta span{background:#eff6ff;color:#1d4ed8;border-radius:8px;padding:6px 12px;font-size:13px;font-weight:600}.pm-section .pm-meta{margin:0}';
document.head.append(style);

const viewer=document.createElement('dialog');
viewer.className='pv';
viewer.setAttribute('aria-label','Full image');
viewer.innerHTML='<div class="pvbar"><button data-a="prev">‹ Previous</button><span></span><button data-a="next">Next ›</button><button data-a="zoom">Zoom +</button><button data-a="out">Zoom −</button><a target="_blank" rel="noopener">Original</a><button data-a="close" aria-label="Close image">×</button></div><div class="pvstage"><img alt="Project screenshot"></div>';
document.body.append(viewer);
style.textContent += '.pm-images img{cursor:zoom-in}.pv{position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;background:#0f172a;color:white}.pv[open]{display:flex;flex-direction:column}.pv::backdrop{background:#0f172a}.pvbar{display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;padding:12px;background:#1e293b}.pvbar button,.pvbar a{background:#334155;color:white;border:1px solid #64748b;border-radius:8px;padding:9px;font:inherit;cursor:pointer}.pvstage{flex:1;min-height:0;overflow:auto;display:grid;place-items:center}.pvstage img{max-width:100%;max-height:calc(100dvh - 110px);object-fit:contain;cursor:zoom-in}.pvstage.zoomed{display:block}.pvstage.zoomed img{max-width:none;max-height:none;cursor:zoom-out}';
let pics=[],idx=0,zoom=1,origin;
const stage=viewer.querySelector('.pvstage'), photo=stage.querySelector('img');
function scale(){stage.classList.toggle('zoomed',zoom>1);photo.style.width=zoom>1?Math.round(Math.min(photo.naturalWidth||stage.clientWidth,stage.clientWidth)*zoom)+'px':'';photo.style.height='auto';}
function show(i){idx=(i+pics.length)%pics.length;zoom=1;scale();photo.src=pics[idx];viewer.querySelector('a').href=photo.src;viewer.querySelector('span').textContent=(idx+1)+' / '+pics.length;stage.scrollTop=stage.scrollLeft=0;}
function openPic(img){const all=[...dialog.querySelectorAll('.pm-images img')];pics=all.map(x=>x.src);origin=img;show(all.indexOf(img));viewer.showModal();}
dialog.addEventListener('click',e=>{if(e.target.matches('.pm-images img'))openPic(e.target);});
dialog.addEventListener('keydown',e=>{if(e.target.matches('.pm-images img')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPic(e.target);}});
viewer.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='close')viewer.close();if(a==='prev')show(idx-1);if(a==='next')show(idx+1);if(a==='zoom'){zoom=Math.min(4,zoom+.5);scale();}if(a==='out'){zoom=Math.max(1,zoom-.5);scale();}});
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(idx-1);}if(e.key==='ArrowRight'){e.preventDefault();show(idx+1);}});
viewer.addEventListener('close',()=>origin?.focus({preventScroll:true}));
photo.addEventListener('load',scale);
photo.addEventListener('click',()=>{zoom=zoom>1?1:2;scale();});

let opener, previousOverflow;
dialog.querySelector('.pm-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow||'';opener?.focus({preventScroll:true});});
function openProject(p,button){
  if(dialog.open)return;
  opener=button;
  dialog.querySelector('h2').textContent=p.title||'Project details';
  const images=[...new Set([p.cover_url,...(Array.isArray(p.gallery)?p.gallery:[])].filter(Boolean))];
  const section=(label,value)=>String(value??'').trim()?'<section class="pm-section"><h3>'+label+'</h3><p>'+esc(value)+'</p></section>':'';
  const meta=[p.company,p.category,[p.start_date,p.end_date].filter(Boolean).join(' – ')].filter(Boolean);
  const skills=Array.isArray(p.skills)?p.skills:[];
  dialog.querySelector('.pm-body').innerHTML=
    (meta.length?'<div class="pm-meta">'+meta.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>':'')+
    section('Project overview',p.description)+section('Problem / Challenge',p.problem)+section('Solution / Approach',p.solution)+section('Results & Impact',p.results)+
    (p.metrics?'<section class="pm-section"><h3>Key achievements & metrics</h3><strong>'+esc(p.metrics)+'</strong></section>':'')+
    (skills.length?'<section class="pm-section"><h3>Skills & Technologies</h3><div class="pm-meta">'+skills.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div></section>':'')+
    (images.length?'<section class="pm-section"><h3>Project gallery</h3><p>Click any image to view it full screen.</p><div class="pm-images">'+images.map((u,i)=>'<img src="'+esc(u)+'" alt="'+esc(p.title)+' — image '+(i+1)+'">').join('')+'</div></section>':'');
  dialog.querySelectorAll('.pm-images img').forEach(img=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('title','Click to view full image');});
  previousOverflow=document.body.style.overflow;
  dialog.showModal();
  document.body.style.overflow='hidden';
  dialog.scrollTop=0;
  dialog.querySelector('.pm-close').focus({preventScroll:true});
}
if(target){
 const {data,error}=await supabase.from('projects').select('*').eq('published',true).order('featured',{ascending:false}).order('sort_order').order('created_at',{ascending:false});
 if(error){console.error('Portfolio projects failed to load:',error);target.innerHTML='<p>Projects are temporarily unavailable.</p>';}
 else{
 const projects=data||[];
 const controls=document.querySelector('#project-controls');
 const search=controls.querySelector('input'), category=controls.querySelector('select'), featured=controls.querySelector('button'), count=controls.querySelector('output');
 const categories=[...new Set(projects.map(p=>p.category).filter(Boolean))].sort();
 categories.forEach(c=>category.add(new Option(c,c)));
 let onlyFeatured=false;
 function render(){
 const query=search.value.trim().toLowerCase();
 const filtered=projects.map((p,i)=>({p,i})).filter(({p})=>(!onlyFeatured||p.featured)&&(!category.value||p.category===category.value)&&(!query||[p.title,p.description,p.company,p.category,...(Array.isArray(p.skills)?p.skills:[])].join(' ').toLowerCase().includes(query)));
 count.textContent=filtered.length+' of '+projects.length+' projects';
 target.innerHTML=filtered.map(({p,i})=>{
 const cover=p.cover_url||(Array.isArray(p.gallery)?p.gallery[0]:'');
 const img=cover?'<img loading="lazy" class="project-cover" src="'+esc(cover)+'" alt="'+esc(p.title)+'">':'';
 const metric=p.metrics?'<strong>'+esc(p.metrics)+'</strong>':'';
 return '<article class="project cms-project">'+img+'<div class="project-kicker">'+esc(p.category||'Case study')+(p.featured?' · Featured':'')+'</div><h3>'+esc(p.title)+'</h3><p class="project-company">'+esc(p.company||'')+'</p><p class="project-summary">'+esc(p.description||'')+'</p>'+metric+'<button type="button" class="button secondary pm-open" data-project="'+i+'">Explore case study →</button></article>';
 }).join('')||'<p>No matching projects. Try another search or category.</p>';
 }
 search.addEventListener('input',render);category.addEventListener('change',render);featured.addEventListener('click',()=>{onlyFeatured=!onlyFeatured;featured.setAttribute('aria-pressed',String(onlyFeatured));render();});render();
 target.addEventListener('click',e=>{const button=e.target.closest('.pm-open');if(button)openProject(projects[Number(button.dataset.project)],button);});
 }
}
function esc(s=''){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
