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
  const p=new URLSearchParams(location.search); p.set('vacante',r.id);
  a.href=details.href='./?'+p.toString();
  details.setAttribute('aria-label','Ver vacante: '+r.title);
  h.append(a);article.append(get('span',r.area,'pill'),get('span',r.mode,'pill'),h,get('p',r.company+' · '+r.location),get('p',r.kind,'small muted'),details);
  return article
}
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function boardLink(){
  const p=new URLSearchParams(location.search);
  p.delete('vacante');
  return (p.size?'./?'+p.toString():'./')+'#vacantes';
}
async function renderDetail(id){
  const hero=document.querySelector('.hero .wrap'), section=list.closest('section');
  form.hidden=true;
  form.style.display='none';
  count.replaceChildren();
  const back=get('a','Volver a las vacantes','btn ghost');back.href=boardLink();
  section.querySelector('h2').textContent='Ficha de la vacante';
  section.querySelector('p').hidden=true;
  empty('Cargando vacante','');
  try {
    if(!/^[1-9]\d{0,12}$/.test(id)){empty('Vacante no disponible','Regresa para consultar las vacantes vigentes.');return}
    const response=await fetch(source+'/api/vacantes/'+id,{credentials:'omit',cache:'no-store'});
    if(response.status===404){empty('Vacante no disponible','Puede haber vencido o haberse cerrado.');return}
    if(!response.ok)throw Error('No se pudo consultar');
    const {vacante:r}=await response.json();
    document.title=r.title+' · Bolsa de trabajo CBTis 64';
    hero.replaceChildren(get('div',r.area,'over'),get('h1',r.title),get('p',r.company+' · '+r.location));
    document.querySelector('.hero').classList.add('compact');
    list.className='surface full';
    const title=section.querySelector('h2');title.hidden=true;section.setAttribute('aria-label','Ficha de la vacante');section.removeAttribute('aria-labelledby');
    list.replaceChildren(get('span',r.mode,'pill'),get('span',r.kind,'pill'));
    if(r.expiry && /^\d{4}-\d\d-\d\d$/.test(r.expiry)){
      const date=new Date(r.expiry+'T12:00:00Z');
      if(Number.isFinite(+date))list.append(get('p','Postúlate hasta el '+new Intl.DateTimeFormat('es-MX',{dateStyle:'long',timeZone:'UTC'}).format(date)));
    }
    list.append(get('h2','Descripción y requisitos'),get('p',r.description,'pre'));
    const actions=get('div','','actions');
    try{
      const target=new URL(r.postulacion);
      if((target.protocol==='https:'&&!target.username&&!target.password)||(target.protocol==='mailto:'&&!target.search&&!target.hash)){
        const apply=get('a',target.protocol==='mailto:'?'Postularme por correo':'Ir al sitio de postulación','btn');
        apply.href=target.href;apply.rel='noreferrer noopener';actions.append(apply);
      }
    }catch{}
    actions.append(back);list.append(actions,get('p','El CBTis 64 no recibe solicitudes en este portal. No envíes dinero ni documentos sensibles para postularte.','muted small'));
  }catch {empty('No se pudo cargar la vacante','Intenta recargar la página en unos minutos.')}
  finally {if(!back.isConnected)list.append(back)}
}
if(params.has('vacante'))renderDetail(params.get('vacante'));
else {
empty('Cargando vacantes','');
fetch(source+'/api/vacantes',{credentials:'omit',cache:'no-store'}).then(x=>{if(!x.ok)throw Error('Error al consultar');return x.json()}).then(({vacantes})=>{
  const query=norm(f.q.value).trim().split(/\s+/), filtered=Boolean(f.q.value.trim()||f.area.value||f.mode.value);
  const rs=vacantes.filter(r=>(!f.area.value||r.area===f.area.value)&&(!f.mode.value||r.mode===f.mode.value)&&query.every(w=>norm([r.title,r.company,r.location,r.area].join(' ')).includes(w)));
  count.textContent=rs.length+(rs.length===1?' vacante':' vacantes');
  if(filtered){const clear=get('a','Limpiar búsqueda');clear.href='./#vacantes';count.append(' · ',clear)}
  if(!rs.length)empty(filtered?'No encontramos coincidencias':'Todavía no hay vacantes publicadas',filtered?'Cambia los filtros o prueba otra palabra.':'Las oportunidades aparecerán aquí cuando el plantel las publique.');
  else {list.className='cards';list.replaceChildren(...rs.map(card))}
}).catch(()=>{count.textContent='';empty('No se pudieron cargar las vacantes','Intenta de nuevo en unos minutos.');const retry=get('button','Reintentar');retry.type='button';retry.addEventListener('click',()=>location.reload());list.append(retry)});
}

