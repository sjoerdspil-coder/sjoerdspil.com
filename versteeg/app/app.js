const $=q=>document.querySelector(q), euro=n=>(n/100).toLocaleString('nl-NL',{style:'currency',currency:'EUR'}),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const asset=n=>typeof assets==='undefined'?'assets/'+n:assets[n],img=(n,t=s.theme)=>asset(t+'-'+n+'.webp'),pic=i=>img(products[i][2],products[i][5]||s.theme)
const fresh=()=>({theme:3,name:'Femke',points:8,total:8750,gifts:1,fav:[],cart:[],orders:[],events:[]})
let s=fresh(),filter='Alles',use=false,gift=false,timer,slot=0
try{s=JSON.parse(localStorage.versteegClub2)||s}catch{}
function save(){try{localStorage.versteegClub2=JSON.stringify(s)}catch{}}
const paths={start:'M3 10L12 3 21 10V21H15V14H9V21H3Z',shop:'M4 8H20L21 21H3ZM8 10V6A4 4 0 0 1 16 6V10',pas:'M2 5H22V19H2ZM2 10H22M6 15H10',orders:'M5 3L8 5 12 3 16 5 19 3V21L16 19 12 21 8 19 5 21ZM9 10H15M9 14H13',profiel:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21C4 11 20 11 20 21',heart:'M12 21L3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z',gift:'M4 12V21H20V12M2 8H22V12H2ZM12 8V21M12 8Q3 8 6 3Q10 0 12 8Q14 0 18 3Q21 8 12 8',arrow:'M3 12H21M14 5L21 12 14 19',plus:'M4 12H20M12 4V20',style:'M12 2A10 10 0 1 0 12 22Q16 22 14 18Q12 15 18 15Q23 15 22 10Q20 2 12 2ZM7 9h1M12 6h1M17 9h1M6 14h1'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const link=(id,label,cls='btn')=>`<a href="#${id}" class="${cls}">${label} ${icon('arrow')}</a>`,btn=(label,fn,cls='btn')=>`<button class="${cls}" onclick="${fn}">${label}</button>`
const tabs={start:'Start',shop:'Shop',pas:'Mijn pas',orders:'Bestellingen',profiel:'Profiel'}
function go(id){if(location.hash==='#'+id)render();else location.hash=id}
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',1900)}
function ask(title,copy,action,label='Bevestigen'){
 const d=$('dialog');d.innerHTML='<h2>'+title+'</h2><p>'+copy+'</p>'+btn(label,'','btn hot')+btn('Annuleren','this.closest(\'dialog\').close()','btn alt')
 d.querySelector('button').onclick=()=>{d.close();action()};d.showModal()
}
function favorite(i){return `<button aria-label="Favoriet" aria-pressed="${s.fav.includes(i)}" class="round fav ${s.fav.includes(i)?'on':''}" onclick="toggleFav(${i},this)">${icon('heart')}</button>`}
function toggleFav(i,b){s.fav=s.fav.includes(i)?s.fav.filter(x=>x!==i):[...s.fav,i];save();if(location.hash==='#profiel'||location.hash==='#start'||filter==='Favorieten'&&location.hash==='#shop')render(false);else b.outerHTML=favorite(i)}
function grid(ids){return ids.length?'<div class="grid">'+ids.map(i=>`<article class="product"><a href="#product-${i}"><img src="${pic(i)}" alt=""><h3>${products[i][0]}</h3><span class="muted small">${products[i][4][0][0]}</span></a>${favorite(i)}<div class="between"><b>${euro(products[i][4][0][1])}</b><button aria-label="Kies ${products[i][0]}" class="round" onclick="go('product-${i}')">${icon('plus')}</button></div></article>`).join('')+'</div>':'<p>Tik op het hartje bij een product om het hier te bewaren.</p>'}
function progress(){let n=s.total%5000;return `<div class="progress"><div class="row"><span class="round">${icon('gift')}</span><div class="grow"><b>Spaar voor een molenkoek</b><div class="small muted">Nog ${euro(5000-n)} tot je volgende koek</div></div></div><progress aria-label="Gespaard voor een koek" value="${n}" max="5000"></progress></div>`}
const qr=()=>'<img class="qr" src="'+asset('pas.svg')+'" alt="QR van demopas VS-1975-042">'
// Vervang dit door de officiële reviewlink uit het Google-bedrijfsprofiel.
const reviewURL='https://www.google.com/maps/search/?api=1&query=Banketbakkerij+Versteeg+Prinses+Beatrixlaan+1D+Uitgeest'
function invite(){
 if(!s.total||s.invitation)return ''
 return `<aside class="box" id="invite"><span class="eyebrow">Na je bezoek</span><h2>Hoe was het bij ons?</h2><p>Met een eerlijke Google-review help je anderen in Uitgeest kiezen. We horen graag wat je ervan vond.</p><a class="btn" target="_blank" rel="noopener noreferrer" href="${reviewURL}" onclick="dismissInvite('geopend')">Naar Google Maps ↗</a><p class="fine center">Kies Versteeg en tik onder Reviews op ‘Een review schrijven’.</p><button class="txt" onclick="dismissInvite('overgeslagen')">Liever niet</button></aside>`
}
function dismissInvite(action){s.invitation=action;save();setTimeout(()=>$('#invite')?.remove(),120)}
function surveyLink(){
 if(s.answer)return '<div class="box"><h3>Bedankt voor je feedback!</h3>Je eenmalige molenkoek is al bijgeschreven.</div>'
 return '<div class="box"><span class="eyebrow">Alleen voor de bakkerij</span><h3>Denk mee met Versteeg</h3><p>Welke producten wil je vaker in de vitrine zien? Vul onze korte privé-enquête in en ontvang één keer een molenkoek.</p>'+link('enquete','Doe mee','btn alt')+'</div>'
}
function survey(){
 if(s.answer)return surveyLink()+link('pas','Bekijk mijn pas')
 return `<a href="#profiel" class="txt back">← Mijn profiel</a><span class="eyebrow">Privé-enquête · 1 vraag</span><h1>Wat mag er vaker in onze vitrine liggen?</h1><p>Je antwoord blijft privé. Elke keuze levert eenmalig een molenkoek op.</p><form class="box" onsubmit="submitSurvey(event)">${['Klein gebak','Taarten voor kleinere gezelschappen','Bonbons en chocolade','Lokale koeken','Hartig banket','Anders of geen voorkeur'].map(x=>'<label class="line"><input type="radio" name="wens" value="'+x+'" required>'+x+'</label>').join('')}<label class="field" style="margin-top:20px">Eigen idee (optioneel)<input name="tip" maxlength="160" placeholder="Bijvoorbeeld een citroentaartje"></label><button class="btn">Antwoord opslaan</button></form><p class="fine">Demo · het antwoord blijft op dit apparaat en wordt niet naar de bakkerij gestuurd.</p>`
}
function submitSurvey(e){
 e.preventDefault();if(s.answer)return
 const data=new FormData(e.target)
 if(!data.get('wens'))return
 s.answer={choice:data.get('wens'),note:data.get('tip').trim()};s.gifts++
 s.events.unshift('Privé-enquête · +1 molenkoek · '+new Date().toLocaleDateString('nl-NL'));save();go('bedankt')
}
function thanks(){return s.answer?'<div class="center box"><div class="round">'+icon('gift')+'</div><h1>Een koek voor jou!</h1><p>Bedankt voor het meedenken. Je molenkoek staat op je pas. Haal hem op bij de kassa of voeg hem toe aan je volgende bestelling.</p>'+link('pas','Bekijk mijn pas')+'</div>':survey()}

function home(){return `<span class="eyebrow">Mijn Versteeg · Uitgeest</span><h1>Hoi, ${esc(s.name)}!</h1>
<a class="card" style="display:block" href="#pas"><div class="between"><div><span class="eyebrow">Je spaarsaldo</span><div class="big">${s.points} <small>${s.points===1?'punt':'punten'}</small></div>${euro(s.points*25)} korting</div><div>${qr()}</div></div><hr><div class="between small"><span>${s.gifts?s.gifts+' × gratis molenkoek':'Sparen bij elke aankoop'}</span><b class="txt">Toon pas ${icon('arrow')}</b></div></a>
${progress()}${invite()}<a class="hero" href="#shop" onclick="filter='Alles'"><img src="${img('foto')}" alt=""><div><span class="eyebrow">Uit de bakkerij</span><h2>Iets te vieren?</h2><b class="txt">Naar de shop ${icon('arrow')}</b></div></a>
${s.orders.length?btn('Laatste bestelling herhalen','repeat(0)','btn alt'):''}
<div class="between section"><h2>${s.fav.length?'Jouw favorieten':'Lekker bij de koffie'}</h2>${link('shop','Bekijk alles','txt')}</div>${grid(s.fav.length?s.fav:[0,2])}`}
const cats=['Alles','Favorieten',...new Set(products.map(p=>p[1]))]
function shop(){return '<h1>Shop</h1><p>Kies je banket en haal het op in Uitgeest.</p><div class="chips">'+cats.map((c,i)=>btn(c,'filter=cats['+i+'];render()',filter===c?'on':'')).join('')+'</div>'+grid(products.map((_,i)=>i).filter(i=>filter==='Alles'||products[i][1]===filter||filter==='Favorieten'&&s.fav.includes(i)))}
function product(i){let [name,cat,,desc,vars]=products[i];return `<a class="txt back" href="#shop">← Terug naar de shop</a><div class="relative"><img class="photo" src="${pic(i)}" alt="${name}">${favorite(i)}</div><span class="eyebrow">${cat}</span><h1>${name}</h1><p>${desc}</p><label class="field">Kies een uitvoering<select id="variant" onchange="$('#price').textContent=euro(products[${i}][4][this.value][1])">${vars.map(([v,p],j)=>'<option value="'+j+'">'+v+' · '+euro(p)+'</option>').join('')}</select></label>${cat==='Taarten'?'<label class="field">Tekst op de taart (optioneel)<input id="note" maxlength="32" placeholder="Gefeliciteerd, Noor!"></label>':''}<button class="btn" onclick="add(${i})">In winkelmand · <span id="price">${euro(vars[0][1])}</span></button>`}
function merge({i,v,note,q}){let item=s.cart.find(a=>a.i===i&&a.v===v&&a.note===note);if(item)item.q+=q;else s.cart.push({i,v,note,q})}
function add(i){merge({i,v:+$('#variant').value,note:$('#note')?.value.trim()||'',q:1});save();go('mand')}
function repeat(j){s.orders[j].items.forEach(merge);save();go('mand')}
function change(j,n){s.cart[j].q+=n;s.cart=s.cart.filter(a=>a.q);render(false)}
const price=a=>products[a.i][4][a.v][1]*a.q
function totals(){
 let sum=s.cart.reduce((n,a)=>n+price(a),0),spent=use?Math.min(s.points,Math.floor(sum/25)):0,net=sum-spent*25
 return {sum,spent,net,earned:Math.floor((s.total%1000+net)/1000),cookies:Math.floor((s.total%5000+net)/5000),take:gift&&s.gifts?1:0}
}
const pair=(a,b)=>'<div class="between"><span>'+a+'</span><b>'+b+'</b></div>'
function slots(){let times=[];for(let i=1;i<=9;i++){let d=new Date();d.setDate(d.getDate()+i);if(d.getDay()%6)for(let h of ['10.00','14.00'])times.push(d.toLocaleDateString('nl-NL',{weekday:'short',day:'numeric',month:'short'})+' · '+h+' uur')}return times}
function cart(){if(!s.cart.length)return '<h1>Je mand is leeg</h1>'+link('shop','Bekijk de shop')
 let {sum,spent,net,earned,cookies}=totals()
 return '<h1>Winkelmand</h1>'+s.cart.map((a,j)=>`<div class="line"><img src="${pic(a.i)}" alt=""><div class="grow"><b>${products[a.i][0]}</b><div class="small">${products[a.i][4][a.v][0]} ${esc(a.note)}</div><div class="step"><button aria-label="Minder" onclick="change(${j},-1)">−</button>${a.q}<button aria-label="Meer" onclick="change(${j},1)">+</button></div></div><b>${euro(price(a))}</b></div>`).join('')+link('shop','Verder winkelen','txt section')+
 `<div class="box"><h3>Mijn beloningen</h3>${s.points?'<label class="row"><input type="checkbox" '+(use?'checked':'')+' onchange="use=this.checked;render(false)">Gebruik '+Math.min(s.points,Math.floor(sum/25))+' punten voor korting</label>':''}${s.gifts?'<label class="row"><input type="checkbox" '+(gift?'checked':'')+' onchange="gift=this.checked;render(false)">Voeg een gratis molenkoek toe</label>':''}<p class="small muted" style="margin-top:10px">Je spaart ${earned} ${earned===1?'punt':'punten'}${cookies?' en '+cookies+' × een gratis koek':''} bij deze bestelling.</p></div>
 <label class="field">Ophalen in Uitgeest<select onchange="slot=+this.value">${slots().map((t,j)=>'<option value="'+j+'" '+(slot===j?'selected':'')+'>'+t+'</option>').join('')}</select></label>
 <div class="box">${pair('Subtotaal',euro(sum))}${spent?pair('Puntenkorting','− '+euro(spent*25)):''}${pair('Te betalen bij ophalen',euro(net))}</div>
 ${btn('Proefbestelling plaatsen','checkout()')}<p class="fine center">Demo met voorbeeldprijzen en afhaaltijden. De bakkerij ontvangt geen bestelling.</p>`}
function credit(n){s.points+=Math.floor((s.total%1000+n)/1000);s.gifts+=Math.floor((s.total%5000+n)/5000);s.total+=n}
function checkout(){if(!s.cart.length)return
 let t=totals();s.points-=t.spent;s.gifts-=t.take;credit(t.net)
 s.orders.unshift({...t,items:s.cart,time:slots()[slot],id:1001+s.orders.length})
 s.cart=[];use=gift=false;slot=0;save();go('klaar')}
function orders(done=false){let list=done?s.orders.slice(0,1):s.orders
 return (done?'<span class="eyebrow">Demo · niets verzonden</span><h1>Gelukt, '+esc(s.name)+'!</h1><p>Je hebt nu '+s.points+' punten en '+s.gifts+' × een gratis molenkoek.</p>':'<h1>Bestellingen</h1>')+(!list.length?'<p>Hier vind je straks je bestellingen. Je kunt ze met één tik opnieuw in je mand zetten.</p>':'')+list.map((o,j)=>`<div class="box"><span class="eyebrow">Proefbestelling #${o.id}</span><h3>Ophalen · ${o.time}</h3>${o.items.map(a=>'<p>'+a.q+' × '+products[a.i][0]+'<br><small>'+products[a.i][4][a.v][0]+' '+esc(a.note)+'</small></p>').join('')}${o.take?'<p>1 × gratis molenkoek</p>':''}${o.spent?pair('Korting',euro(o.spent*25)):''}${pair('Totaal',euro(o.net))}${pair('Gespaard','+'+o.earned+' pt'+(o.cookies?' · +'+o.cookies+' koek':''))}${done?link('pas','Bekijk je pas'):btn('Opnieuw bestellen','repeat('+j+')','btn alt')}</div>`).join('')+link('shop','Naar de shop')}
function pass(){return `<h1>Mijn klantenkaart</h1><div class="box center"><span class="eyebrow">Laat je pas scannen</span>${qr()}<b>VS-1975-042</b><div class="small muted">Demopas · ${esc(s.name)}</div></div>${progress()}<h2 class="section">Aan de kassa</h2>
 ${pair(s.points+' punten',euro(s.points*25))}${s.points?btn('Korting inwisselen','redeem(false)'):''}
 ${s.gifts?btn('1 gratis molenkoek inwisselen ('+s.gifts+')','redeem(true)','btn alt'):''}
 <p class="fine">Wissel pas in als je aan de toonbank staat. Er loopt dan 2 minuten een timer. In de shop kun je je beloningen ook in je mand gebruiken.</p>
 <details class="box"><summary>Hoe werkt sparen?</summary><p>Per € 10 krijg je 1 punt. Elk punt is € 0,25 korting bij je volgende aankoop. Bij elke € 50 krijg je ook een gratis molenkoek. Het bedrag na korting telt mee. Restbedragen blijven staan.</p></details>
 ${btn('Test een kassabon van € 12,50','receipt()','btn alt')}${s.events.map(e=>'<div class="line small">'+e+'</div>').join('')}`}
function receipt(){ask('Kassabon simuleren?','Voeg € 12,50 aan winkelaankopen toe aan deze demopas.',()=>{credit(1250);s.events.unshift('Testbon · € 12,50 · '+new Date().toLocaleString('nl-NL'));render(false);toast('Bon verwerkt')})}
let tik
function redeem(cookie){let label=cookie?'1 gratis molenkoek':euro(s.points*25)+' korting'
 ask('Sta je aan de toonbank?','Laat dit pas zien als je aan de beurt bent. Na het inwisselen loopt er een timer van 2 minuten. In die tijd laat je je scherm aan de medewerker zien. Daarna is '+label+' gebruikt en van je pas af. Dit kun je niet terugdraaien.',()=>{
 if(cookie)s.gifts--;else s.points=0
 let time=new Date().toLocaleString('nl-NL');s.events.unshift(label+' ingewisseld · '+time);render(false)
 bon(label)},'Ja, nu inwisselen')}
function bon(label){clearInterval(tik);const d=$('dialog'),eind=Date.now()+120000
 d.className='bon';d.innerHTML='<span class="eyebrow">Laat dit zien aan de medewerker</span><div class="bonring"><b id="bontijd">2:00</b><small>nog geldig</small></div><h2>'+label+'</h2><p class="bonklok" id="bonklok"></p><div class="small muted">Pas VS-1975-042 · '+esc(s.name)+'</div>'+btn('Klaar, de medewerker heeft het gezien','sluitBon()','btn alt')
 d.oncancel=e=>e.preventDefault()
 const zet=()=>{const r=Math.max(0,eind-Date.now()),sec=Math.ceil(r/1000);$('#bontijd').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');d.style.setProperty('--rest',(r/1200).toFixed(1));$('#bonklok').textContent=new Date().toLocaleTimeString('nl-NL');if(!r){clearInterval(tik);d.classList.add('op');$('#bontijd').textContent='0:00';d.querySelector('.bonring small').textContent='verlopen'}}
 zet();tik=setInterval(zet,250);d.showModal()}
function sluitBon(){clearInterval(tik);const d=$('dialog');d.className='';d.oncancel=null;d.close();toast('Beloning gebruikt')}
function profile(){return '<h1>Mijn profiel</h1><label class="field">Voornaam<input maxlength="20" id="name" value="'+esc(s.name)+'"></label>'+btn('Opslaan','renameUser()')+surveyLink()+'<h2 class="section">Favorieten</h2>'+grid(s.fav)+'<div class="box"><h3>Over deze demo</h3><p>Wissel via het palet bovenin tussen de vier huisstijlen. Je pas en mand blijven hetzelfde.</p><p>Alle gegevens blijven in deze browser indien opslag beschikbaar is. Er is geen verbinding met de bakkerij.</p></div>'+btn('Demo opnieuw beginnen','resetApp()','btn alt')}
function renameUser(){s.name=$('#name').value.trim()||'Sjoerd';save();toast('Opgeslagen')}
function resetApp(){ask('Demo herstellen?','Je lokale profiel, bestellingen en beloningen worden teruggezet.',()=>{s=fresh();use=gift=false;slot=0;filter='Alles';save();go('start')})}
function render(top=true){
 let id=location.hash.slice(1),key=/^product-[0-6]$/.test(id)?'product':id
 const pages={enquete:survey,bedankt:thanks,start:home,pas:pass,shop,mand:cart,product:()=>product(+id.split('-')[1]),orders:()=>orders(),klaar:()=>orders(true),profiel:profile}
 if(!Object.hasOwn(pages,key))key='start'
 let active=({enquete:'profiel',bedankt:'profiel',product:'shop',mand:'shop',klaar:'orders'})[key]||key
 document.body.dataset.t=s.theme;$('#brand').src=img('merk');$('#theme').value=s.theme;$('#palette').innerHTML=icon('style')
 $('#bag').innerHTML=icon('shop')+(s.cart.length?'<b>'+s.cart.reduce((n,a)=>n+a.q,0)+'</b>':'')
 $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>'<a href="#'+k+'" '+(active===k?'class="current" aria-current="page"':'')+(k==='shop'?' onclick="filter=\'Alles\';if(location.hash===\'#shop\')render()"':'')+'><span>'+icon(k)+'</span>'+v+'</a>').join('')
 $('main').innerHTML=pages[key]()+'<div class="fine center">Versteeg · interactieve demo</div>'
 if(top)scrollTo(0,0);save()
}
$('#theme').onchange=e=>{s.theme=+e.target.value;render(false)}
window.onhashchange=()=>render();render()
