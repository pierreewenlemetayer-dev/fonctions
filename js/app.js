(()=>{'use strict';
const $=id=>document.getElementById(id), buttons=[...document.querySelectorAll('[data-class]')];
const label=x=>({CdN:'Complément du nom',CCT:'CC de temps',CCL:'CC de lieu',CCM:'CC de manière'}[x]||x);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function markup(q){const a=Array.from(q.phrase);return esc(a.slice(0,q.debut).join(''))+'<u>'+esc(a.slice(q.debut,q.fin).join(''))+'</u>'+esc(a.slice(q.fin).join(''));}
const explanations={
  "Sujet": [
    "Le sujet commande l’accord du verbe. On peut généralement l’encadrer par « c’est… qui » ou « ce sont… qui ».",
    "<u>Sam</u> donne un cadeau à sa sœur.",
    "→ C’est <u>Sam</u> qui donne un cadeau à sa sœur."
  ],
  "COD": [
    "Le COD complète directement le verbe, sans préposition. On peut souvent le remplacer par « le », « la » ou « les ». Il répond souvent à la question « Qui ? » ou « Quoi ? », mais attention, l’attribut aussi, et le sujet parfois.",
    "Sam donne <u>un cadeau</u> à sa sœur.",
    "→ Sam <u>le</u> donne à sa sœur."
  ],
  "COI": [
    "Le COI complète le verbe indirectement, par l’intermédiaire d’une préposition (le plus souvent « à » ou « de »). On peut souvent le remplacer par « lui », « leur », « y » ou « en ».",
    "Sam donne un cadeau <u>à sa sœur</u>.",
    "→ Sam <u>lui</u> donne un cadeau."
  ],
  "Attribut du sujet": [
    "L’attribut du sujet donne une caractéristique ou une identité au sujet par l’intermédiaire d’un verbe attributif (« être » et les verbes qui peuvent être remplacés par « être » : sembler, paraître, devenir, rester…).",
    "Sam semble <u>heureux</u>.",
    "Sam semble <u>un frère particulièrement attentionné</u>."
  ],
  "Épithète": [
    "L’épithète caractérise un nom sans l’intermédiaire d’un verbe attributif. Elle peut généralement être supprimée.",
    "Sam donne un cadeau <u>magnifique</u> à sa sœur.",
    "Sam donne un cadeau <u>qui vient du Japon</u> à sa sœur."
  ],
  "CdN": [
    "Le complément du nom apporte une précision sur un nom. Il est introduit par une préposition (le plus souvent « à » ou « de ») et peut généralement être supprimé.",
    "Sam donne un cadeau <u>de grande valeur</u> à sa sœur."
  ],
  "Complément de l’adjectif": [
    "Le complément de l’adjectif précise le sens d’un adjectif. Il est généralement introduit par une préposition (le plus souvent « à » ou « de »).",
    "Sam, fier <u>de sa trouvaille</u>, donne un cadeau à sa sœur."
  ],
  "CCT": [
    "Il indique quand, depuis quand, pendant combien de temps ou à quelle fréquence se déroule l’action. Il est souvent, mais pas toujours, supprimable ou déplaçable.",
    "<u>Ce matin</u>, Sam donne un cadeau à sa sœur."
  ],
  "CCL": [
    "Il indique où se déroule l’action, d’où l’on vient ou vers quel lieu on se dirige. Il est souvent, mais pas toujours, supprimable ou déplaçable.",
    "<u>Dans le salon</u>, Sam donne un cadeau à sa sœur."
  ],
  "CCM": [
    "Il indique de quelle manière l’action est accomplie. Il répond à la question « Comment ? ». Il est souvent, mais pas toujours, supprimable ou déplaçable.",
    "<u>Avec délicatesse</u>, Sam donne un cadeau à sa sœur."
  ],
  "CC de cause": [
    "Il indique la raison pour laquelle un fait se produit. Il répond à la question « Pour quelle raison ? ». Il est souvent, mais pas toujours, supprimable ou déplaçable.",
    "<u>Parce qu’elle a réussi son examen</u>, Sam donne un cadeau à sa sœur."
  ],
  "CC de but": [
    "Il indique l’objectif que l’on cherche à atteindre. Il répond à la question « Dans quel but ? ». Il est souvent, mais pas toujours, supprimable ou déplaçable.",
    "<u>Pour lui faire plaisir</u>, Sam donne un cadeau à sa sœur."
  ]
};
let data=[],deck=[],index=-1,part=0,score=0,locked=true,history=[],completed=[];
const active=()=>index>=0&&index<deck.length;

const groups=buttons.map(b=>({key:b.dataset.class,label:b.textContent,keys:[b.dataset.class]}));
const allKeys=groups.flatMap(g=>g.keys);let selectedKeys=null;
const gear=document.createElement('button');gear.type='button';gear.textContent='⚙';gear.title='Paramètres';gear.setAttribute('aria-label','Paramètres');gear.style.cssText='display:block;margin:0 auto;background:transparent;border:0;color:inherit;font-size:2rem;line-height:1.2;cursor:pointer;padding:0 10px';
document.querySelector('.print-tools').after(gear);
const dialog=document.createElement('dialog');dialog.style.cssText='width:min(540px,90vw);max-height:85vh;overflow:auto;border:1px solid #91a6c0;border-radius:12px;padding:20px;background:#fff;color:#263d58;font:inherit';document.body.append(dialog);
// Un clic sur le fond extérieur annule les modifications non validées.
let outsideDown=false;const outsideDialog=e=>{const b=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)};dialog.addEventListener('pointerdown',e=>{outsideDown=outsideDialog(e)});dialog.addEventListener('click',e=>{if(outsideDown&&outsideDialog(e))dialog.close();outsideDown=false});dialog.addEventListener('close',()=>{outsideDown=false});
const allowed=k=>!selectedKeys||selectedKeys.includes(k);
const availableButton=b=>groups.find(g=>g.key===b.dataset.class).keys.some(allowed);
function refreshChoices(){buttons.forEach(b=>{const off=!availableButton(b);b.disabled=off||locked;b.style.opacity=off?'0.35':'';b.style.filter=off?'grayscale(1)':''});gear.disabled=index>=0&&index<deck.length;gear.style.opacity=gear.disabled?'.4':'1'}
gear.onclick=()=>{if(index>=0&&index<deck.length)return;dialog.replaceChildren();const h=document.createElement('h2');h.textContent='Paramètres';dialog.append(h);const inputs=[];const controls=document.createElement('div');dialog.append(controls);for(const [title,value] of [['Tout cocher',true],['Tout décocher',false]]){const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=()=>{inputs.forEach(i=>i.checked=value);sync()};controls.append(b)}
const parents=[];function sync(){parents.forEach(({p,children})=>{p.checked=children.every(i=>i.checked);p.indeterminate=!p.checked&&children.some(i=>i.checked)});save.disabled=inputs.filter(i=>i.checked).length<2}
for(const g of groups){const box=document.createElement('div');box.style.margin='8px 0';dialog.append(box);const make=(key,title,parent)=>{const l=document.createElement('label');l.style.cssText='display:flex;align-items:center;gap:8px;margin:4px 0';const i=document.createElement('input');i.type='checkbox';i.checked=allowed(key);i.value=key;l.append(i,document.createTextNode(title));parent.append(l);return i};if(g.keys.length===1){const i=make(g.keys[0],g.label,box);inputs.push(i);i.onchange=sync}else{const p=make(g.key,g.label,box),sub=document.createElement('div');sub.style.paddingLeft='24px';box.append(sub);const children=g.keys.map(k=>make(k,k,sub));inputs.push(...children);parents.push({p,children});p.onchange=()=>{children.forEach(i=>i.checked=p.checked);sync()};children.forEach(i=>i.onchange=sync)}}
const msg=document.createElement('p');msg.textContent='Sélectionnez au moins deux notions.';dialog.append(msg);const save=document.createElement('button');save.textContent='Valider les paramètres';const cancel=document.createElement('button');cancel.textContent='Annuler';cancel.onclick=()=>dialog.close();dialog.append(save,cancel);save.onclick=()=>{const old=selectedKeys;const a=inputs.filter(i=>i.checked).map(i=>i.value);selectedKeys=a.length===allKeys.length?null:a;try{build(Number($('count').value))}catch(e){selectedKeys=old;msg.textContent='Corpus insuffisant : élargissez votre sélection.';return}refreshChoices();dialog.close()};sync();dialog.showModal()};
function customDeck(n){const counts={},used=new Set(),out=[];const pool=[...data].sort(()=>Math.random()-.5);while(out.length<n){const options=[];for(const q of pool){const id=JSON.stringify([q.phrase,q.debut,q.fin]);if(used.has(id))continue;for(const k of [q.fonction])if(allowed(k))options.push({q,k,id})}if(!options.length)throw Error('Corpus insuffisant : élargissez votre sélection.');options.sort((a,b)=>(counts[a.k]||0)-(counts[b.k]||0));const {q,k,id}=options[0];used.add(id);counts[k]=(counts[k]||0)+1;out.push(q)}return out.sort(()=>Math.random()-.5)}

function build(n){if(selectedKeys)return customDeck(n);const pool=[...data],out=[],counts={},used=new Set();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}for(const q of pool){const key=JSON.stringify([q.phrase,q.debut,q.fin]);if(used.has(key)||(counts[q.fonction]||0)>=n/5)continue;out.push(q);used.add(key);counts[q.fonction]=(counts[q.fonction]||0)+1;if(out.length===n)return out;}throw Error('Corpus insuffisant');}
function render(){locked=false;$('word').innerHTML=markup(deck[index]);$('feedback').textContent='';$('next').hidden=true;$('print-results').hidden=true;$('question').textContent='Question '+(index+1)+'/'+deck.length;$('progress').textContent='Partie '+part;$('score').textContent='Score : '+score;buttons.forEach(b=>{b.disabled=false;b.classList.remove('correct','wrong')});refreshChoices();}
function choose(f){if(locked||!active()||!allowed(f))return;locked=true;const q=deck[index],ok=f===q.fonction;score+=Number(ok);history.push({q,f,ok});buttons.forEach(b=>{b.disabled=true;if(b.dataset.class===q.fonction)b.classList.add('correct');else if(b.dataset.class===f)b.classList.add('wrong')});$('score').textContent='Score : '+score;if(ok){$('feedback').textContent='Bonne réponse ! '+label(q.fonction);}else{const [method,...examples]=explanations[q.fonction];$('feedback').innerHTML='<div style="color:#922f2f">Ce n’est pas la bonne réponse.</div><strong style="color:#215d37">Bonne réponse : '+esc(label(q.fonction))+'</strong><div style="border-top:1px solid #91a6c0;margin-top:10px;padding-top:10px;font-size:.95rem;line-height:1.55;color:#215d37">'+esc(method)+'<div style="margin-top:10px"><strong style="color:#215d37">'+(examples.length>1&&!examples[1].startsWith('→')?'Exemples :':'Exemple :')+'</strong>'+examples.map(e=>'<div>'+e+'</div>').join('')+'</div></div>';}$('next').textContent=index===deck.length-1?'Voir le résultat':'Suivant';$('next').hidden=false;$('next').focus();}
buttons.forEach(b=>{b.disabled=true;b.addEventListener('click',()=>choose(b.dataset.class))});
$('next').addEventListener('click',()=>{if(!active()){try{deck=build(Number($('count').value));}catch(e){$('feedback').textContent=e.message;return;}part++;index=0;score=0;history=[];$('count').disabled=true;render();return;}if(!locked)return;if(index+1<deck.length){index++;render();return;}index=deck.length;completed.push({part,score,history:[...history]});$('word').textContent=score+' / '+deck.length;$('feedback').textContent='Partie terminée !';$('next').textContent='Recommencer';$('print-results').hidden=false;$('count').disabled=false;refreshChoices();});
$('print-toggle').addEventListener('click',()=>{const p=$('print-options');p.hidden=!p.hidden;$('print-toggle').setAttribute('aria-expanded',String(!p.hidden));});
const meta=()=>'<p>Nom : '+esc($('student-name').value.trim()||'...............................')+' &nbsp; Classe : '+esc($('student-class').value.trim()||'..............')+' &nbsp; Date : ................</p>';
function print(title,body){const w=window.open('','_blank');if(!w){alert('Autorisez les fenêtres surgissantes pour imprimer.');return;}w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>@page{size:A4;margin:14mm}body{font:11pt Verdana,Arial,sans-serif;color:#222}h1,h2{color:#285b60}h1{font-size:20pt;text-align:center}h2{font-size:13pt}li{padding:2mm 0;break-inside:avoid;line-height:1.45}u{text-underline-offset:2px}.answer{color:#285b60}.sheet{break-before:page}footer{font-size:8pt;margin-top:5mm}</style></head><body>'+body+'<footer>© Pierre Lemétayer – 2026</footer></body></html>');w.document.close();w.focus();w.print();}
function printExercise(corrected){if(!data.length)return;let items;try{items=build(Number($('print-count').value))}catch(e){alert(e.message);return;}const heading='<h1>Fonctions</h1><h2>Donnez la fonction des mots ou groupes de mots soulignés.</h2>';const list=answers=>'<ol>'+items.map(q=>'<li>'+markup(q)+'<div class="answer">'+(answers?esc(label(q.fonction)):'Fonction : ........................................................................')+'</div></li>').join('')+'</ol>';print('Fonctions — Exercice',heading+meta()+list(false)+(corrected?'<section class="sheet"><h1>Fonctions — Corrigé</h1>'+list(true)+'</section>':''));}
$('print-exercise').addEventListener('click',()=>printExercise(false));$('print-corrected').addEventListener('click',()=>printExercise(true));
$('print-results').addEventListener('click',()=>print('Fonctions — Résultats','<h1>Fonctions — Résultats</h1>'+meta()+completed.map(p=>'<section><h2>Partie '+p.part+' — '+p.score+' / '+p.history.length+'</h2><ol>'+p.history.map(({q,f,ok})=>'<li>'+markup(q)+'<div class="answer">Réponse attendue : '+esc(label(q.fonction))+'<br>Votre réponse : '+esc(label(f))+' — '+(ok?'juste':'incorrecte')+'</div></li>').join('')+'</ol></section>').join('')));
$('home').addEventListener('click',e=>{if(active()&&!confirm('Une partie est en cours. Revenir à l’accueil ?'))e.preventDefault();});
window.addEventListener('beforeunload',e=>{if(active()){e.preventDefault();e.returnValue='';}});
fetch('Fonctions_questions.json').then(r=>{if(!r.ok)throw Error('Corpus indisponible');return r.json()}).then(q=>{if(!Array.isArray(q)||q.length<20||q.some(x=>!buttons.some(b=>b.dataset.class===x.fonction)||!Number.isInteger(x.debut)||!Number.isInteger(x.fin)||x.debut<0||x.fin<=x.debut||x.fin>Array.from(x.phrase).length))throw Error('Corpus invalide');data=q;$('word').textContent='Prêt ?';$('next').disabled=false;}).catch(e=>{$('word').textContent='Impossible de charger les questions.';$('feedback').textContent=e.message;});
})();