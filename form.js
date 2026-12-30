// Nouvelle tentative de publication
const APPS_SCRIPT_URL='https://script.google.com/macros/s/AKfycbxoLJU-zg3w_vRqisRG4Y1oNdpHaro0yKYOUnOXZFZG7UD6Hx9nWuNWUlD_wEEoG0_2xA/exec'
const $=s=>document.querySelector(s),f=$('form'),steps=[...document.querySelectorAll('section')],err=$('[role=alert]'),next=$('#next'),back=$('.back')
let page=0, busy=false
function show(i){
 page=i;err.textContent=''
 $('#intro').hidden=i!==0;f.hidden=i<1||i>4;$('#merci').hidden=i!==5
 steps.forEach((s,j)=>{s.hidden=j+1!==i;s.querySelectorAll('fieldset').forEach(el=>el.disabled=s.hidden)})
 next.textContent=i===4?'Envoyer ma demande de rendez-vous':'Continuer  →'
 sync();($('section:not([hidden]) h2')||$('#merci:not([hidden]) h2')||$('#start')).focus();scrollTo(0,0)
}
$('#start').onclick=()=>show(1); back.onclick=()=>show(page-1)
const val=k=>f.elements.namedItem(k).value
function toggle(k,visible){
 const el=$('#'+k);if(!el)return;el.hidden=!visible
 if(!visible)el.querySelectorAll('input,textarea').forEach(a=>a.type==='textarea'?a.value='':a.checked=false)
}
function sync(){
 toggle('conseil',val('service')==='J\'aimerais être conseillée')
  toggle('densite_autre',!!$('#densite [value="Je ne sais pas"]:checked'))
  toggle('coiffage_conseil',!!$('#coiffage [value="J\'aimerais être conseillée"]:checked'))
 toggle('avec',val('service')==='Coiffage sur mesure')
 toggle('coupe',val('service').startsWith('Le Rituel ')||val('avec')==='Oui')
 toggle('etage',val('logement')==='Appartement')
 for(const key of ['logement','marches','parking','animaux','source']){
  toggle(key+'_autre',!!$('#'+key+' [value="Autre"]:checked'))
 }
 $('#cat').hidden=!$('#animaux [value=Chat]:checked')
}
f.oninput=()=>{err.textContent='';f.querySelectorAll('.error').forEach(x=>x.remove())}
f.onchange=({target:a})=>{
 if(a.name==='marches'&&a.checked)document.querySelectorAll('#marches input').forEach(b=>{
  if((a.value==='Aucune marche'&&['Quelques marches','Un escalier'].includes(b.value))||(b.value==='Aucune marche'&&['Quelques marches','Un escalier'].includes(a.value)))b.checked=false
 })
 if(a.name==='animaux'&&a.checked)document.querySelectorAll('#animaux input').forEach(b=>{if((a.value==='Non')!==(b.value==='Non'))b.checked=false})
 sync()
}
const photos={cheveux:[],inspiration:[]}
for(const k in photos){
 const input=$('#'+k),view=$('#'+k+'View')
 function render(){
  view.replaceChildren()
  photos[k].forEach((file,i)=>{
   let img=new Image(),b=document.createElement('button')
   img.width=85;img.alt=file.name;img.src=URL.createObjectURL(file)
   img.onload=()=>URL.revokeObjectURL(img.src)
   b.type='button';b.textContent='Retirer ×';b.onclick=()=>{photos[k].splice(i,1);render()}
   view.append(img,b)
  })
 }
 input.onchange=()=>{
  const list=k==='cheveux'?[...input.files]:photos[k].concat([...input.files])
  input.value=''
  if(list.length>5||list.some(x=>x.size>10485760)||Object.values({...photos,[k]:list}).flat().reduce((s,x)=>s+x.size,0)>31457280)return alert('Vérifie le nombre et le poids des photos.')
  photos[k]=list;render()
 }
}
function fail(el,msg){
 err.textContent=msg
 const p=document.createElement('p');p.className='error';p.textContent=msg;el.append(p)
 el.querySelector('input,textarea').focus({preventScroll:true});el.scrollIntoView({block:'center'})
}
f.onsubmit=async e=>{
 e.preventDefault();if(busy)return
 document.querySelectorAll('.error').forEach(x=>x.remove())
 for(const group of steps[page-1].querySelectorAll('fieldset:not([hidden])')){
  const a=group.querySelector('input')
  const detail=group.querySelector('textarea[required]')
  if(detail&&!detail.value.trim())return fail(group,'Peux-tu préciser ta réponse en quelques mots ?')
  if(!a)continue
  if(page===1){
   a.value=a.value.trim()
   if(!a.checkValidity()||a.type==='tel'&&!/^\d{8,15}$/.test(a.value.replace(/\D/g,''))||a.type==='email'&&!/@[^@]+\.[^@]+$/.test(a.value))return fail(group,'Peux-tu vérifier ce champ ?')
  }else if(!group.querySelector(':checked'))return fail(group,'Choisis une réponse pour continuer.')
 }
 if(page<4)return show(page+1)
 busy=next.disabled=back.disabled=true;err.textContent='Envoi en cours…'
 f.querySelectorAll('fieldset').forEach(x=>x.disabled=x.hidden)
 const data=new FormData(f)
 for(const k in photos)photos[k].forEach(x=>data.append(k,x))
 for(const [k,v] of new URLSearchParams(location.search))if(/^utm_[a-z_]+$/.test(k))data.set(k,v)
 try{
  if(APPS_SCRIPT_URL){
  const payload={}

  for(const [key,value] of data.entries()){
    if(typeof value==='string' && key!=='csrf' && key!=='ref'){
      payload[key]=payload[key]
        ? payload[key]+' | '+value
        : value
    }
  }

  payload.photos=[]

  for(const k in photos){
    for(const file of photos[k]){
      const base64=await new Promise((resolve,reject)=>{
        const reader=new FileReader()

        reader.onload=()=>{
          resolve(String(reader.result).split(',')[1])
        }

        reader.onerror=reject
        reader.readAsDataURL(file)
      })

      payload.photos.push({
        name:file.name,
        type:file.type,
        data:base64
      })
    }
  }

  const res=await fetch(APPS_SCRIPT_URL,{
    method:'POST',
    mode:'no-cors',
    headers:{
      'Content-Type':'text/plain;charset=utf-8'
    },
    body:JSON.stringify(payload)
  })

  if(res.type==='opaque' || res.ok){
    return show(5)
  }
}
  const res=await fetch('/envoyer',{method:'POST',body:data})
  if(res.ok&&(await res.json()).ref===data.get('ref'))return show(5)
  err.textContent=[413,422].includes(res.status)?'Reviens à l’étape 2 pour retirer ou réduire les photos.':res.status===403?'Session expirée. Recharge la page.':'Enregistrement impossible. Vérifie tes réponses ou réessaie plus tard.'
 }catch{err.textContent='Envoi non confirmé. Vérifie ta connexion et réessaie.'}
 finally{busy=next.disabled=back.disabled=false}
}
