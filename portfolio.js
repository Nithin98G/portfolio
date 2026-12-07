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
document.head.append(style);
let opener, previousOverflow;
dialog.querySelector('.pm-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow||'';opener?.focus({preventScroll:true});});
function openProject(p,button){
  if(dialog.open)return;
  opener=button;
  dialog.querySelector('h2').textContent=p.title||'Project details';
  const images=[...new Set([p.cover_url,...(Array.isArray(p.gallery)?p.gallery:[])].filter(Boolean))];
  dialog.querySelector('.pm-body').innerHTML='<p>'+esc(p.description||'')+'</p>'+(p.metrics?'<strong>'+esc(p.metrics)+'</strong>':'')+(images.length?'<h3>Project gallery</h3><div class="pm-images">'+images.map((u,i)=>'<img src="'+esc(u)+'" alt="'+esc(p.title)+' — image '+(i+1)+'">').join('')+'</div>':'');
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
 target.innerHTML=projects.map((p,i)=>{
 const img=p.cover_url?'<img class="project-cover" src="'+esc(p.cover_url)+'" alt="'+esc(p.title)+'">':'';
 const metric=p.metrics?'<strong>'+esc(p.metrics)+'</strong>':'';
 return '<article class="project cms-project">'+img+'<span>'+String(i+1).padStart(2,'0')+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.description||'')+'</p>'+metric+'<button type="button" class="button secondary pm-open" data-project="'+i+'">View project details</button></article>';
 }).join('');
 target.addEventListener('click',e=>{const button=e.target.closest('.pm-open');if(button)openProject(projects[Number(button.dataset.project)],button);});
 }
}
function esc(s=''){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
