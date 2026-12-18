'use strict';
const source='https://bolsa-cbtis64.magggma.chatgpt.site';
const form=document.querySelector('.filters'), list=document.querySelector('.empty'), count=document.querySelector('.counts');
const params=new URLSearchParams(location.search), f=form.elements;
for(const k of ['q','area','mode']) { const v=params.get(k); if(v)f[k].value=v; }
const heading=document.createElement('h3'), desc=document.createElement('p');
desc.className='muted';
function empty(title,sub){list.className='empty';heading.textContent=title; desc.textContent=sub;list.replaceChildren(heading,desc)}
function get(tag,content,cls){const e=document.createElement(tag);e.textContent=content;if(cls)e.className=cls;return e}
function card(r){
  const article=get('article','','card'), h=get('h3',''), a=get('a',r.title), details=get('a','Ver vacante','btn ghost');
  if(!Number.isSafeInteger(r.id)||r.id<1)return document.createDocumentFragment();
  a.href=details.href=source+'/vacante/'+r.id;
  details.setAttribute('aria-label','Ver vacante: '+r.title);
  h.append(a);article.append(get('span',r.area,'pill'),get('span',r.mode,'pill'),h,get('p',r.company+' · '+r.location),get('p',r.kind,'small muted'),details);
  return article
}
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
empty('Cargando vacantes','');
fetch(source+'/api/vacantes',{credentials:'omit',cache:'no-store'}).then(x=>{if(!x.ok)throw Error('Error al consultar');return x.json()}).then(({vacantes})=>{
  const query=norm(f.q.value).trim().split(/\s+/), filtered=Boolean(f.q.value.trim()||f.area.value||f.mode.value);
  const rs=vacantes.filter(r=>(!f.area.value||r.area===f.area.value)&&(!f.mode.value||r.mode===f.mode.value)&&query.every(w=>norm([r.title,r.company,r.location,r.area].join(' ')).includes(w)));
  count.textContent=rs.length+(rs.length===1?' vacante':' vacantes');
  if(filtered){const clear=get('a','Limpiar búsqueda');clear.href='./#vacantes';count.append(' · ',clear)}
  if(!rs.length)empty(filtered?'No encontramos coincidencias':'Todavía no hay vacantes publicadas',filtered?'Cambia los filtros o prueba otra palabra.':'Las oportunidades aparecerán aquí cuando el plantel las publique.');
  else {list.className='cards';list.replaceChildren(...rs.map(card))}
}).catch(()=>{count.textContent='';empty('No se pudieron cargar las vacantes','Consulta la bolsa en el sitio principal.');const a=get('a','Abrir sitio principal','btn ghost');a.href=source;list.append(a)});

