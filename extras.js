/* extras.js : démarrage guidé, démo, relances, conseils, dictée, pages légales, cloud */
(function(){
var SUPPORT_WA='237656442067';      // numéro WhatsApp de support
var APP_NAME='Mon Carnet Digital';
var OWNER_NAME='L’éditeur de l’application';
var XV={};                           // vues supplémentaires
var _r0=render0,_home=vHome,_more=vMore,_sales=vSales,_save=save;

/* ---------- rendu des vues supplémentaires ---------- */
render0=function(){
  if(!locked&&XV[tab]){
    var t=tab;tab='more';_r0();tab=t;
    $('app').innerHTML=langBtn()+XV[t]();
    return;
  }
  _r0();
};
function back(t){return '<button class="ghost small" onclick="go(\''+(t||'more')+'\')" style="margin-bottom:8px">← Retour</button>'}
function T(s){return typeof tr==='function'?tr(s):s}
function wa(num,text){var n=String(num||'').replace(/\D/g,'');if(n.length===9)n='237'+n;return 'https://wa.me/'+n+'?text='+encodeURIComponent(text)}

/* ---------- données de démo ---------- */
window.loadDemo=function(){
  if(S.sales.length||S.products.length||S.clients.length)return;
  var t=today(),c1=uid(),c2=uid(),p1=uid(),p2=uid(),p3=uid(),p4=uid();
  S.shop='Boutique Démo';
  S.products=[
    {id:p1,name:'Riz 25kg',qty:12,min:5,price:18000,cost:15500},
    {id:p2,name:'Huile 1L',qty:3,min:5,price:1500,cost:1200},
    {id:p3,name:'Savon',qty:40,min:10,price:300,cost:200},
    {id:p4,name:'Sucre 1kg',qty:2,min:5,price:800,cost:650}];
  S.clients=[
    {id:c1,name:'Maman Josiane',phone:'677000001',balance:12500,due:addDays(t,-3),history:[{d:addDays(t,-6),t:'dette',a:12500,n:'Riz + huile'}]},
    {id:c2,name:'Papa Eric',phone:'677000002',balance:8000,history:[{d:t,t:'dette',a:8000,n:'Sucre et savon'}]}];
  S.sales=[
    {id:uid(),date:t,label:'Riz 25kg x1',amount:18000,pid:p1,qty:1,cid:'',time:'08:40',emp:'',cost:15500,nc:0},
    {id:uid(),date:t,label:'Huile 1L x4',amount:6000,pid:p2,qty:4,cid:'',time:'09:15',emp:'',cost:4800,nc:0},
    {id:uid(),date:t,label:'Savon x5',amount:1500,pid:p3,qty:5,cid:'',time:'10:02',emp:'',cost:1000,nc:0},
    {id:uid(),date:t,label:'Riz + huile',amount:12500,pid:'',qty:1,cid:c1,time:'10:30',emp:'',cost:0,nc:1,client:'Maman Josiane'}];
  S.exp=[{id:uid(),date:t,label:'Transport',amount:2000}];
  S.onb=1;save();
};
window.startDemo=function(){loadDemo();go('home');note('Exemple chargé. Effacez-le dans Plus quand vous voulez.')};

/* ---------- démarrage guidé (3 étapes) ---------- */
var OB={step:1,rows:[{},{},{}]};
function needOnb(){return !S.onb&&!S.shop&&!S.sales.length&&!S.products.length&&!S.clients.length&&role!=='emp'}
window.obNext=function(){
  if(OB.step===1){
    var n=$('ob-shop').value.trim();
    if(!n){note('Indiquez le nom de la boutique.');return}
    S.shop=n;save();OB.step=2;render();return;
  }
  if(OB.step===2){
    var added=0;
    for(var i=0;i<3;i++){
      var nm=($('ob-n'+i).value||'').trim(),pr=parseFloat($('ob-p'+i).value),q=parseInt($('ob-q'+i).value,10);
      if(!nm)continue;
      S.products.push({id:uid(),name:nm,qty:isNaN(q)?0:q,min:3,price:isNaN(pr)?0:pr,cost:0});added++;
    }
    save();OB.step=3;render();return;
  }
};
window.obSkip=function(){S.onb=1;save();go('home')};
window.obFinish=function(){S.onb=1;save();go('sales')};
function vOnb(){
  var h='<h1>Bienvenue 👋</h1><p class="sub">Étape '+OB.step+' sur 3. Cela prend 1 minute.</p>';
  if(OB.step===1){
    h+='<div class="card"><div class="t">Comment s’appelle votre boutique ?</div><label>Nom de la boutique</label><input id="ob-shop" placeholder="Ex. Boutique Adèle"><button class="full" onclick="obNext()">Continuer</button></div>';
  }else if(OB.step===2){
    h+='<div class="card"><div class="t">Vos 3 premiers produits</div><p class="m">Vous pourrez en ajouter d’autres dans Stock. Laissez vide pour passer.</p>';
    for(var i=0;i<3;i++)h+='<label>Produit '+(i+1)+'</label><input id="ob-n'+i+'" placeholder="Ex. Sucre 1 kg"><div class="row"><input id="ob-p'+i+'" type="number" inputmode="numeric" placeholder="Prix de vente"><input id="ob-q'+i+'" type="number" inputmode="numeric" placeholder="Quantité"></div>';
    h+='<button class="full" onclick="obNext()">Continuer</button></div>';
  }else{
    h+='<div class="card"><div class="t">C’est prêt ✅</div><p class="m">Enregistrez maintenant votre première vente. Le stock et les dettes se mettent à jour tout seuls.</p><button class="full" onclick="obFinish()">Ajouter ma première vente</button></div>';
  }
  if(OB.step<3)h+='<button class="ghost full" onclick="obSkip()">Passer, je ferai plus tard</button>';
  h+='<button class="ghost full" onclick="go(\'tuto\')">▶ Voir comment ça marche (35 s)</button><button class="ghost full" onclick="go(\'reprise\')">📒 Reprendre mon cahier papier</button><button class="ghost full" onclick="startDemo()">Voir un exemple rempli</button>';
  return h;
}

/* ---------- fiabilité client + relances groupées ---------- */
function nrm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}
function rel(c){
  var h=c.history||[],pay=h.filter(function(x){return x.t==='paiement'}).length,dt=h.filter(function(x){return x.t==='dette'}).length;
  if(late(c))return {t:'À risque',k:'neg',w:3};
  if(pay>=2)return {t:'Fiable',k:'pos',w:1};
  if(c.balance>0&&dt>=1&&pay===0)return {t:'À surveiller',k:'',w:2};
  return {t:'Nouveau',k:'',w:2};
}
window.bumpRel=function(id){S.rel=S.rel||{};S.rel[id]=(S.rel[id]||0)+1;save();setTimeout(render,600)};
function relMsg(c){
  var n=(S.rel&&S.rel[c.id])||0,sh=S.shop||'la boutique',a=fmt(c.balance),nm=c.name;
  if(n===0)return 'Bonjour '+nm+', petit rappel amical : votre solde chez '+sh+' est de '+a+'. Merci de passer régler quand vous pouvez.';
  if(n===1)return 'Bonjour '+nm+', nous vous avons déjà écrit : votre solde chez '+sh+' est toujours de '+a+'. Merci de régler cette semaine ou de nous dire quand vous pouvez payer.';
  return 'Bonjour '+nm+', dernier rappel : '+a+' restent à payer chez '+sh+'. Merci de régler dès aujourd’hui ou de nous contacter pour un arrangement. Sans réponse, nous ne pourrons plus accorder de crédit.';
}
XV.relance=function(){
  if(!isPro())return back('debts')+proWall('Relances WhatsApp','Envoyez un rappel poli à chaque client qui vous doit de l’argent. Le ton monte d’un cran à chaque relance.');
  var l=S.clients.filter(function(c){return c.balance>0}).sort(function(a,b){return (late(b)?1:0)-(late(a)?1:0)||b.balance-a.balance});
  var h=back('debts')+'<h1>Relances</h1><p class="sub">Un clic par client. Le ton monte d’un cran à chaque relance.</p>';
  h+='<div class="card">';
  h+=l.length?l.map(function(c){
    var r=rel(c),n=(S.rel&&S.rel[c.id])||0,tone=n===0?'amical':(n===1?'ferme':'dernier rappel');
    var btn=c.phone?'<a class="btn small" style="padding:6px 10px;font-size:14px" target="_blank" rel="noopener" onclick="bumpRel(\''+c.id+'\')" href="'+wa(c.phone,relMsg(c))+'">Relancer</a>':'<a class="btn small" style="padding:6px 10px;font-size:14px" target="_blank" rel="noopener" onclick="bumpRel(\''+c.id+'\')" href="'+wa('',relMsg(c))+'">Relancer</a><div class="m">Pas de numéro : choisissez le contact dans WhatsApp</div>';
    return '<div class="item"><div><div class="t">'+esc(c.name)+'</div><div class="m"><span class="tag"'+(r.k==='neg'?' style="background:#f6d5d2;color:var(--red)"':'')+'>'+r.t+'</span> · ton : '+tone+(late(c)?' · en retard':'')+'</div></div><div style="text-align:right"><div class="amt neg">'+fmt(c.balance)+'</div>'+btn+'</div></div>';
  }).join(''):'<div class="empty">Aucun client ne vous doit d’argent. 👏</div>';
  return h+'</div><p class="m">Fiabilité : « Fiable » = au moins 2 paiements sans retard. « À risque » = date promise dépassée.</p>';
};

/* ---------- conseil de la semaine ---------- */
function weekTip(){
  if(S.sales.length<3)return '';
  var from=addDays(today(),-7),q={},cr=0,tot=0;
  S.sales.forEach(function(s){if(s.date>=from){tot+=s.amount;if(s.client)cr+=s.amount;if(s.pid)q[s.pid]=(q[s.pid]||0)+(s.qty||1)}});
  var best=Object.keys(q).sort(function(a,b){return q[b]-q[a]})[0],bp=S.products.filter(function(p){return p.id===best})[0];
  var low=S.products.filter(function(p){return p.qty<=p.min});
  if(bp&&bp.qty<=bp.min)return '📈 '+esc(bp.name)+' est votre produit le plus vendu cette semaine et il est presque fini ('+bp.qty+'). Recommandez-le vite.';
  if(low.length)return '📦 À recommander bientôt : '+low.slice(0,3).map(function(p){return esc(p.name)}).join(', ')+'.';
  if(tot>0&&cr/tot>0.4)return '⚠️ '+Math.round(cr/tot*100)+' % de vos ventes de la semaine sont à crédit. Relancez vos clients avant de faire de nouveaux crédits.';
  if(bp)return '⭐ Produit star de la semaine : '+esc(bp.name)+' ('+q[best]+' vendus). Gardez toujours du stock.';
  return '';
}

/* ---------- accueil ---------- */
vHome=function(){
  if(!S.onb&&(OB.on||needOnb())){OB.on=true;return vOnb()}
  var h=_home(),top='',tail='';
  if(!S.sales.length&&role!=='emp')top+='<div class="card" style="border-color:var(--gold)"><div class="t">Commencez ici</div><p class="m">Notez votre première vente en 10 secondes.</p><button class="full" style="margin-top:0" onclick="go(\'sales\')">Ajouter ma première vente</button>'+'<button class="ghost full" onclick="go(\'reprise\')">📒 Reprendre mon cahier papier</button><button class="ghost full" onclick="go(\'tuto\')">▶ Voir comment ça marche (35 s)</button>'+((!S.products.length&&!S.clients.length)?'<button class="ghost full" onclick="startDemo()">Voir un exemple rempli</button>':'')+'</div>';
  top+=bkCard();
  var tip=weekTip();if(tip&&role!=='emp')top+='<div class="card"><div class="t">Conseil de la semaine</div><p class="m" style="margin:4px 0 0">'+tip+'</p></div>';
  var nd=S.clients.filter(function(c){return c.balance>0}).length;
  if(nd&&role!=='emp')tail+='<button class="ghost full" onclick="go(\'relance\')">📲 Relancer mes clients ('+nd+')</button>';
  var nl=S.clients.filter(late).length,tdebt=totalDebt();
  h=h.replace(/(<div class="big">)([^<]*?)\s?FCFA(<\/div>)/,'$1$2 <i>FCFA</i>$3');
  if(tdebt>0&&role!=='emp')h=h.replace('</div></div><div class="grid">','</div><div class="hero-row"><span class="late-chip">'+(nl?nl+' client'+(nl>1?'s':'')+' en retard':'Aucun retard')+'</span><button onclick="go(\'relance\')">Relancer</button></div></div><div class="grid">');
  h=h.replace('<div class="card"><b class="neg">'+nl+' client','<div class="card" style="display:none"><b class="neg">'+nl+' client');
  var i=h.indexOf('<div class="hero">');
  return h.slice(0,i)+top+h.slice(i)+tail+'<button class="fab" onclick="go(\'sales\')">'+IC.plus+'Nouvelle vente</button>';
};

/* ---------- dictée vocale ---------- */
var NUM={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10};
function parseVoice(t){
  t=nrm(t);var m=/^(\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\s+(.+?)(?:\s+(?:a|pour|chez)\s+(.+))?$/.exec(t);
  if(!m)return {item:t,qty:1,who:''};
  return {qty:/^\d+$/.test(m[1])?parseInt(m[1],10):NUM[m[1]],item:m[2],who:m[3]||''};
}
var listening=false;
function applyText(txt,soft){
  var v=parseVoice(txt);
  var p=S.products.filter(function(x){var a=nrm(x.name);return v.item.indexOf(a)>-1||a.indexOf(v.item.replace(/s$/,''))>-1||a.split(' ').some(function(w){return w.length>2&&v.item.indexOf(w)>-1})})[0];
  if(soft&&!p)return false;
  if($('sq'))$('sq').value=v.qty;
  if(p&&$('sp')){$('sp').value=p.id;if($('sl'))$('sl').value=p.name+' x'+v.qty}
  else if($('sl'))$('sl').value=txt;
  if(typeof calc==='function')calc();
  if(v.who){var c=S.clients.filter(function(x){var a=nrm(x.name);return a.indexOf(v.who)>-1||v.who.indexOf(a)>-1})[0];if(c&&$('sc')){$('sc').value=c.id;cartCid=c.id}}
  return true;
}
function setMic(on){var m=$('micbtn');if(m)m.innerHTML=on?'🎤 Je vous écoute… parlez maintenant':'🎤 Dicter la vente'}
function inFrame(){try{return window.top!==window.self}catch(e){return true}}
function micFallback(msg){if(inFrame())msg='Cette page de test bloque le micro. Ouvrez l’application directement dans Chrome pour dicter. En attendant, utilisez le micro de votre clavier dans « Description ».';note(msg);var d=$('sl');if(d)try{d.focus()}catch(e){}}
window.dictate=function(){
  if(listening)return;
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){micFallback('Dictée non disponible ici. Tapez dans « Description » et utilisez le micro de votre clavier.');return}
  var r=new SR(),got=false,failed=false;r.lang='fr-FR';r.interimResults=false;r.maxAlternatives=1;
  listening=true;setMic(true);
  r.onresult=function(e){got=true;var txt=e.results[0][0].transcript;applyText(txt,false);note('Entendu : « '+txt+' ». Vérifiez puis appuyez sur Enregistrer.')};
  r.onerror=function(e){failed=true;var c=e&&e.error;
    if(c==='not-allowed'||c==='service-not-allowed')micFallback('Micro bloqué. Autorisez le micro pour ce site dans Chrome, ou utilisez le micro de votre clavier dans « Description ».');
    else if(c==='no-speech')note('Je n’ai rien entendu. Appuyez une seule fois, puis parlez tout de suite.');
    else if(c==='network')note('La dictée demande une connexion internet.');
    else if(c!=='aborted')micFallback('Dictée impossible. Utilisez le micro de votre clavier dans « Description ».')};
  r.onend=function(){listening=false;setMic(false);if(!got&&!failed)note('Je n’ai rien entendu. Appuyez une seule fois, puis parlez tout de suite.')};
  try{r.start()}catch(e){listening=false;setMic(false);micFallback('Dictée impossible. Utilisez le micro de votre clavier dans « Description ».')}
};
/* micro du clavier : la description est analysée quand on quitte le champ */
document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='sl'&&$('sp')&&!$('sp').value&&e.target.value.trim()){
    if(applyText(e.target.value.trim(),true))note('Produit reconnu. Vérifiez puis appuyez sur Enregistrer.');
  }
});
vSales=function(){
  var h=_sales(),b='<button id="micbtn" class="ghost full" style="margin:0 0 6px" onclick="dictate()">🎤 Dicter la vente</button>';
  return h.replace('<label>Description</label>',b+'<label>Description</label>');
};

/* ---------- pages légales ---------- */
XV.cgu=function(){return back()+'<h1>Conditions d’utilisation</h1><p class="sub">Dernière mise à jour : décembre 2026</p><div class="card"><p class="m"><b>1. Service.</b> '+APP_NAME+' aide un commerçant à noter ses ventes, son stock et les dettes de ses clients. Ce n’est ni un logiciel comptable officiel ni un conseil financier.</p><p class="m"><b>2. Vos données.</b> Elles restent sur votre téléphone. Si vous activez la sauvegarde cloud, une copie chiffrée en transit est stockée à votre nom. Faites des sauvegardes régulières : en cas de perte du téléphone sans sauvegarde cloud, les données ne peuvent pas être récupérées.</p><p class="m"><b>3. Abonnement Pro.</b> Le Pro coûte 1 500 FCFA par mois, payé par mobile money. Aucun remboursement après activation du code, sauf erreur de notre part. Sans Pro, vos ventes, stock et dettes restent accessibles.</p><p class="m"><b>4. Responsabilité.</b> Vous êtes responsable de l’exactitude de ce que vous saisissez et des messages que vous envoyez à vos clients. Le service est fourni « en l’état », sans garantie de disponibilité continue.</p><p class="m"><b>5. Attestation d’activité.</b> Elle est générée à partir de vos propres saisies. Elle n’est pas certifiée et ne remplace pas un document comptable.</p><p class="m"><b>6. Contact.</b> Questions : WhatsApp au +'+SUPPORT_WA+'.</p></div>'};
XV.privacy=function(){return back()+'<h1>Confidentialité</h1><p class="sub">Dernière mise à jour : décembre 2026</p><div class="card"><p class="m"><b>Ce que nous collectons.</b> Sans compte : rien. Vos données restent dans votre téléphone. Avec la sauvegarde dans le nuage (facultative, Pro) : l’identifiant de votre boutique et une copie chiffrée de vos données, que nous ne pouvons pas lire.</p><p class="m"><b>Pourquoi.</b> Uniquement pour vous permettre de retrouver vos données et vérifier votre abonnement. Nous ne vendons pas vos données et ne les partageons pas.</p><p class="m"><b>Vos clients.</b> Les noms et numéros que vous saisissez sont ceux de vos propres clients. Utilisez-les seulement pour votre commerce, comme les rappels de paiement.</p><p class="m"><b>Messages WhatsApp.</b> Ils s’ouvrent dans WhatsApp sur votre téléphone. Nous ne les lisons pas.</p><p class="m"><b>Suppression.</b> « Effacer toutes les données » (dans Plus) vide votre téléphone. Pour supprimer aussi la copie cloud, écrivez-nous sur WhatsApp au +'+SUPPORT_WA+'.</p></div>'};

/* ---------- sauvegarde cloud (Supabase) + abonnement vérifié par serveur ---------- */
var CLOUD={url:'',key:''};   // à remplir : voir GUIDE-CLOUD.md
function cs(){try{return JSON.parse(localStorage.getItem('carnet_cloud'))||{}}catch(e){return{}}}
function scs(o){try{localStorage.setItem('carnet_cloud',JSON.stringify(o))}catch(e){}}
function cfg(){return !!(CLOUD.url&&CLOUD.key)}
function tok(){
  var c=cs();if(!c.token)return Promise.reject();
  if(Date.now()<(c.exp||0)-60000)return Promise.resolve(c.token);
  return fetch(CLOUD.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CLOUD.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:c.refresh})})
   .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){c.token=j.access_token;c.refresh=j.refresh_token;c.exp=Date.now()+j.expires_in*1000;scs(c);return c.token});
}
function api(path,opt){
  return tok().then(function(t){opt=opt||{};opt.headers=Object.assign({apikey:CLOUD.key,Authorization:'Bearer '+t,'Content-Type':'application/json'},opt.headers||{});return fetch(CLOUD.url+path,opt)});
}
function exportData(){var o=Object.assign({},S,{pin:'',epin:'',ntfy:''});o.products=S.products.map(function(p){var q=Object.assign({},p);delete q.pic;return q});return o}
/* ---------- sauvegarde : rappel hebdomadaire, partage, licence qui suit ---------- */
function dMin(a,b){return a&&b?(a<b?a:b):(a||b||'')}
function dMax(a,b){return a&&b?(a>b?a:b):(a||b||'')}
window.lic=function(p,keep){return {sid:(p&&p.sid)||keep.sid,first:dMin(p&&p.first,keep.first),proUntil:dMax(p&&p.proUntil,keep.proUntil)}};
function bkDays(){return S.bk?-daysLeft(S.bk):999}
function bkMark(){S.bk=today();S.bkSnooze='';save()}
window.bkShare=function(){
  var txt=JSON.stringify(exportData()),name='carnet-sauvegarde-'+today()+'.json',f=null;
  try{f=new File([txt],name,{type:'application/json'})}catch(e){}
  var done=function(){bkMark();render();note('Sauvegarde enregistrée. Gardez ce message précieusement.')};
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Sauvegarde '+(S.shop||'Mon Carnet')}).then(done).catch(function(){});return}
  if(navigator.share){navigator.share({text:txt}).then(done).catch(function(){});return}
  bkCopy();
};
window.bkCopy=function(){
  var txt=JSON.stringify(exportData());
  try{navigator.clipboard.writeText(txt).then(function(){bkMark();render();note('Texte copié. Collez-le dans WhatsApp ou vos notes.')}).catch(function(){note('Copie impossible. Appuyez sur le texte, puis Copier.')})}catch(e){note('Copie impossible. Appuyez sur le texte, puis Copier.')}
};
window.bkLater=function(){S.bkSnooze=addDays(today(),3);save();render()};
function bkCard(){
  if(role==='emp'||(S.sales.length+S.clients.length)<3)return '';
  var d=bkDays();if(d<=7)return '';
  if(S.bkSnooze&&S.bkSnooze>today())return '';
  return '<div class="card" style="border-color:var(--gold)"><div class="t">💾 Sauvegardez votre carnet</div><p class="m" style="margin:4px 0 10px">'+(S.bk?'Dernière sauvegarde il y a '+d+' jours.':'Vous n’avez encore jamais sauvegardé.')+' Si le téléphone est perdu ou en panne, vos ventes et vos dettes sont perdues. Envoyez la copie sur WhatsApp, à vous-même ou à un proche.</p><button class="full" style="margin-top:0" onclick="bkShare()">Envoyer ma sauvegarde</button><button class="ghost full" onclick="bkLater()">Plus tard</button></div>';
}
window.cloudSend=function(){
  var e=$('cl-email').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e)){note('Adresse e-mail non valide.');return}
  fetch(CLOUD.url+'/auth/v1/otp',{method:'POST',headers:{apikey:CLOUD.key,'Content-Type':'application/json'},body:JSON.stringify({email:e,create_user:true})})
   .then(function(r){if(!r.ok)throw 0;var c=cs();c.pending=e;scs(c);render();note('Code envoyé à '+e+'. Regardez vos e-mails (et les spams).')}).catch(function(){note('Envoi impossible. Vérifiez la connexion.')});
};
window.cloudVerify=function(){
  var c=cs(),code=$('cl-code').value.trim();if(!code)return;
  fetch(CLOUD.url+'/auth/v1/verify',{method:'POST',headers:{apikey:CLOUD.key,'Content-Type':'application/json'},body:JSON.stringify({type:'email',email:c.pending,token:code})})
   .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){scs({email:c.pending,uid:j.user&&j.user.id,token:j.access_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1000});render();note('Connecté. Appuyez sur Sauvegarder maintenant.');cloudSub(true)})
   .catch(function(){note('Code incorrect ou expiré.')});
};
window.cloudPush=function(silent){
  var c=cs();if(!c.uid)return;
  api('/rest/v1/backups?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({user_id:c.uid,data:exportData(),updated_at:new Date().toISOString()})})
   .then(function(r){if(!r.ok)throw 0;c=cs();c.last=new Date().toISOString();scs(c);if(!silent){render();note('Sauvegarde cloud faite.')}}).catch(function(){if(!silent)note('Sauvegarde impossible pour le moment.')});
};
window.cloudPull=function(){
  ask('clpull','Cela remplace les données de ce téléphone.',function(){
    api('/rest/v1/backups?select=data,updated_at&limit=1').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){
      if(!a.length){note('Aucune sauvegarde trouvée.');return}
      var p=a[0].data;if(!(p&&p.sales&&p.products&&p.clients))throw 0;
      var o=S.pin,oe=S.epin,nf=S.ntfy,sd=S.sid,fi=S.first,pu=S.proUntil;
      S=p;S.ntfy=nf||'';S.sid=sd;S.first=fi;S.proUntil=pu;S.pin=o||'';S.epin=oe||'';S.exp=S.exp||[];S.onb=1;_save();go('home');note('Données restaurées depuis le cloud.');
    }).catch(function(){note('Restauration impossible.')});
  });
};
window.cloudSub=function(silent){
  api('/rest/v1/subscriptions?select=pro_until&limit=1').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){
    var u=a[0]&&a[0].pro_until;
    if(u&&u>(S.proUntil||'')){S.proUntil=u;_save();render();note('Pro activé jusqu’au '+dfr(u))}
    else if(!silent)note('Aucun nouvel abonnement trouvé.');
  }).catch(function(){if(!silent)note('Vérification impossible.')});
};
window.cloudOut=function(){scs({});render();note('Déconnecté.')};
var pt=0;
save=function(){_save();if(cfg()&&cs().uid){clearTimeout(pt);pt=setTimeout(function(){cloudPush(true)},5000)}};
XV.cloud=function(){
  var c=cs(),h=back()+'<h1>Sauvegarde cloud</h1><p class="sub">Retrouvez vos données si vous perdez ou changez de téléphone.</p><div class="card">';
  if(!cfg())return h+'<p class="m">Cette fonction n’est pas encore activée sur cette version. En attendant, utilisez « Sauvegarder mes données » dans Plus.</p></div>';
  if(c.uid){
    h+='<div class="t">Connecté : '+esc(c.email)+'</div><p class="m">'+(c.last?'Dernière sauvegarde : '+new Date(c.last).toLocaleString('fr-FR'):'Pas encore de sauvegarde.')+' Ensuite, chaque modification est sauvegardée automatiquement.</p><button class="full" onclick="cloudPush()">Sauvegarder maintenant</button><button class="ghost full" onclick="cloudPull()">Restaurer depuis le cloud</button><button class="ghost full" onclick="cloudSub()">Vérifier mon abonnement</button><button class="ghost full" onclick="cloudOut()">Se déconnecter</button>';
  }else if(c.pending){
    h+='<div class="t">Entrez le code reçu par e-mail</div><label>Code</label><input id="cl-code" inputmode="numeric" autocomplete="one-time-code" placeholder="Code à 6 à 8 chiffres"><button class="full" onclick="cloudVerify()">Valider</button><button class="ghost full" onclick="scs({});render()">Changer d’e-mail</button>';
  }else{
    h+='<div class="t">Votre e-mail</div><p class="m">Nous vous envoyons un code, sans mot de passe.</p><label>E-mail</label><input id="cl-email" type="email" autocomplete="email" placeholder="vous@exemple.com" style="text-transform:none"><button class="full" onclick="cloudSend()">Recevoir mon code</button>';
  }
  return h+'</div>';
};
window.scs=scs;

/* ---------- page Plus ---------- */
vMore=function(){
  var h=_more();
  var old='<div class="card"><div class="t">Installer sur l’iPhone</div><p class="m">Dans Safari, appuyez sur Partager, puis sur « Sur l’écran d’accueil ».</p></div>';
  var inst='<div class="card"><div class="t">Installer sur le téléphone</div><p class="m"><b>Android :</b> dans Chrome, appuyez sur ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».<br><b>iPhone :</b> dans Safari, appuyez sur Partager puis « Sur l’écran d’accueil ».</p></div>';
  h=h.replace(old,inst);
  var cl='<div class="card"><div class="t">Sauvegarde cloud</div><p class="m">'+(cs().uid?'Connecté : '+esc(cs().email):'Gardez vos données en sécurité même si vous changez de téléphone.')+'</p><button class="full" style="margin-top:0" onclick="go(\'cloud\')">Ouvrir</button></div>';
  h=h.replace('<div class="card"><div class="t">Sauvegarder mes données',cl+'<div class="card"><div class="t">Sauvegarder mes données');
  var help='<div class="card"><div class="t">Aide et informations</div><button class="ghost full" style="margin-top:8px" onclick="go(\'tuto\')">▶ Voir la vidéo (35 s)</button><a class="btn" style="display:block;margin-top:8px" target="_blank" rel="noopener" href="'+wa(SUPPORT_WA,'Bonjour, j’ai besoin d’aide avec Mon Carnet.\nBoutique : '+(S.shop||'sans nom')+'\nIdentifiant : '+S.sid)+'">💬 Contacter le support WhatsApp</a><div class="row" style="margin-top:8px"><button class="ghost" onclick="go(\'cgu\')">Conditions</button><button class="ghost" onclick="go(\'privacy\')">Confidentialité</button></div><p class="m" style="margin:10px 0 0">Version 2.0</p></div>';
  var k=h.lastIndexOf('<div class="card"><button class="ghost full"');
  return k>-1?h.slice(0,k)+help+h.slice(k):h+help;
};


/* ---------- v2 : navigation, en-tête, bilan graphique ---------- */
var A='fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
var IC={
 home:'<svg viewBox="0 0 24 24" '+A+'><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
 sales:'<svg viewBox="0 0 24 24" '+A+'><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
 stock:'<svg viewBox="0 0 24 24" '+A+'><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
 debts:'<svg viewBox="0 0 24 24" '+A+'><path d="M16 20v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1"/><circle cx="10" cy="7.5" r="3.5"/><path d="M20 20v-1a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8"/></svg>',
 bilan:'<svg viewBox="0 0 24 24" '+A+'><path d="M5 20v-6M12 20V5M19 20v-9"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="#E8C15A" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
 gear:'<svg viewBox="0 0 24 24" '+A+'><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
};
for(var q=TABS.length-1;q>=0;q--)if(TABS[q][0]==='more')TABS.splice(q,1);
langBtn=function(){
  var g=role==='emp'?'':'<button class="ghost small gear" aria-label="Réglages" onclick="go(\'more\')">'+IC.gear+'</button>';
  return '<div class="topbar"><button class="ghost small" onclick="setLang()">'+(S.lang==='en'?'Français':'English')+'</button>'+g+'</div>';
};
function decorateFcfa(){var l=document.querySelectorAll('.stat b,.hero .big');for(var k=0;k<l.length;k++){if(!l[k].querySelector('i')&&/ FCFA$/.test(l[k].textContent))l[k].innerHTML=l[k].textContent.replace(/ FCFA$/,' <i>FCFA</i>')}}
function decorateNav(){
  var bs=document.querySelectorAll('#nav button');
  for(var k=0;k<bs.length;k++){var m=/go\('(\w+)'\)/.exec(bs[k].getAttribute('onclick')||''),sp=bs[k].querySelector('span');if(m&&IC[m[1]]&&sp)sp.innerHTML=IC[m[1]]}
}
var _rr=render;
render=function(){_rr();decorateNav();decorateFcfa();if(tab==='prix'&&typeof pxPreview==='function')pxPreview()};

function weekChart(){
  var t=today(),days=[],i;
  for(i=6;i>=0;i--)days.push(addDays(t,-i));
  var v=days.map(function(d){return dayTotal(d)}),mx=Math.max.apply(null,v.concat([1])),pk=v.indexOf(Math.max.apply(null,v));
  var nm=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
  var svg='<svg viewBox="0 0 350 118" width="100%" role="img" aria-label="Ventes des 7 derniers jours"><line x1="0" y1="90" x2="350" y2="90" stroke="var(--line)"/>';
  v.forEach(function(x,k){
    var h=Math.round(x/mx*76),xx=8+k*49,fill=k===6?'var(--ink)':(k===pk&&x>0?'var(--cta)':'var(--bar)');
    svg+='<rect x="'+xx+'" y="'+(90-h)+'" width="30" height="'+h+'" rx="6" fill="'+fill+'"/>';
    svg+='<text x="'+(xx+15)+'" y="108" text-anchor="middle" font-size="12" fill="var(--mute)"'+(k===6?' font-weight="700"':'')+'>'+(k===6?'Auj.':nm[new Date(days[k]+'T12:00:00').getDay()])+'</text>';
    if(x>0&&(k===pk||k===6))svg+='<text x="'+(xx+15)+'" y="'+(90-h-5)+'" text-anchor="middle" font-size="11" font-weight="600" fill="var(--ink)">'+Math.round(x/1000)+'</text>';
  });
  return '<div class="card"><div class="t">Ventes sur 7 jours</div><p class="m" style="margin:2px 0 8px">en milliers de FCFA</p>'+svg+'</svg></div>';
}
var _bilan=vBilan;
vBilan=function(){var h=_bilan();if(h.indexOf('Fonction Pro')>-1)return h;var i=h.indexOf('<div class="grid">');return i>-1?h.slice(0,i)+weekChart()+h.slice(i):h};
var _debts=vDebts;
vDebts=function(){
  var h=_debts(),n=S.clients.filter(function(c){return c.balance>0}).length,nl=S.clients.filter(late).length;
  if(!n||role==='emp')return h;
  var j=h.indexOf('</p>');
  return j>-1?h.slice(0,j+4)+'<button class="full navy" style="margin:0 0 14px" onclick="go(\'relance\')">📲 '+(nl?(nl>1?'Relancer les '+nl+' retards':'Relancer le retard'):'Relancer mes clients')+'</button>'+h.slice(j+4):h;
};


/* ---------- WhatsApp sans numéro : ouvrir le choix de contact du téléphone ---------- */
document.addEventListener('click',function(e){
  var a=e.target&&e.target.closest?e.target.closest('a[href^="https://wa.me/"]'):null;if(!a)return;
  var u;try{u=new URL(a.href)}catch(x){return}
  if(u.pathname.replace(/\//g,'')!=='')return;          /* un numéro est présent : lien normal */
  var text=u.searchParams.get('text')||'';
  if(navigator.share){e.preventDefault();navigator.share({text:text}).catch(function(){})}
  else if(/Android|iPhone|iPad/i.test(navigator.userAgent)){a.href='whatsapp://send?text='+encodeURIComponent(text)}
},true);


/* ---------- outils malins : caisse du soir, réassort, catalogue, objectif, produits stars ---------- */
function cashToday(){
  var t=today(),cs=0,dp=0,ex=0;
  S.sales.forEach(function(s){if(s.date===t&&!s.client&&(!s.pay||s.pay==='Espèces'))cs+=s.amount});
  S.clients.forEach(function(c){(c.history||[]).forEach(function(h){if(h.d===t&&h.t==='paiement')dp+=h.a})});
  (S.exp||[]).forEach(function(e){if(e.date===t)ex+=e.amount});
  return {cs:cs,dp:dp,ex:ex};
}
function gapHtml(g){return g===0?'<b class="pos">Caisse juste ✓</b>':(g>0?'<b class="pos">Excédent de '+fmt(g)+'</b>':'<b class="neg">Manque de '+fmt(-g)+'</b>')}
XV.outils=function(){
  var tool=function(t,d,id){return '<div class="card"><div class="t">'+t+'</div><p class="m">'+d+'</p><button class="full navy" style="margin-top:0" onclick="go(\''+id+'\')">Ouvrir</button></div>'};
  return back('home')+'<h1>Outils malins</h1><p class="sub">Pour mieux gérer la boutique chaque jour.</p>'
   +'<div class="card"><div class="t">Objectif de vente du jour</div><p class="m">Une barre de progression s’affiche sur l’accueil. Laissez vide pour la retirer.</p><label>Objectif (FCFA)</label><input id="goal" type="number" inputmode="numeric" min="0" value="'+(S.goal||'')+'" placeholder="Ex. 50000"><button class="full" onclick="saveGoal()">Enregistrer l’objectif</button></div>'
   +tool('Caisse du soir','Comptez l’argent en caisse et voyez tout de suite s’il manque ou s’il y a trop.','caisse')
   +tool('Commander au fournisseur','L’app calcule ce qu’il faut recommander d’après vos ventes, puis prépare le message WhatsApp.','reassort')
   +tool('Catalogue de prix','Envoyez votre liste de prix du jour à vos clients sur WhatsApp.','catalogue');
};
window.saveGoal=function(){var v=parseFloat($('goal').value);S.goal=(isNaN(v)||v<=0)?0:v;save();note(S.goal?'Objectif enregistré.':'Objectif retiré.')};

/* caisse */
XV.caisse=function(){
  var t=today(),c=cashToday(),rec=(S.cash&&S.cash[t])||{},open=rec.open||0,exp=open+c.cs+c.dp-c.ex;
  var h=back('outils')+'<h1>Caisse du soir</h1><p class="sub">Comptez l’argent en caisse avant de fermer.</p><div class="card">';
  h+='<label style="margin-top:0">Fond de caisse du matin (FCFA)</label><input id="ca-open" type="number" inputmode="numeric" min="0" value="'+(open||'')+'" placeholder="0" oninput="caCalc()">';
  h+='<div class="item"><div class="t">Ventes encaissées en espèces</div><div class="amt">'+fmt(c.cs)+'</div></div><div class="item"><div class="t">Dettes encaissées</div><div class="amt">'+fmt(c.dp)+'</div></div><div class="item"><div class="t">Dépenses du jour</div><div class="amt neg">− '+fmt(c.ex)+'</div></div>';
  h+='<div class="item"><div class="t">Argent attendu en caisse</div><div class="amt" id="ca-exp">'+fmt(exp)+'</div></div>';
  h+='<label>Argent compté (FCFA)</label><input id="ca-count" type="number" inputmode="numeric" min="0" value="'+(rec.counted!=null?rec.counted:'')+'" placeholder="Comptez les billets et pièces" oninput="caCalc()"><p id="ca-gap" style="margin:12px 0 0">'+(rec.counted!=null?gapHtml(rec.gap):'')+'</p>';
  h+='<button class="full" onclick="caSave()">Enregistrer la clôture</button></div>';
  var ks=Object.keys(S.cash||{}).sort().reverse().slice(0,7);
  if(ks.length)h+='<h2>Dernières clôtures</h2><div class="card">'+ks.map(function(k){var r=S.cash[k];return '<div class="item"><div><div class="t">'+dfr(k)+'</div><div class="m">Attendu '+fmt(r.expected)+' · Compté '+fmt(r.counted)+'</div></div><div style="text-align:right">'+gapHtml(r.gap)+'</div></div>'}).join('')+'</div>';
  return h+'<p class="m">Les ventes à crédit ne comptent pas : seul l’argent réellement reçu en espèces est attendu. Les paiements Orange Money et MTN MoMo sont aussi exclus.</p>';
};
window.caCalc=function(){
  var c=cashToday(),o=parseFloat($('ca-open').value)||0,exp=o+c.cs+c.dp-c.ex,v=$('ca-count').value;
  $('ca-exp').textContent=fmt(exp);
  $('ca-gap').innerHTML=v===''?'':gapHtml((parseFloat(v)||0)-exp);
};
window.caSave=function(){
  var v=$('ca-count').value;if(v===''){note('Indiquez l’argent compté.');return}
  var c=cashToday(),o=parseFloat($('ca-open').value)||0,exp=o+c.cs+c.dp-c.ex,n=parseFloat(v)||0;
  S.cash=S.cash||{};S.cash[today()]={open:o,counted:n,expected:exp,gap:n-exp};save();render();note('Clôture enregistrée.');
};

/* réassort */
function suggest(){
  var from=addDays(today(),-14),q={},out=[];
  S.sales.forEach(function(s){if(s.pid&&s.date>=from)q[s.pid]=(q[s.pid]||0)+(s.qty||1)});
  S.products.forEach(function(p){
    var avg=(q[p.id]||0)/14,days=avg>0?p.qty/avg:999;
    if(p.qty<=p.min||days<5){var target=Math.max(avg>0?Math.ceil(avg*10):0,p.min*2,5);out.push({p:p,n:Math.max(1,target-p.qty),days:days})}
  });
  return out.sort(function(a,b){return a.days-b.days});
}
var SUG=[];
function orderText(qs){
  var lines=SUG.map(function(x,i){return qs[i]>0?'- '+x.p.name+' : '+qs[i]:''}).filter(Boolean);
  return 'Bonjour, commande de '+(S.shop||'la boutique')+' :\n'+lines.join('\n')+'\nMerci de me confirmer la disponibilité et le prix.';
}
XV.reassort=function(){
  SUG=suggest();
  var h=back('outils')+'<h1>Commander au fournisseur</h1><p class="sub">Calculé d’après vos ventes des 14 derniers jours.</p>';
  if(!SUG.length)return h+'<div class="card"><div class="empty">Rien à recommander pour le moment. Tous vos produits ont assez de stock. 👍</div></div>';
  h+='<div class="card"><label style="margin-top:0">WhatsApp du fournisseur (facultatif)</label><input id="sup" type="tel" inputmode="tel" value="'+esc(S.sup||'')+'" placeholder="Ex. 6 77 00 00 00" oninput="roUpdate()"></div><div class="card">';
  h+=SUG.map(function(x,i){return '<div class="item" style="align-items:center"><div><div class="t">'+esc(x.p.name)+'</div><div class="m">Reste '+x.p.qty+(x.days<999?' · environ '+Math.max(0,Math.floor(x.days))+' jour(s)':'')+'</div></div><input id="ro-'+i+'" type="number" inputmode="numeric" min="0" value="'+x.n+'" style="width:92px;text-align:center" oninput="roUpdate()"></div>'}).join('');
  h+='</div><a id="ro-send" class="btn" style="display:block" target="_blank" rel="noopener" href="'+wa(S.sup,orderText(SUG.map(function(x){return x.n})))+'">Envoyer la commande sur WhatsApp</a><p class="m">Modifiez les quantités si besoin avant d’envoyer.</p>';
  return h;
};
window.roUpdate=function(){
  var qs=SUG.map(function(x,i){var e=$('ro-'+i);return e?(parseInt(e.value,10)||0):0}),s=$('sup');
  if(s){S.sup=s.value.trim();save()}
  var a=$('ro-send');if(a)a.href=wa(S.sup,orderText(qs));
};

/* catalogue */
function catText(sel){
  var l=S.products.filter(function(p,i){return p.price>0&&sel[i]}).map(function(p){return '• '+p.name+' : '+fmt(p.price)});
  return (S.shop||'Notre boutique')+' — prix du '+dfr(today())+' :\n'+l.join('\n')+'\nPassez ou répondez à ce message pour commander.';
}
XV.catalogue=function(){
  var h=back('outils')+'<h1>Catalogue de prix</h1><p class="sub">Cochez les produits à envoyer.</p>';
  var ps=S.products.map(function(p,i){return {p:p,i:i}}).filter(function(x){return x.p.price>0});
  if(!ps.length)return h+'<div class="card"><div class="empty">Ajoutez des produits avec un prix de vente dans l’onglet Stock.</div></div>';
  h+='<div class="card">'+ps.map(function(x){return '<label style="display:flex;align-items:center;gap:12px;margin:0;padding:12px 0;border-bottom:1px solid var(--line);color:var(--ink);font-size:17px"><input type="checkbox" id="ct-'+x.i+'" checked onchange="ctUpdate()" style="width:22px;height:22px;flex:none"><span style="flex:1">'+esc(x.p.name)+'</span><b>'+fmt(x.p.price)+'</b></label>'}).join('')+'</div>';
  h+='<a id="ct-send" class="btn" style="display:block" target="_blank" rel="noopener" href="'+wa('',catText(S.products.map(function(){return true})))+'">Envoyer sur WhatsApp</a><button class="ghost full" onclick="ctCopy()">Copier le texte</button>';
  return h;
};
function ctSel(){return S.products.map(function(p,i){var e=$('ct-'+i);return e?e.checked:false})}
window.ctUpdate=function(){var a=$('ct-send');if(a)a.href=wa('',catText(ctSel()))};
window.ctCopy=function(){
  var t=catText(ctSel());
  try{navigator.clipboard.writeText(t).then(function(){note('Texte copié.')}).catch(function(){note('Copie impossible. Utilisez le bouton WhatsApp.')})}catch(e){note('Copie impossible. Utilisez le bouton WhatsApp.')}
};

/* objectif sur l'accueil + bouton Outils */
function goalCard(){
  var g=S.goal||0;if(!g)return '';
  var d=dayTotal(today()),pc=Math.min(100,Math.round(d/g*100));
  return '<div class="card"><div class="t">Objectif du jour</div><p class="m" style="margin:2px 0 10px">'+fmt(d)+' sur '+fmt(g)+'</p><div class="goalbar"><i style="width:'+pc+'%"></i></div><p class="m" style="margin:8px 0 0">'+(pc>=100?'Objectif atteint 🎉':pc+' % de l’objectif')+'</p></div>';
}
var _home2=vHome;
vHome=function(){
  var h=_home2();if(h.indexOf('Bienvenue')>-1&&h.indexOf('class="hero"')<0)return h;
  if(h.indexOf('<h2>Plus gros soldes')>-1)h=h.replace('<h2>Plus gros soldes',goalCard()+'<h2>Plus gros soldes');
  if(role!=='emp')h=h.replace('<button class="fab"','<button class="ghost full" onclick="go(\'outils\')">🧰 Outils malins</button><button class="fab"');
  return h;
};

/* produits qui rapportent / qui dorment (Bilan) */
function starsCard(){
  var m=bmonth,agg={};
  S.sales.forEach(function(s){
    if(s.date.slice(0,7)!==m)return;
    var k=s.pid||('L:'+s.label),a=agg[k]||(agg[k]={name:'',rev:0,cost:0,qty:0,pid:s.pid});
    a.rev+=s.amount;a.cost+=s.cost||0;a.qty+=s.qty||1;
    var p=S.products.filter(function(x){return x.id===s.pid})[0];a.name=p?p.name:s.label;
  });
  var l=Object.keys(agg).map(function(k){return agg[k]}).filter(function(a){return a.pid}).sort(function(a,b){return (b.rev-b.cost)-(a.rev-a.cost)}).slice(0,3);
  var h='';
  if(l.length)h+='<div class="card"><div class="t">Produits qui rapportent</div>'+l.map(function(a,i){return '<div class="item"><div><div class="t">'+(i+1)+'. '+esc(a.name)+'</div><div class="m">'+a.qty+' vendu(s) · '+fmt(a.rev)+' de ventes</div></div><div class="amt pos">+ '+fmt(a.rev-a.cost)+'</div></div>'}).join('')+'</div>';
  var from=addDays(today(),-30),sold={};
  S.sales.forEach(function(s){if(s.pid&&s.date>=from)sold[s.pid]=1});
  var dorm=S.products.filter(function(p){return p.qty>0&&!sold[p.id]});
  if(dorm.length&&S.sales.length){
    var cap=dorm.reduce(function(a,p){return a+(p.cost||0)*p.qty},0);
    h+='<div class="card"><div class="t">Produits qui dorment</div><p class="m" style="margin:4px 0 0">Pas vendus depuis 30 jours : '+dorm.slice(0,4).map(function(p){return esc(p.name)}).join(', ')+(dorm.length>4?'…':'')+'.'+(cap>0?' Argent immobilisé : '+fmt(cap)+'.':'')+'</p></div>';
  }
  return h;
}
var _bilan2=vBilan;
vBilan=function(){var h=_bilan2();if(h.indexOf('Fonction Pro')>-1)return h;var i=h.indexOf('<div class="grid">');return i>-1?h.slice(0,i)+starsCard()+h.slice(i):h};


/* ---------- outils 2 : prix en masse, inventaire, résumé de semaine, sauvegarde fichier ---------- */
function r25(x){return Math.max(25,Math.round(x/25)*25)}
XV.prix=function(){
  var h=back('outils')+'<h1>Prix</h1><p class="sub">Ajustez vos prix quand les fournisseurs augmentent.</p>';
  h+='<div class="card"><div class="t">Augmenter ou baisser tous les prix</div><label>Variation en % (ex. 5 ou −3)</label><input id="px-pc" type="number" inputmode="decimal" value="5" oninput="pxPreview()"><label style="display:flex;align-items:center;gap:10px;margin-top:12px;color:var(--ink)"><input type="checkbox" id="px-r" checked onchange="pxPreview()" style="width:22px;height:22px;flex:none">Arrondir à 25 FCFA près</label><div id="px-list" style="margin-top:8px"></div><button class="full" onclick="pxApply()">Appliquer à tous les produits</button></div>';
  h+='<div class="card"><div class="t">Quel prix de vente ?</div><label>Prix d’achat (FCFA)</label><input id="pc-cost" type="number" inputmode="numeric" min="0" oninput="pcCalc()"><label>Bénéfice souhaité (% sur le prix d’achat)</label><input id="pc-m" type="number" inputmode="numeric" min="0" value="20" oninput="pcCalc()"><p id="pc-out" class="m" style="margin:12px 0 0"></p></div>';
  return h;
};
function pxNew(p,pc,rd){var x=p.price*(1+pc/100);return rd?r25(x):Math.max(1,Math.round(x))}
window.pxPreview=function(){
  var el=$('px-list');if(!el)return;
  var pc=parseFloat($('px-pc').value),rd=$('px-r').checked,ps=S.products.filter(function(p){return p.price>0});
  if(isNaN(pc)||!ps.length){el.innerHTML='<p class="m">'+(ps.length?'Indiquez un pourcentage.':'Aucun produit avec un prix.')+'</p>';return}
  el.innerHTML=ps.slice(0,8).map(function(p){return '<div class="item"><div class="t">'+esc(p.name)+'</div><div class="m" style="text-align:right">'+fmt(p.price)+' → <b>'+fmt(pxNew(p,pc,rd))+'</b></div></div>'}).join('')+(ps.length>8?'<p class="m">… et '+(ps.length-8)+' autre(s)</p>':'');
};
window.pxApply=function(){
  var pc=parseFloat($('px-pc').value),rd=$('px-r').checked;
  if(isNaN(pc)||pc===0){note('Indiquez un pourcentage.');return}
  ask('pxa','Modifier tous les prix de '+(pc>0?'+':'')+pc+' % ?',function(){
    var n=0;S.products.forEach(function(p){if(p.price>0){p.price=pxNew(p,pc,rd);n++}});save();pxPreview();note(n+' prix modifié(s).');
  });
};
window.pcCalc=function(){
  var c=parseFloat($('pc-cost').value),m=parseFloat($('pc-m').value)||0;
  $('pc-out').innerHTML=(isNaN(c)||c<=0)?'':'Prix de vente conseillé : <b style="color:var(--ink);font-size:20px">'+fmt(r25(c*(1+m/100)))+'</b><br>Bénéfice par article : '+fmt(r25(c*(1+m/100))-c);
};

/* inventaire */
XV.inventaire=function(){
  var h=back('outils')+'<h1>Inventaire rapide</h1><p class="sub">Comptez ce qu’il y a vraiment sur les étagères. L’app montre ce qui manque.</p>';
  if(!S.products.length)return h+'<div class="card"><div class="empty">Ajoutez d’abord des produits dans Stock.</div></div>';
  h+='<div class="card">'+S.products.map(function(p,i){return '<div class="item" style="align-items:center"><div><div class="t">'+esc(p.name)+'</div><div class="m">Stock noté : '+p.qty+'</div></div><input id="iv-'+i+'" type="number" inputmode="numeric" min="0" value="'+p.qty+'" style="width:92px;text-align:center" oninput="ivCalc()"></div>'}).join('')+'</div>';
  h+='<div id="iv-res"></div><button class="full" onclick="ivApply()">Valider l’inventaire</button>';
  var last=(S.inv||[])[0];
  if(last)h+='<h2>Dernier inventaire</h2><div class="card"><div class="t">'+dfr(last.date)+'</div><p class="m" style="margin:4px 0 0">'+(last.items.length?last.items.map(function(x){return esc(x.name)+' : '+(x.diff>0?'+':'')+x.diff}).join(', ')+'. Perte estimée : '+fmt(last.loss):'Aucun écart. Bravo !')+'</p></div>';
  return h;
};
function ivDiffs(){
  var out=[];
  S.products.forEach(function(p,i){var e=$('iv-'+i);if(!e)return;var n=parseInt(e.value,10);if(isNaN(n)||n<0)return;if(n!==p.qty)out.push({p:p,name:p.name,exp:p.qty,cnt:n,diff:n-p.qty})});
  return out;
}
window.ivCalc=function(){
  var d=ivDiffs(),el=$('iv-res');if(!el)return;
  var loss=d.reduce(function(a,x){return a+(x.diff<0?-x.diff*(x.p.cost||0):0)},0);
  el.innerHTML=d.length?'<div class="card" style="border-color:var(--gold)"><div class="t">'+d.length+' écart(s)</div><p class="m" style="margin:4px 0 0">'+d.map(function(x){return esc(x.name)+' : <b class="'+(x.diff<0?'neg':'pos')+'">'+(x.diff>0?'+':'')+x.diff+'</b>'}).join(' · ')+(loss>0?'<br>Perte estimée : '+fmt(loss):'')+'</p></div>':'';
};
window.ivApply=function(){
  var d=ivDiffs();
  ask('iva',d.length?'Corriger le stock avec ces quantités ?':'Aucun écart.',function(){
    var loss=d.reduce(function(a,x){return a+(x.diff<0?-x.diff*(x.p.cost||0):0)},0);
    d.forEach(function(x){x.p.qty=x.cnt});
    S.inv=S.inv||[];S.inv.unshift({date:today(),loss:loss,items:d.map(function(x){return {name:x.name,diff:x.diff}})});S.inv=S.inv.slice(0,20);
    save();render();note(d.length?'Stock corrigé.':'Inventaire enregistré : aucun écart.');
  });
};

/* résumé de la semaine */
function weekText(){
  var t=today(),from=addDays(t,-6),tot=0,n=0,cr=0,q={},ex=0;
  S.sales.forEach(function(s){if(s.date>=from){tot+=s.amount;n++;if(s.client)cr+=s.amount;if(s.pid)q[s.pid]=(q[s.pid]||0)+(s.qty||1)}});
  (S.exp||[]).forEach(function(e){if(e.date>=from)ex+=e.amount});
  var best=Object.keys(q).sort(function(a,b){return q[b]-q[a]})[0],bp=S.products.filter(function(p){return p.id===best})[0];
  var late_=S.clients.filter(late).length;
  return (S.shop||'Boutique')+' : résumé de la semaine ('+dfr(from)+' au '+dfr(t)+')\nVentes : '+n+' pour '+fmt(tot)+'\nDont à crédit : '+fmt(cr)+'\nDépenses : '+fmt(ex)+'\n'+(bp?'Produit n°1 : '+bp.name+' ('+q[best]+' vendus)\n':'')+'Dettes clients : '+fmt(totalDebt())+(late_?' ('+late_+' en retard)':'');
}
XV.semaine=function(){
  if(!isPro())return back('outils')+proWall('Résumé de la semaine','Recevez le bilan de votre semaine sur WhatsApp en un clic.');
  var tx=weekText();
  return back('outils')+'<h1>Résumé de la semaine</h1><p class="sub">Les 7 derniers jours, prêt à envoyer.</p><div class="card"><p class="m" style="white-space:pre-line;margin:0;color:var(--ink);font-size:16px">'+esc(tx)+'</p></div><a class="btn" style="display:block" target="_blank" rel="noopener" href="'+wa(S.boss,tx)+'">Envoyer sur WhatsApp</a>';
};

/* sauvegarde fichier */
var pendImp=null;
XV.sauve=function(){
  return back('outils')+'<h1>Sauvegarde en fichier</h1><p class="sub">Une copie de vos données, à garder dans votre téléphone ou à envoyer sur WhatsApp à vous-même.</p>'
   +'<div class="card"><div class="t">Enregistrer une copie</div><p class="m">Ventes, stock, clients et dépenses : '+S.sales.length+' vente(s), '+S.products.length+' produit(s), '+S.clients.length+' client(s).</p><button class="full" style="margin-top:0" onclick="exportFile()">Télécharger la sauvegarde</button></div>'
   +'<div class="card"><div class="t">Restaurer une copie</div><p class="m">Choisissez un fichier de sauvegarde. Rien n’est remplacé avant votre confirmation.</p><input id="imp" type="file" accept=".json,application/json" onchange="importFile(this)" style="height:auto;padding:10px"><div id="imp-box"></div></div>';
};
window.exportFile=function(){
  try{
    var o=exportData();delete o.pin;
    var b=new Blob([JSON.stringify(o)],{type:'application/json'}),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download='carnet-'+today()+'.json';document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);bkMark();note('Sauvegarde téléchargée.');
  }catch(e){note('Téléchargement impossible ici.')}
};
window.importFile=function(inp){
  var f=inp.files&&inp.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){
    try{
      var p=JSON.parse(r.result);if(!(p&&Array.isArray(p.sales)&&Array.isArray(p.products)&&Array.isArray(p.clients)))throw 0;
      pendImp=p;$('imp-box').innerHTML='<p class="m" style="margin:10px 0 0">Fichier lu : '+p.sales.length+' vente(s), '+p.products.length+' produit(s), '+p.clients.length+' client(s).</p><button class="full navy" onclick="importApply()">Remplacer mes données</button>';
    }catch(e){pendImp=null;$('imp-box').innerHTML='<p class="neg" style="margin:10px 0 0">Ce fichier n’est pas une sauvegarde valide.</p>'}
  };
  r.onerror=function(){note('Lecture impossible.')};r.readAsText(f);
};
window.importApply=function(){
  if(!pendImp)return;
  ask('impa','Cela remplace les données de ce téléphone.',function(){
    var keep={pin:S.pin,epin:S.epin,sid:S.sid,first:S.first,proUntil:S.proUntil,ntfy:S.ntfy};
    var L=lic(pendImp,keep);S=pendImp;pendImp=null;S.pin=keep.pin||'';S.epin=keep.epin||'';S.sid=L.sid;S.first=L.first;S.proUntil=L.proUntil;S.ntfy=keep.ntfy||'';S.exp=S.exp||[];S.onb=1;
    _save();go('home');note('Données restaurées.');
  });
};


/* ---------- ma boutique (logo) + reçu en image ---------- */
function clipTxt(g,t,max){t=String(t||'');if(g.measureText(t).width<=max)return t;while(t.length>1&&g.measureText(t+'…').width>max)t=t.slice(0,-1);return t+'…'}
function drawReceipt(o,cb){
  var W=600,pad=36,rowH=44,n=o.lines.length,y0=234+n*rowH,yT=y0+34,yM=yT+42,yB=o.balance>0?yM+42:yM,yP=o.points!=null?yB+42:yB,yTh=yP+64,H=yTh+56;
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d'),F='Arial,Helvetica,sans-serif';
  function finish(img){try{
    g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
    g.fillStyle='#0b1b3a';g.fillRect(0,0,W,132);
    var tx=pad;
    if(img){g.save();g.beginPath();g.arc(pad+40,66,40,0,Math.PI*2);g.clip();g.fillStyle='#ffffff';g.fillRect(pad,26,80,80);var r=Math.min(80/img.width,80/img.height),w=img.width*r,h=img.height*r;g.drawImage(img,pad+40-w/2,66-h/2,w,h);g.restore();tx=pad+104}
    g.textAlign='left';g.fillStyle='#f6efdc';g.font='700 34px '+F;g.fillText(clipTxt(g,o.shop||'Boutique',W-tx-pad),tx,66);
    var sub=[o.tel,o.addr].filter(Boolean).join(' · ');
    if(sub){g.fillStyle='#e5bd4f';g.font='400 20px '+F;g.fillText(clipTxt(g,sub,W-tx-pad),tx,100)}
    g.fillStyle='#5b6784';g.font='700 20px '+F;g.fillText('REÇU  ·  '+o.date+' à '+o.time,pad,176);
    g.strokeStyle='#cfc6ad';g.lineWidth=2;g.setLineDash([8,8]);g.beginPath();g.moveTo(pad,198);g.lineTo(W-pad,198);g.stroke();g.setLineDash([]);
    var y=234;
    o.lines.forEach(function(x){
      g.fillStyle='#0b1b3a';g.font='700 24px '+F;g.textAlign='right';g.fillText(x.a,W-pad,y);var aw=g.measureText(x.a).width;
      g.textAlign='left';g.font='400 24px '+F;g.fillText(clipTxt(g,x.l,W-2*pad-aw-24),pad,y);y+=rowH;
    });
    g.strokeStyle='#cfc6ad';g.setLineDash([8,8]);g.beginPath();g.moveTo(pad,y0-18);g.lineTo(W-pad,y0-18);g.stroke();g.setLineDash([]);
    g.fillStyle='#0b1b3a';g.font='700 28px '+F;g.textAlign='left';g.fillText('TOTAL',pad,yT);
    g.textAlign='right';g.fillStyle='#8a6410';g.font='800 38px '+F;g.fillText(o.total,W-pad,yT+2);
    g.textAlign='left';g.fillStyle='#5b6784';g.font='400 22px '+F;g.fillText(o.mode,pad,yM);
    if(o.balance>0){g.fillStyle='#b3261e';g.font='700 24px '+F;g.fillText('Reste à payer : '+o.balance_txt,pad,yB)}
    if(o.points!=null){g.fillStyle='#1b7a46';g.font='700 22px '+F;g.fillText('Vos points fidélité : '+o.points,pad,yP)}
    g.textAlign='center';g.fillStyle='#0b1b3a';g.font='700 26px '+F;g.fillText(clipTxt(g,o.thanks||'Merci de votre confiance !',W-2*pad),W/2,yTh);
    g.fillStyle='#9aa3b8';g.font='400 16px '+F;g.fillText('Mon Carnet Digital',W/2,H-18);
    cb(cv);
  }catch(e){note('Erreur image : '+(e&&e.message))}}
  if(o.logo){var im=new Image();im.onload=function(){finish(im)};im.onerror=function(){finish(null)};im.src=o.logo}else finish(null);
}
function lastReceipt(){
  var ss=S.sales.filter(function(s){return s.grp===lastGrp});if(!ss.length)return null;
  var c=S.clients.filter(function(x){return x.id===ss[0].cid})[0],lc=ss[0].lc||(c&&c.id),tot=ss.reduce(function(a,s){return a+s.amount},0);
  return {shop:S.shop,tel:S.shopTel,addr:S.addr,logo:S.logo,thanks:S.thanks,date:dfr(ss[0].date),time:ss[0].time||'',
    lines:ss.map(function(s){return {l:s.label,a:fmt(s.amount)}}),total:fmt(tot),mode:c?'Vente à crédit':'Payé comptant'+((ss[0].pay&&ss[0].pay!=='Espèces')?' ('+ss[0].pay+')':''),
    balance:c?c.balance:0,balance_txt:c?fmt(c.balance):'',points:(lc&&S.lpts&&S.lpts[lc]!=null)?S.lpts[lc]:null};
}
window.rcptImage=function(){
  var o=lastReceipt();if(!o){note('Aucun reçu à envoyer.');return}
  drawReceipt(o,function(cv){cv.toBlob(function(b){
    if(!b){note('Création de l’image impossible.');return}
    var f=null;try{f=new File([b],'recu.png',{type:'image/png'})}catch(e){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:(S.shop||'')+' : reçu'}).catch(function(){})}
    else{try{var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='recu-'+today()+'.png';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);note('Image enregistrée. Envoyez-la depuis votre galerie.')}catch(e){note('Enregistrement impossible ici.')}}
  },'image/png')});
};
var _rc=rcptCard;
rcptCard=function(){var h=_rc();if(!h)return h;return h.replace('<button class="ghost" style="width:100%;margin-top:8px" onclick="lastGrp','<button class="ghost" style="width:100%;margin-top:8px" onclick="rcptImage()">🖼 Envoyer en image</button><button class="ghost" style="width:100%;margin-top:8px" onclick="lastGrp')};

XV.maboutique=function(){
  return back('outils')+'<h1>Ma boutique</h1><p class="sub">Ces informations apparaissent sur vos reçus en image.</p><div class="card">'
   +'<label style="margin-top:0">Nom de la boutique</label><input id="mb-n" value="'+esc(S.shop||'')+'">'
   +'<label>Téléphone</label><input id="mb-t" type="tel" inputmode="tel" value="'+esc(S.shopTel||'')+'" placeholder="Ex. 6 77 00 00 00">'
   +'<label>Adresse ou quartier</label><input id="mb-a" value="'+esc(S.addr||'')+'" placeholder="Ex. Marché Mokolo, Yaoundé">'
   +'<label>Message de remerciement</label><input id="mb-m" value="'+esc(S.thanks||'')+'" placeholder="Merci de votre confiance !">'
   +'<label>Logo</label><div style="display:flex;align-items:center;gap:12px">'+(S.logo?'<img src="'+S.logo+'" alt="Logo" style="width:64px;height:64px;object-fit:contain;border-radius:12px;border:1px solid var(--line);background:#fff;flex:none">':'')+'<input id="mb-l" type="file" accept="image/*" onchange="logoPick(this)" style="height:auto;padding:10px"></div>'
   +(S.logo?'<button class="ghost full" onclick="logoDel()">Retirer le logo</button>':'')
   +'<button class="full" onclick="mbSave()">Enregistrer</button></div><button class="ghost full" onclick="rcptPreview()">Voir un exemple de reçu</button><div id="mb-prev" style="margin-top:12px"></div>';
};
window.mbSave=function(){
  var n=$('mb-n').value.trim();if(!n){note('Indiquez le nom de la boutique.');return}
  S.shop=n;S.shopTel=$('mb-t').value.trim();S.addr=$('mb-a').value.trim();S.thanks=$('mb-m').value.trim();save();note('Enregistré.');
};
window.logoDel=function(){S.logo='';save();render()};
window.logoPick=function(inp){
  var f=inp.files&&inp.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){var im=new Image();im.onload=function(){
    var m=240,k=Math.min(1,m/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
    cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
    var d=cv.toDataURL('image/png');if(d.length>90000)d=cv.toDataURL('image/jpeg',0.85);
    S.logo=d;save();render();note('Logo enregistré.');
  };im.onerror=function(){note('Image illisible.')};im.src=r.result};
  r.onerror=function(){note('Lecture impossible.')};r.readAsDataURL(f);
};
window.rcptPreview=function(){
  var o={shop:$('mb-n').value.trim()||S.shop||'Ma boutique',tel:$('mb-t').value.trim(),addr:$('mb-a').value.trim(),logo:S.logo,thanks:$('mb-m').value.trim(),date:dfr(today()),time:nowt(),lines:[{l:'Riz 25kg x1',a:fmt(18000)},{l:'Huile 1L x2',a:fmt(3000)}],total:fmt(21000),mode:'Payé comptant',balance:0,points:null};
  drawReceipt(o,function(cv){$('mb-prev').innerHTML='<img alt="Exemple de reçu" style="width:100%;border-radius:14px;border:1px solid var(--line)" src="'+cv.toDataURL('image/png')+'">'});
};

/* hub : nouvelles cartes */
var _outils=XV.outils;
XV.outils=function(){
  var h=_outils(),tool=function(t,d,id){return '<div class="card"><div class="t">'+t+'</div><p class="m">'+d+'</p><button class="full navy" style="margin-top:0" onclick="go(\''+id+'\')">Ouvrir</button></div>'};
  return h+tool('Prix','Augmentez tous vos prix de 5 % en un clic, ou trouvez le bon prix de vente.','prix')
   +tool('Inventaire rapide','Comptez vos produits et découvrez ce qui a disparu.','inventaire')
   +tool('Résumé de la semaine <span class="tag">Pro</span>','Le bilan de vos 7 derniers jours sur WhatsApp.','semaine')
   +tool('Sauvegarde en fichier','Gardez une copie de vos données et restaurez-la si besoin.','sauve');
};


/* ---------- fidélité clients ---------- */
function loy(){S.loy=S.loy||{unit:1000,need:10,reward:1000};return S.loy}
var _sales2=vSales;
vSales=function(){
  var h=_sales2();if(!S.clients.length)return h;
  var opts='<option value="">Aucun</option>'+S.clients.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+(S.lpts&&S.lpts[c.id]?' ('+S.lpts[c.id]+' pts)':'')+'</option>'}).join('');
  return h.replace('<label>Paiement</label>','<label>Client fidèle (points, facultatif)</label><select id="sf">'+opts+'</select><label>Paiement</label>');
};
var _addSale=addSale;
addSale=function(){
  var before=S.sales.length,f=$('sf')?$('sf').value:'';
  _addSale();
  if(S.sales.length<=before)return;
  var ns=S.sales.slice(before),cid=f||ns[0].cid;if(!cid)return;
  var tot=ns.reduce(function(a,s){return a+s.amount},0),pts=Math.floor(tot/loy().unit);
  ns.forEach(function(s){s.lc=cid});
  S.lpts=S.lpts||{};S.lpts[cid]=(S.lpts[cid]||0)+pts;save();
  var c=S.clients.filter(function(x){return x.id===cid})[0];
  if(pts>0&&c)note('Vente enregistrée : '+fmt(tot)+'. '+c.name+' gagne '+pts+' point'+(pts>1?'s':'')+' (total '+S.lpts[cid]+').');
};
XV.fidelite=function(){
  var L=loy(),h=back('outils')+'<h1>Fidélité clients</h1><p class="sub">Récompensez vos meilleurs clients pour qu’ils reviennent.</p>';
  h+='<div class="card"><div class="t">La règle</div><label>1 point pour chaque … FCFA d’achats</label><input id="lo-u" type="number" inputmode="numeric" min="1" value="'+L.unit+'"><label>Points pour une récompense</label><input id="lo-n" type="number" inputmode="numeric" min="1" value="'+L.need+'"><label>Réduction offerte (FCFA)</label><input id="lo-r" type="number" inputmode="numeric" min="0" value="'+L.reward+'"><button class="full" onclick="loSave()">Enregistrer la règle</button></div>';
  var l=S.clients.filter(function(c){return (S.lpts&&S.lpts[c.id])>0}).sort(function(a,b){return S.lpts[b.id]-S.lpts[a.id]});
  h+='<h2>Classement</h2><div class="card">'+(l.length?l.map(function(c){
    var p=S.lpts[c.id],pc=Math.min(100,Math.round(p/L.need*100)),ready=p>=L.need;
    var msg='Bonjour '+c.name+', vous avez '+p+' points de fidélité chez '+(S.shop||'nous')+'. À '+L.need+' points : '+fmt(L.reward)+' de réduction !';
    return '<div class="item" style="flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:10px"><div class="t">'+esc(c.name)+'</div><div class="amt">'+p+' pts</div></div><div class="goalbar"><i style="width:'+pc+'%"></i></div><div style="display:flex;gap:8px;flex-wrap:wrap">'+(ready?'<button class="small" onclick="loRedeem(\''+c.id+'\')">Offrir '+fmt(L.reward)+'</button>':'<span class="m" style="flex:1;align-self:center">Encore '+(L.need-p)+' point(s)</span>')+(c.phone?'<a class="btn ghost small" style="padding:6px 14px" target="_blank" rel="noopener" href="'+wa(c.phone,msg)+'">Envoyer mes points</a>':'')+'</div></div>';
  }).join(''):'<div class="empty">Aucun point pour le moment. Dans Ventes, choisissez un « Client fidèle » avant d’enregistrer.</div>')+'</div>';
  return h;
};
window.loSave=function(){
  var u=parseFloat($('lo-u').value),n=parseFloat($('lo-n').value),r=parseFloat($('lo-r').value);
  if(!(u>0)||!(n>0)||isNaN(r)||r<0){note('Vérifiez les trois valeurs.');return}
  S.loy={unit:u,need:n,reward:r};save();note('Règle enregistrée.');
};
window.loRedeem=function(id){
  var c=S.clients.filter(function(x){return x.id===id})[0];if(!c)return;
  ask('lr'+id,'Offrir la récompense à '+c.name+' ?',function(){
    var L=loy();S.lpts[id]=Math.max(0,(S.lpts[id]||0)-L.need);save();render();note('Réduction de '+fmt(L.reward)+' à déduire de sa prochaine vente.');
  });
};

/* ---------- plusieurs boutiques ---------- */
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function regGet(){try{var r=JSON.parse(lsGet('carnet_shops'));if(r&&r.length)return r}catch(e){}return [{id:'main',key:'carnet_digital_v1'}]}
function curShop(){return lsGet('carnet_active')||'main'}
function shopKey(id){var r=regGet().filter(function(x){return x.id===id})[0];return r?r.key:'carnet_digital_v1'}
function shopLabel(id){
  if(id===curShop())return S.shop||'Ma boutique';
  try{var d=JSON.parse(lsGet(shopKey(id)));return (d&&d.shop)||'Boutique sans nom'}catch(e){return 'Boutique'}
}
function carryOf(){return {lang:S.lang,sid:S.sid,first:S.first,proUntil:S.proUntil}}
function loadShop(id,cr){
  var key=shopKey(id),p=null;try{p=JSON.parse(lsGet(key))}catch(e){}
  var n=(p&&p.sales&&p.products&&p.clients)?p:{sales:[],products:[],clients:[]};
  n.shop=n.shop||'';n.boss=n.boss||'';n.emp=n.emp||'';n.pin=n.pin||'';n.exp=n.exp||[];n.epin=n.epin||'';n.ntfy=n.ntfy||'';
  n.lang=cr.lang||n.lang||'fr';n.sid=cr.sid||n.sid;n.first=cr.first||n.first;
  n.proUntil=((n.proUntil||'')>(cr.proUntil||''))?n.proUntil:(cr.proUntil||'');
  S=n;KEY=key;lsSet('carnet_active',id);locked=!!S.pin;role='patron';cart=[];_save();
}
window.switchShop=function(id){if(id===curShop())return;_save();var cr=carryOf();loadShop(id,cr);go('home');note('Boutique : '+(S.shop||'sans nom'))};
window.addShop=function(){
  var n=$('sh-n').value.trim();if(!n){note('Indiquez le nom de la nouvelle boutique.');return}
  if(!isPro()){note('Plusieurs boutiques : fonction Pro.');go('pro');return}
  var r=regGet(),id='s'+Date.now().toString(36);r.push({id:id,key:'carnet_shop_'+id});lsSet('carnet_shops',JSON.stringify(r));
  _save();var cr=carryOf();loadShop(id,cr);S.shop=n;S.onb=1;_save();go('home');note('Boutique « '+n+' » créée.');
};
XV.boutiques=function(){
  var cur=curShop(),h=back('outils')+'<h1>Mes boutiques</h1><p class="sub">Chaque boutique a ses propres ventes, stock et clients.</p><div class="card">';
  h+=regGet().map(function(r){return '<div class="item" style="align-items:center"><div><div class="t">'+esc(shopLabel(r.id))+'</div>'+(r.id===cur?'<div class="m"><span class="tag">Boutique active</span></div>':'')+'</div>'+(r.id===cur?'':'<button class="small" onclick="switchShop(\''+r.id+'\')">Ouvrir</button>')+'</div>'}).join('')+'</div>';
  h+='<div class="card"><div class="t">Ajouter une boutique <span class="tag">Pro</span></div><label>Nom de la nouvelle boutique</label><input id="sh-n" placeholder="Ex. Boutique Bastos"><button class="full" onclick="addShop()">Créer la boutique</button></div>';
  return h+'<p class="m">La sauvegarde cloud et le code PIN sont propres à chaque boutique. L’abonnement Pro et la période d’essai sont partagés.</p>';
};
var _lb=langBtn;
langBtn=function(){var h=_lb();if(regGet().length>1)h=h.replace('<div class="topbar">','<div class="topbar"><button class="ghost small" style="margin-right:auto" onclick="go(\'boutiques\')">🏬 '+esc(S.shop||'Boutique')+'</button>');return h};
try{var _ac=curShop();if(_ac!=='main'&&regGet().some(function(x){return x.id===_ac}))loadShop(_ac,carryOf())}catch(e){}


/* ---------- reprendre le cahier papier ---------- */
function rpNum(t){return parseInt(String(t||'').replace(/[^\d]/g,''),10)||0}
function rpDebts(txt){var rows=[],bad=[];String(txt||'').split(/\n/).forEach(function(l0){var l=l0.trim();if(!l)return;
  var due='',dm=/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/.exec(l);
  if(dm){var dd=+dm[1],mo=+dm[2],yy=dm[3]?+dm[3]:new Date().getFullYear();if(yy<100)yy+=2000;if(dd>=1&&dd<=31&&mo>=1&&mo<=12){due=yy+'-'+('0'+mo).slice(-2)+'-'+('0'+dd).slice(-2);l=l.replace(dm[0],' ')}}
  var ph='',pm=/(?:\+?237[\s.]?)?(6(?:[\s.]?\d){8})(?!\d)/.exec(l);
  if(pm){ph=pm[1].replace(/\D/g,'');l=l.replace(pm[0],' ')}
  var amt=0,nm=/\d{1,3}(?:[ .]\d{3})+|\d+/.exec(l);if(nm)amt=rpNum(nm[0]);
  var name=(nm?l.slice(0,nm.index):l).replace(/[-:;,|]+/g,' ').replace(/\s+/g,' ').trim();
  if(name&&amt>=50)rows.push({name:name,amt:amt,ph:ph,due:due});else bad.push(l0.trim())});
  return {rows:rows,bad:bad}}
function rpProds(txt){var rows=[],bad=[];String(txt||'').split(/\n/).forEach(function(l0){var l=l0.trim();if(!l)return;var name='',n=[],m;
  if(/[;,\t|]/.test(l)){var p=l.split(/[;,\t|]/).map(function(x){return x.trim()});name=p[0];n=p.slice(1).map(rpNum)}
  else if((m=/^(.+?)\s+(\d+)\s+(\d+)(?:\s+(\d+))?$/.exec(l))){name=m[1];n=[+m[2],+m[3],m[4]?+m[4]:0]}
  if(name&&n[0]>0)rows.push({name:name,price:n[0],qty:n[1]||0,cost:n[2]||0});else bad.push(l0.trim())});
  return {rows:rows,bad:bad}}
XV.reprise=function(){
  return back('outils')+'<h1>Reprendre mon cahier</h1><p class="sub">Recopiez ce qui est écrit dans votre cahier papier. Une ligne par client ou par produit. Comptez 5 minutes.</p>'
  +'<div class="card"><div class="t">1. Les clients qui vous doivent</div><p class="m">Le nom et le montant, puis si vous voulez le numéro WhatsApp et la date promise.<br>Exemple : <b>Tante Rose 25000 677000001 12/12</b></p><textarea id="rp-d" rows="6" placeholder="Tante Rose 25000&#10;Maman Josiane 12500 677000002&#10;Papa Eric 8000 15/12" oninput="repView()"></textarea><div id="rp-dv" class="m"></div></div>'
  +'<div class="card"><div class="t">2. Les produits en stock</div><p class="m">Le nom, le prix de vente, la quantité et si possible le prix d’achat, séparés par des virgules.<br>Exemple : <b>Riz 25kg, 18000, 12, 15500</b></p><textarea id="rp-p" rows="6" placeholder="Riz 25kg, 18000, 12, 15500&#10;Huile 1L, 1500, 20, 1200" oninput="repView()"></textarea><div id="rp-pv" class="m"></div></div>'
  +'<button class="full" onclick="repGo()">Ajouter à mon carnet</button><p class="m">Seuls les soldes et le stock d’aujourd’hui sont repris, pour repartir proprement. Vos anciennes ventes ne sont pas recopiées. Vous pouvez remplir une seule des deux cases.</p>';
};
window.repView=function(){
  var d=rpDebts($('rp-d').value),p=rpProds($('rp-p').value),tot=d.rows.reduce(function(a,r){return a+r.amt},0);
  var sh=function(a){return a.length?'<br>⚠️ Ligne(s) non comprise(s) : '+a.slice(0,3).map(esc).join(' · ')+(a.length>3?'…':''):''};
  $('rp-dv').innerHTML=d.rows.length?'✅ '+d.rows.length+' client(s), '+fmt(tot)+' à récupérer'+d.rows.slice(0,4).map(function(r){return '<br>• '+esc(r.name)+' : '+fmt(r.amt)+(r.ph?' · '+esc(r.ph):'')+(r.due?' · promis le '+dfr(r.due):'')}).join('')+(d.rows.length>4?'<br>…':'')+sh(d.bad):sh(d.bad);
  $('rp-pv').innerHTML=p.rows.length?'✅ '+p.rows.length+' produit(s)'+p.rows.slice(0,4).map(function(r){return '<br>• '+esc(r.name)+' : '+fmt(r.price)+', '+r.qty+' en stock'}).join('')+(p.rows.length>4?'<br>…':'')+sh(p.bad):sh(p.bad);
};
window.repGo=function(){
  var d=rpDebts($('rp-d').value),p=rpProds($('rp-p').value);
  if(!d.rows.length&&!p.rows.length){note('Rien à ajouter. Recopiez au moins une ligne.');return}
  var nc=0,np=0,skip=0,t=today();
  d.rows.forEach(function(r){var c=S.clients.filter(function(x){return String(x.name).toLowerCase()===r.name.toLowerCase()})[0];
    if(c){c.balance=(c.balance||0)+r.amt;c.history=c.history||[];c.history.push({d:t,t:'dette',a:r.amt,n:'Repris du cahier'});if(r.ph&&!c.phone)c.phone=r.ph;if(r.due)c.due=r.due}
    else{S.clients.push({id:uid(),name:r.name,phone:r.ph,balance:r.amt,due:r.due||undefined,history:[{d:t,t:'dette',a:r.amt,n:'Repris du cahier'}]})}nc++});
  p.rows.forEach(function(r){if(S.products.some(function(x){return String(x.name).toLowerCase()===r.name.toLowerCase()})){skip++;return}
    S.products.push({id:uid(),name:r.name,qty:r.qty,min:2,price:r.price,cost:r.cost});np++});
  save();go('home');note(nc+' client(s) et '+np+' produit(s) ajoutés'+(skip?' ('+skip+' produit(s) déjà présents ignorés)':'')+'.');
};

/* hub : cartes supplémentaires */
var _outils2=XV.outils;
XV.outils=function(){
  var h=_outils2(),tool=function(t,d,id){return '<div class="card"><div class="t">'+t+'</div><p class="m">'+d+'</p><button class="full navy" style="margin-top:0" onclick="go(\''+id+'\')">Ouvrir</button></div>'};
  return h+tool('Ma boutique et logo','Nom, téléphone, adresse et logo sur vos reçus en image.','maboutique')
   +tool('Fidélité clients','Des points pour vos meilleurs clients, avec une récompense.','fidelite')
   +tool('Reprendre mon cahier','Recopiez les dettes et le stock de votre cahier papier.','reprise')
   +tool('Mes boutiques <span class="tag">Pro</span>','Gérez plusieurs boutiques dans la même application.','boutiques');
};

/* ================= VAGUE 1 ================= */
/* --- 1. Alerte crédit + plafond par client --- */
var _addSale1=addSale;
addSale=function(){
  var c=S.clients.filter(function(x){return x.id===$('sc').value})[0];
  if(c){
    var l=curLine(),tot=cartTotal()+(l?l.amount:0),msg='';
    if(late(c))msg=c.name+' a déjà un retard de paiement ('+fmt(c.balance)+' dus).';
    else if(c.cap>0&&c.balance+tot>c.cap)msg=c.name+' dépasserait son plafond de crédit ('+fmt(c.cap)+') : '+fmt(c.balance+tot)+'.';
    if(msg&&armed!=='credit'){ask('credit','⚠️ '+msg,function(){});return}
    if(armed==='credit')armed=null;
  }
  return _addSale1();
};
var _debts1=vDebts;
vDebts=function(){
  var h=_debts1();
  return h.replace(/onchange="setDue\('([^']+)',this\.value\)" style="margin-bottom:8px">/g,function(m,id){
    var c=S.clients.filter(function(x){return x.id===id})[0]||{};
    return m+'<label>Plafond de crédit (FCFA, facultatif)</label><input type="number" inputmode="numeric" min="0" placeholder="Ex. 20000" value="'+(c.cap||'')+'" onchange="setCap(\''+id+'\',this.value)" style="margin-bottom:8px">';
  });
};
window.setCap=function(id,v){S.clients.forEach(function(c){if(c.id===id)c.cap=parseFloat(v)||0});save();note(parseFloat(v)>0?'Plafond enregistré.':'Plafond retiré.')};

/* --- 3. Jours de stock restants --- */
function stockDays(p){
  var t=today(),from=addDays(t,-14),n=0;
  S.sales.forEach(function(s){if(s.pid===p.id&&s.date>=from&&s.date<=t)n+=(s.qty||1)});
  if(n<=0)return null;
  var rate=n/14;return {rate:rate,days:Math.floor(p.qty/rate)};
}
function lowDays(){
  return S.products.map(function(p){var d=stockDays(p);return d?{p:p,d:d.days,r:d.rate}:null}).filter(function(x){return x&&x.p.qty>0&&x.d<=10}).sort(function(a,b){return a.d-b.d});
}
var _home3=vHome;
vHome=function(){
  var h=_home3();if(role==='emp')return h;
  var l=lowDays().slice(0,3);if(!l.length)return h;
  return h+'<div class="card"><div class="t">⏳ Bientôt en rupture</div>'+l.map(function(x){return '<div class="item"><div class="t">'+esc(x.p.name)+'</div><div class="m"><b>'+(x.d<=0?'moins d’un jour':x.d+' jour'+(x.d>1?'s':''))+'</b> de stock ('+x.p.qty+' restant)</div></div>'}).join('')+'</div>';
};
var _stock1=vStock;
vStock=function(){
  var h=_stock1();if(role==='emp')return h;
  var rows=S.products.map(function(p){var d=stockDays(p);return d&&p.qty>0?'<div class="item"><div class="t">'+esc(p.name)+'</div><div class="m">'+(d.days<=0?'moins d’un jour':'≈ '+d.days+' jour'+(d.days>1?'s':''))+'</div></div>':''}).join('');
  return h+(rows?'<h2>Jours de stock restants</h2><div class="card"><p class="m" style="margin-top:0">Estimation d’après vos ventes des 14 derniers jours.</p>'+rows+'</div>':'')
   +'<button class="full" onclick="go(\'affiche\')">📣 Annoncer un produit sur WhatsApp</button>';
};

/* --- partage d'image commun --- */
function shareCv(cv,name,text){
  cv.toBlob(function(b){
    if(!b){note('Création de l’image impossible.');return}
    var f=null;try{f=new File([b],name,{type:'image/png'})}catch(e){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:text||''}).catch(function(){})}
    else{try{var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);note('Image enregistrée. Publiez-la depuis votre galerie.')}catch(e){note('Enregistrement impossible ici.')}}
  },'image/png');
}
function wrapTxt(g,t,w,max){var ws=String(t).split(/\s+/),lines=[],cur='';
  ws.forEach(function(x){var tt=cur?cur+' '+x:x;if(g.measureText(tt).width>w&&cur){lines.push(cur);cur=x}else cur=tt});
  if(cur)lines.push(cur);
  if(lines.length>max){lines=lines.slice(0,max);lines[max-1]=clipTxt(g,lines[max-1]+'…',w)}
  return lines}

/* --- 5. Bilan de la semaine en image --- */
function weekStats(){
  var t=today(),days=[],i;for(i=6;i>=0;i--)days.push(addDays(t,-i));
  var v=days.map(function(d){return dayTotal(d)}),tot=v.reduce(function(a,b){return a+b},0),pm={};
  S.sales.forEach(function(s){if(s.date>=days[0]&&s.date<=t){var k=s.label||'Vente';pm[k]=(pm[k]||0)+s.amount}});
  var top=Object.keys(pm).sort(function(a,b){return pm[b]-pm[a]})[0]||'';
  var owed=S.clients.reduce(function(a,c){return a+(c.balance>0?c.balance:0)},0);
  return {days:days,v:v,tot:tot,top:top,owed:owed,n:S.sales.filter(function(s){return s.date>=days[0]}).length};
}
window.bilanImage=function(){
  var w=weekStats(),W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d'),F='Arial,Helvetica,sans-serif';
  g.fillStyle='#0b1b3a';g.fillRect(0,0,W,H);
  g.fillStyle='#e8c15a';g.fillRect(0,0,W,14);
  g.textAlign='center';g.fillStyle='#f6efdc';g.font='700 56px '+F;g.fillText(clipTxt(g,S.shop||'Ma boutique',W-120),W/2,130);
  g.fillStyle='#e8c15a';g.font='400 34px '+F;g.fillText('Ma semaine : '+dfr(w.days[0])+' au '+dfr(w.days[6]),W/2,184);
  g.fillStyle='#ffffff';g.font='800 120px '+F;g.fillText(fmt(w.tot),W/2,380);
  g.fillStyle='#9aa8c7';g.font='400 34px '+F;g.fillText('de ventes sur 7 jours ('+w.n+' vente'+(w.n>1?'s':'')+')',W/2,432);
  var mx=Math.max.apply(null,w.v.concat([1])),pk=w.v.indexOf(Math.max.apply(null,w.v)),nm=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
  w.v.forEach(function(x,k){var bw=100,gap=36,x0=(W-(7*bw+6*gap))/2+k*(bw+gap),h=Math.round(x/mx*300),y=760-h;
    g.fillStyle=(k===pk&&x>0)?'#e8c15a':'#3a4d7a';g.beginPath();g.roundRect?g.roundRect(x0,y,bw,Math.max(h,6),14):g.rect(x0,y,bw,Math.max(h,6));g.fill();
    g.fillStyle='#9aa8c7';g.font='400 28px '+F;g.fillText(nm[new Date(w.days[k]+'T12:00:00').getDay()],x0+bw/2,806)});
  var y=910;g.textAlign='left';
  function row(a,b,col){g.fillStyle='#9aa8c7';g.font='400 34px '+F;g.fillText(a,90,y);g.textAlign='right';g.fillStyle=col||'#fff';g.font='700 38px '+F;g.fillText(clipTxt(g,b,560),W-90,y);g.textAlign='left';y+=78}
  if(w.top)row('Produit n°1',w.top,'#e8c15a');
  if(w.owed>0)row('Clients qui me doivent',fmt(w.owed),'#ff8a80');
  g.fillStyle='#9aa8c7';g.textAlign='center';g.font='400 28px '+F;g.fillText('Fait avec Mon Carnet Digital',W/2,H-60);
  shareCv(cv,'bilan-semaine.png',(S.shop||'Ma boutique')+' : mon bilan de la semaine');
};
var _sem1=XV.semaine;
XV.semaine=function(){var h=_sem1();return isPro()?h+'<button class="ghost full" onclick="bilanImage()">🖼 Envoyer en image</button>':h};

/* --- 9. Affiche WhatsApp (statut) --- */
var KINDS={nouveau:{l:'NOUVEAU',e:'🆕',c:'#1b9e5a',t:'Nouvel arrivage'},promo:{l:'PROMO',e:'🔥',c:'#d93025',t:'Prix réduit'},dernier:{l:'DERNIÈRES PIÈCES',e:'⚠️',c:'#e8710a',t:'Dernières pièces'},destock:{l:'DÉSTOCKAGE',e:'💥',c:'#8e24aa',t:'Déstockage'},stock:{l:'EN STOCK',e:'✅',c:'#1a73e8',t:'Disponible'}};
var PO={pid:'',kind:'nouveau',old:'',price:'',note:''};
XV.affiche=function(){
  var po='<option value="">Choisir un produit</option>'+S.products.map(function(p){return '<option value="'+p.id+'"'+(p.id===PO.pid?' selected':'')+'>'+esc(p.name)+'</option>'}).join('');
  var ko=Object.keys(KINDS).map(function(k){return '<option value="'+k+'"'+(k===PO.kind?' selected':'')+'>'+KINDS[k].e+' '+KINDS[k].l+'</option>'}).join('');
  return back('stock')+'<h1>Affiche pour mon statut</h1><p class="sub">Créez une affiche et un texte prêts à publier. Dans WhatsApp, choisissez « Mon statut ».</p>'
   +'<div class="card"><label style="margin-top:0">Produit</label><select onchange="poSet(\'pid\',this.value)">'+po+'</select>'
   +'<label>Type d’annonce</label><select onchange="poSet(\'kind\',this.value)">'+ko+'</select>'
   +'<div class="row"><div><label>Ancien prix</label><input type="number" inputmode="numeric" min="0" value="'+esc(PO.old)+'" oninput="PO.old=this.value" placeholder="Facultatif"></div><div><label>Prix annoncé</label><input id="po-p" type="number" inputmode="numeric" min="0" value="'+esc(PO.price)+'" oninput="PO.price=this.value"></div></div>'
   +'<label>Petit message (facultatif)</label><input value="'+esc(PO.note)+'" oninput="PO.note=this.value" placeholder="Ex. Valable jusqu’à samedi">'
   +'<button class="full" onclick="poMake()">Créer l’affiche</button></div><div id="po-prev"></div>';
};
window.PO=PO;
window.poSet=function(k,v){PO[k]=v;if(k==='pid'){var p=S.products.filter(function(x){return x.id===v})[0];if(p){PO.price=p.price||'';PO.old='';render()}}};
function poData(){
  var p=S.products.filter(function(x){return x.id===PO.pid})[0];if(!p){note('Choisissez un produit.');return null}
  var pr=parseFloat(PO.price)||p.price||0,old=parseFloat(PO.old)||0,k=KINDS[PO.kind];
  var pct=old>pr&&pr>0?Math.round((old-pr)/old*100):0;
  var tx=k.e+' '+k.t.toUpperCase()+' chez '+(S.shop||'ma boutique')+' !\n\n'+p.name+(pr?' : '+fmt(pr):'')+(pct?'\n(avant '+fmt(old)+', -'+pct+'%)':'')+(PO.note?'\n'+PO.note:'')+(PO.kind==='dernier'?'\nIl n’en reste que '+p.qty+'.':'')+'\n\n'+(S.shopTel?'📞 '+S.shopTel+'\n':'')+(S.addr?'📍 '+S.addr+'\n':'')+'Passez ou écrivez-moi !';
  return {p:p,pr:pr,old:old,pct:pct,k:k,tx:tx};
}
function drawPoster(d,cb){
  var W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d'),F='Arial,Helvetica,sans-serif';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  function fin(img){
    g.fillStyle='#0b1b3a';g.fillRect(0,0,W,H);
    g.fillStyle=d.k.c;g.fillRect(0,110,W,130);g.fillStyle='#fff';g.textAlign='center';g.font='800 72px '+F;g.fillText(d.k.l,W/2,200);
    g.fillStyle='#f6efdc';g.font='700 48px '+F;g.fillText(clipTxt(g,S.shop||'Ma boutique',W-100),W/2,320);
    var x=90,y=380,s=900;g.save();g.beginPath();g.roundRect?g.roundRect(x,y,s,s,40):g.rect(x,y,s,s);g.clip();g.fillStyle='#fff';g.fillRect(x,y,s,s);
    if(img){var r=Math.max(s/img.width,s/img.height),w=img.width*r,h=img.height*r;g.drawImage(img,x+s/2-w/2,y+s/2-h/2,w,h)}
    else{g.fillStyle='#e8c15a';g.font='800 360px '+F;g.fillText((d.p.name||'?').charAt(0).toUpperCase(),x+s/2,y+s/2+120)}
    g.restore();
    if(d.pct){g.fillStyle='#d93025';g.beginPath();g.arc(860,430,110,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.font='800 80px '+F;g.fillText('-'+d.pct+'%',860,460)}
    g.fillStyle='#fff';g.font='800 80px '+F;var ls=wrapTxt(g,d.p.name,W-140,2),yy=1370;ls.forEach(function(t){g.fillText(t,W/2,yy);yy+=90});
    if(d.pr){g.fillStyle='#e8c15a';g.font='800 130px '+F;g.fillText(fmt(d.pr),W/2,yy+70);
      if(d.old>d.pr){g.fillStyle='#9aa8c7';g.font='400 54px '+F;var t=fmt(d.old),tw=g.measureText(t).width,oy=yy+140;g.fillText(t,W/2,oy);g.fillRect(W/2-tw/2,oy-18,tw,5)}}
    var fy=1760;if(PO.note){g.fillStyle='#f6efdc';g.font='700 44px '+F;g.fillText(clipTxt(g,PO.note,W-120),W/2,fy);fy+=62}
    var sub=[S.shopTel,S.addr].filter(Boolean).join(' · ');if(sub){g.fillStyle='#e8c15a';g.font='400 40px '+F;g.fillText(clipTxt(g,sub,W-100),W/2,fy)}
    g.fillStyle='#6f7fa3';g.font='400 26px '+F;g.fillText('Fait avec Mon Carnet Digital',W/2,H-30);
    cb(cv);
  }
  if(d.p.pic){var im=new Image();im.onload=function(){fin(im)};im.onerror=function(){fin(null)};im.src=d.p.pic}else fin(null);
}
var poCv=null,poTx='';
window.poMake=function(){
  var d=poData();if(!d)return;
  drawPoster(d,function(cv){poCv=cv;poTx=d.tx;
    var box=$('po-prev');cv.style.cssText='width:60%;max-width:300px;border-radius:14px;display:block;margin:0 auto 12px';
    box.innerHTML='';box.appendChild(cv);
    var wrap=document.createElement('div');wrap.innerHTML='<div class="card"><div class="t">Texte prêt à coller</div><p class="m" style="white-space:pre-line;color:var(--ink)">'+esc(d.tx)+'</p><button class="ghost full" onclick="poCopy()">Copier le texte</button></div><button class="full" onclick="poShare()">📲 Publier sur mon statut WhatsApp</button><p class="m">Dans la liste qui s’ouvre, choisissez WhatsApp puis « Mon statut ».</p>';
    box.appendChild(wrap);
  });
};
window.poShare=function(){if(poCv)shareCv(poCv,'affiche-statut.png',poTx)};
window.poCopy=function(){try{navigator.clipboard.writeText(poTx).then(function(){note('Texte copié.')},function(){note('Copie impossible.')})}catch(e){note('Copie impossible.')}};
var _out3=XV.outils;
XV.outils=function(){return _out3()+'<div class="card"><div class="t">Affiche pour mon statut WhatsApp</div><p class="m">Annoncez un nouveau produit, une promo ou un déstockage à vos proches.</p><button class="full navy" style="margin-top:0" onclick="go(\'affiche\')">Ouvrir</button></div>'};

/* ================= VAGUE 2 ================= */
/* --- 2. Ce que je dois (fournisseurs) --- */
function supTot(){return (S.sup||[]).reduce(function(a,x){return a+(x.balance>0?x.balance:0)},0)}
XV.fourn=function(){
  S.sup=S.sup||[];
  var h=back('outils')+'<h1>Ce que je dois</h1><p class="sub">Les marchandises prises à crédit chez vos fournisseurs.</p>';
  h+='<div class="card" style="text-align:center"><div class="m">Total à payer</div><div style="font-size:34px;font-weight:800">'+fmt(supTot())+'</div></div>';
  h+='<div class="card"><label style="margin-top:0">Fournisseur</label><input id="sp-n" placeholder="Ex. Grossiste Mokolo">'
   +'<label>Montant dû (FCFA)</label><input id="sp-a" type="number" inputmode="numeric" min="0">'
   +'<label>À payer avant le (facultatif)</label><input id="sp-d" type="date">'
   +'<label>Note (facultatif)</label><input id="sp-t" placeholder="Ex. 10 sacs de riz">'
   +'<button class="full" onclick="supAdd()">Ajouter</button></div>';
  var l=S.sup.filter(function(x){return x.balance>0}).sort(function(a,b){return (a.due||'9')<(b.due||'9')?-1:1});
  h+='<div class="card">'+(l.length?l.map(function(x){var lt=x.due&&x.due<today();
    return '<div class="item" style="display:block"><div style="display:flex;justify-content:space-between"><div class="t">'+esc(x.name)+'</div><b>'+fmt(x.balance)+'</b></div>'
     +'<div class="m">'+(x.due?(lt?'<span style="color:#b3261e">En retard : ':'À payer avant le ')+dfr(x.due)+(lt?'</span>':''):'Sans date limite')+(x.note?' – '+esc(x.note):'')+'</div>'
     +'<div class="row" style="margin-top:8px"><input id="sp-p'+x.id+'" type="number" inputmode="numeric" min="0" placeholder="Montant payé" style="margin:0"><button class="ghost small" style="flex:0 0 auto" onclick="supPay(\''+x.id+'\')">Payer</button></div></div>'}).join(''):'<div class="empty">Vous ne devez rien. 🎉</div>')+'</div>';
  return h;
};
window.supAdd=function(){
  var n=$('sp-n').value.trim(),a=parseFloat($('sp-a').value);if(!n||!(a>0)){note('Indiquez le fournisseur et le montant.');return}
  S.sup=S.sup||[];var x=S.sup.filter(function(y){return y.name.toLowerCase()===n.toLowerCase()})[0];
  if(!x){x={id:uid(),name:n,balance:0,due:'',note:'',history:[]};S.sup.push(x)}
  x.balance+=a;if($('sp-d').value)x.due=$('sp-d').value;x.note=$('sp-t').value.trim()||x.note;x.history.push({d:today(),t:'dette',a:a});
  save();render();note('Ajouté.');
};
window.supPay=function(id){
  var x=(S.sup||[]).filter(function(y){return y.id===id})[0],a=parseFloat($('sp-p'+id).value);if(!x||!(a>0)){note('Indiquez le montant payé.');return}
  a=Math.min(a,x.balance);x.balance-=a;x.history.push({d:today(),t:'paiement',a:a});if(x.balance<=0)x.due='';
  save();render();note('Paiement noté : '+fmt(a)+'.');
};
var _home4=vHome;
vHome=function(){var h=_home4();if(role==='emp'||!supTot())return h;
  var near=(S.sup||[]).filter(function(x){return x.balance>0&&x.due&&x.due<=addDays(today(),3)}).length;
  return h+'<div class="card" onclick="go(\'fourn\')" style="cursor:pointer"><div class="t">📤 Ce que je dois</div><div class="m"><b>'+fmt(supTot())+'</b> à payer à vos fournisseurs'+(near?' – '+near+' échéance(s) proche(s)':'')+'</div></div>'};

/* --- 8. Caisse tactile : boutons produits --- */
var _sales8=vSales;
vSales=function(){
  var h=_sales8();if(!S.products.length)return h;
  var cnt={};S.sales.slice(-300).forEach(function(s){if(s.pid)cnt[s.pid]=(cnt[s.pid]||0)+1});
  var ps=S.products.filter(function(p){return p.price>0}).sort(function(a,b){return (cnt[b.id]||0)-(cnt[a.id]||0)}).slice(0,12);if(!ps.length)return h;
  var tiles='<div class="card"><div class="t">Vente rapide</div><p class="m" style="margin-top:0">Touchez un produit pour l’ajouter au panier.</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'
   +ps.map(function(p){var n=cart.filter(function(l){return l.pid===p.id}).reduce(function(a,l){return a+l.qty},0);
    return '<button class="ghost" style="padding:8px 4px;min-height:64px;font-size:14px;line-height:1.2;position:relative" onclick="tile(\''+p.id+'\')">'+esc(p.name)+'<br><b>'+fmt(p.price)+'</b>'+(n?'<span style="position:absolute;top:-6px;right:-4px;background:var(--cta);color:#000;border-radius:12px;padding:1px 7px;font-size:13px;font-weight:800">'+n+'</span>':'')+'</button>'}).join('')+'</div></div>';
  return h.replace('<div class="card"><label>Description</label>',tiles+'<div class="card"><label>Description</label>');
};
window.tile=function(id){
  var p=S.products.filter(function(x){return x.id===id})[0];if(!p)return;
  var l=cart.filter(function(x){return x.pid===id})[0];
  if(l){l.qty++;l.amount+=p.price}else cart.push({pid:id,qty:1,label:p.name,amount:p.price});
  render();
};

/* --- 7. Catalogue par lien --- */
function catLink(){
  var ps=S.products.filter(function(p){return p.price>0&&p.qty>0}).slice(0,60).map(function(p){return [p.name,p.price]});
  var o={s:S.shop||'',t:S.shopTel||'',a:S.addr||'',p:ps};
  var b=btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  return location.origin+location.pathname+'#cat='+encodeURIComponent(b);
}
XV.catlien=function(){
  var n=S.products.filter(function(p){return p.price>0&&p.qty>0}).length;
  return back('outils')+'<h1>Mon catalogue en lien</h1><p class="sub">Un lien à envoyer à vos clients : ils voient vos produits en stock et leurs prix, et vous commandent sur WhatsApp. Aucune installation pour eux.</p>'
   +'<div class="card"><p class="m" style="margin-top:0">'+n+' produit(s) en stock avec un prix seront dans le catalogue. Le lien montre l’état du stock à l’instant où vous le créez : renvoyez-le après chaque changement.</p>'
   +(S.shopTel?'':'<p class="m" style="color:#b3261e">Ajoutez d’abord votre téléphone dans « Ma boutique et logo », sinon les clients ne pourront pas vous écrire.</p>')
   +'<button class="full" onclick="catShare()">📲 Envoyer le catalogue</button><button class="ghost full" onclick="catCopy()">Copier le lien</button></div>';
};
window.catShare=function(){var u=catLink(),t=(S.shop||'Ma boutique')+' : voici mes produits et mes prix.\n'+u;
  if(navigator.share)navigator.share({text:t}).catch(function(){});else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')};
window.catCopy=function(){try{navigator.clipboard.writeText(catLink()).then(function(){note('Lien copié.')},function(){note('Copie impossible.')})}catch(e){note('Copie impossible.')}};
function catPage(o){
  var tel=String(o.t||'').replace(/\D/g,'');if(tel.length===9)tel='237'+tel;
  var h='<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:16px;background:#f7f3e9;min-height:100vh;color:#0b1b3a"><div style="background:#0b1b3a;color:#f6efdc;border-radius:16px;padding:18px;text-align:center"><div style="font-size:24px;font-weight:800">'+esc(o.s||'Catalogue')+'</div>'+(o.a?'<div style="color:#e8c15a;margin-top:4px">'+esc(o.a)+'</div>':'')+'<div style="margin-top:6px;font-size:14px">Produits disponibles</div></div>';
  (o.p||[]).forEach(function(x){
    var m='Bonjour, je voudrais commander : '+x[0]+' ('+fmt(x[1])+')';
    h+='<div style="background:#fff;border-radius:12px;padding:12px;margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><div><div style="font-weight:700">'+esc(x[0])+'</div><div style="color:#8a6410;font-weight:800">'+fmt(x[1])+'</div></div>'+(tel?'<a href="https://wa.me/'+tel+'?text='+encodeURIComponent(m)+'" style="background:#e8c15a;color:#000;text-decoration:none;font-weight:700;padding:10px 14px;border-radius:10px">Commander</a>':'')+'</div>';
  });
  if(!(o.p||[]).length)h+='<p style="text-align:center">Aucun produit pour le moment.</p>';
  return h+'<p style="text-align:center;color:#6f7fa3;font-size:12px;margin-top:20px">Fait avec Mon Carnet Digital</p></div>';
}
var _out8=XV.outils;
XV.outils=function(){var t=function(a,b,id){return '<div class="card"><div class="t">'+a+'</div><p class="m">'+b+'</p><button class="full navy" style="margin-top:0" onclick="go(\''+id+'\')">Ouvrir</button></div>'};
  return _out8()+t('Ce que je dois','Notez ce que vous devez à vos fournisseurs.','fourn')+t('Mon catalogue en lien','Envoyez vos produits et prix en un lien à vos clients.','catlien')};

/* ouverture d'un catalogue reçu */
try{var mh=/^#cat=(.+)$/.exec(location.hash);if(mh){
  var co=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(mh[1])))));
  render=function(){};save=function(){};
  document.body.innerHTML=catPage(co);document.title=(co.s||'Catalogue');
}}catch(e){}

/* ================= VAGUE 3 ================= */
/* --- 4. Njangi / tontine --- */
window.NJID='';
XV.njangi=function(){
  S.nj=S.nj||[];
  var h=back('outils')+'<h1>Njangi (tontine)</h1><p class="sub">Suivez qui a cotisé et qui reçoit à chaque tour.</p>';
  h+='<div class="card"><label style="margin-top:0">Nom du groupe</label><input id="nj-n" placeholder="Ex. Njangi des commerçantes">'
   +'<label>Cotisation par personne (FCFA)</label><input id="nj-a" type="number" inputmode="numeric" min="0">'
   +'<label>Membres (un nom par ligne, dans l’ordre de passage)</label><textarea id="nj-m" rows="5" placeholder="Marie&#10;Esther&#10;Jeanne" style="width:100%"></textarea>'
   +'<button class="full" onclick="njAdd()">Créer le groupe</button></div>';
  h+=S.nj.length?S.nj.map(function(g){return '<div class="card"><div class="t">'+esc(g.name)+'</div><p class="m">'+g.mem.length+' membres – '+fmt(g.amt)+' chacun – Tour '+(g.r+1)+'</p><button class="full navy" style="margin-top:0" onclick="NJID=\''+g.id+'\';go(\'njg\')">Ouvrir</button></div>'}).join(''):'';
  return h;
};
window.njAdd=function(){
  var n=$('nj-n').value.trim(),a=parseFloat($('nj-a').value),m=$('nj-m').value.split('\n').map(function(x){return x.trim()}).filter(Boolean);
  if(!n||!(a>0)||m.length<2){note('Indiquez le nom, la cotisation et au moins 2 membres.');return}
  S.nj=S.nj||[];S.nj.push({id:uid(),name:n,amt:a,mem:m,r:0,paid:{},hist:[]});save();render();note('Groupe créé.');
};
function njGet(){return (S.nj||[]).filter(function(g){return g.id===NJID})[0]}
XV.njg=function(){
  var g=njGet();if(!g)return back('njangi')+'<p class="m">Groupe introuvable.</p>';
  var ben=g.mem[g.r%g.mem.length],n=g.mem.filter(function(x){return g.paid[x]}).length,tot=n*g.amt;
  var h=back('njangi')+'<h1>'+esc(g.name)+'</h1><p class="sub">Tour '+(g.r+1)+' – Cotisation : '+fmt(g.amt)+'</p>';
  h+='<div class="card" style="text-align:center"><div class="m">Reçoit ce tour</div><div style="font-size:28px;font-weight:800">'+esc(ben)+'</div><div class="m">Collecté : <b>'+fmt(tot)+'</b> sur '+fmt(g.amt*g.mem.length)+'</div></div>';
  h+='<div class="card">'+g.mem.map(function(x,i){var ok=g.paid[x];return '<div class="item"><div class="t">'+esc(x)+(x===ben?' ⭐':'')+'</div><button class="'+(ok?'':'ghost ')+'small" style="flex:0 0 auto" onclick="njPay('+i+')">'+(ok?'✓ Payé':'Pas encore payé')+'</button></div>'}).join('')+'</div>';
  var miss=g.mem.filter(function(x){return !g.paid[x]});
  if(miss.length)h+='<a class="btn ghost" style="display:block" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent('Rappel njangi « '+g.name+' » tour '+(g.r+1)+' : cotisation de '+fmt(g.amt)+'. Pas encore payé : '+miss.join(', ')+'. Merci !')+'">📲 Rappel au groupe sur WhatsApp</a>';
  h+='<button class="full" onclick="njNext()">Passer au tour suivant</button><button class="ghost full" onclick="njDel()">Supprimer ce groupe</button>';
  return h;
};
window.njPay=function(i){var g=njGet(),x=g.mem[i];g.paid[x]=!g.paid[x];save();render()};
window.njNext=function(){var g=njGet(),miss=g.mem.filter(function(x){return !g.paid[x]});
  ask('njn',miss.length?miss.length+' personne(s) n’ont pas payé.':'Tour complet.',function(){g.hist.push({r:g.r,ben:g.mem[g.r%g.mem.length],d:today(),n:g.mem.length-miss.length});g.r++;g.paid={};save();render()})};
window.njDel=function(){ask('njd','Supprimer ce groupe ?',function(){S.nj=S.nj.filter(function(x){return x.id!==NJID});save();go('njangi')})};

/* --- 6. Parrainage --- */
function appUrl(){return location.origin+location.pathname}
XV.parrain=function(){
  var msg=parrMsg();
  return back('outils')+'<h1>Parrainer un commerçant</h1><p class="sub">Aidez un autre commerçant à quitter son cahier, et gagnez 1 mois Pro gratuit.</p>'
   +'<div class="card"><div class="t">Comment ça marche</div><p class="m">1. Envoyez le message ci-dessous à un commerçant.<br>2. Quand il prend un abonnement Pro, il indique votre code parrain.<br>3. Vous recevez 1 mois Pro offert.</p><p class="m">Votre code parrain : <b style="font-size:20px">'+esc(S.sid||'')+'</b></p></div>'
   +'<div class="card"><p class="m" style="white-space:pre-line;color:var(--ink);margin-top:0">'+esc(msg)+'</p><a class="btn" style="display:block" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(msg)+'">📲 Envoyer sur WhatsApp</a></div>';
};
function parrMsg(){return 'Bonjour ! J’utilise « Mon Carnet Digital » pour noter mes ventes, mon stock et les dettes de mes clients sur mon téléphone. Essai gratuit de 14 jours :\n'+appUrl()+'\nQuand tu prends l’abonnement, donne mon code parrain : '+(S.sid||'')}
var _out9=XV.outils;
XV.outils=function(){var t=function(a,b,id){return '<div class="card"><div class="t">'+a+'</div><p class="m">'+b+'</p><button class="full navy" style="margin-top:0" onclick="go(\''+id+'\')">Ouvrir</button></div>'};
  return _out9()+t('Njangi (tontine)','Suivez les cotisations et le tour de chacun.','njangi')+t('Parrainer un commerçant','Gagnez 1 mois Pro gratuit par commerçant parrainé.','parrain')};

/* ================= VAGUE 4 : Club + parrainage auto ================= */
var CLUB_URL='https://whatsapp.com/channel/0029VbDy6Sq5a241cB987V45';   // <- collez ici le lien d'invitation WhatsApp du Club (https://chat.whatsapp.com/...)
try{var pq=/[?&]p=([A-Za-z0-9\-]{3,20})/.exec(location.search);
  if(pq&&!S.ref&&String(pq[1]).toUpperCase()!==String(S.sid).toUpperCase()){S.ref=pq[1].toUpperCase();save()}}catch(e){}
var _pm4=proMsg;
proMsg=function(){var t=_pm4();return S.ref?t.replace('\nJ’ai envoyé','\nParrain : '+S.ref+'\nJ’ai envoyé'):t};
parrMsg=function(){return 'Bonjour ! J’utilise « Mon Carnet Digital » pour noter mes ventes, mon stock et les dettes de mes clients sur mon téléphone. Essai gratuit de 14 jours :\n'+appUrl()+'?p='+(S.sid||'')+'\n(Le lien contient mon code parrain, tu n’as rien à écrire.)'};
function clubCard(extra){return CLUB_URL?'<div class="card" style="border-color:var(--gold)"><div class="t">👥 Club des Commerçants</div><p class="m">Une astuce de gestion chaque semaine et l’entraide entre commerçants. Gratuit.</p><a class="btn" style="display:block" target="_blank" rel="noopener" href="'+esc(CLUB_URL)+'">Rejoindre le Club sur WhatsApp</a>'+(extra||'')+'</div>':''}
var _more4=vMore;
vMore=function(){var h=_more4();return h.replace('<div class="card"><div class="t">Attestation d’activité</div>',clubCard()+'<div class="card"><div class="t">Attestation d’activité</div>')};
var _home5=vHome;
vHome=function(){var h=_home5();
  if(role==='emp'||!CLUB_URL||S.clubSeen||S.sales.length<1)return h;
  return h+clubCard('<button class="ghost full" onclick="S.clubSeen=1;save();render()">Plus tard</button>')};
var TIPS4=['💡 Votre vrai bénéfice = ventes − prix d’achat − dépenses. Notez le prix d’achat de vos 5 produits les plus vendus.','💡 Fixez un plafond de crédit pour chaque client et demandez toujours une date de paiement promise.','💡 Recommandez avant la rupture : regardez chaque semaine les produits que vous vendez le plus.','💡 Annoncez vos nouveaux produits et vos prix sur votre statut WhatsApp avec l’affiche de l’application.'];
var _wt4=weekTip;
weekTip=function(){var t=_wt4();if(!t){var w=Math.floor(Date.now()/6048e5);t=TIPS4[w%TIPS4.length]}
  return t+(CLUB_URL?' <a href="'+esc(CLUB_URL)+'" target="_blank" rel="noopener">Plus d’astuces dans le Club</a>':'')};

/* ================= VAGUE 5 : stock en statut ================= */
var SS={};
XV.stockstatut=function(){
  var ps=S.products.filter(function(p){return p.qty>0});
  var n=ps.filter(function(p){return SS[p.id]}).length;
  var h=back('home')+'<h1>Mon stock en statut</h1><p class="sub">Cochez les produits à annoncer. L’application crée une affiche avec leurs prix, à publier sur votre statut WhatsApp.</p>';
  if(!ps.length)return h+'<div class="card"><div class="empty">Aucun produit en stock. Ajoutez vos produits dans l’onglet Stock.</div></div>';
  h+='<div class="card"><div style="display:flex;gap:8px;margin-bottom:6px"><button class="ghost small" onclick="ssAll(1)">Tout cocher</button><button class="ghost small" onclick="ssAll(0)">Tout décocher</button></div>'
   +ps.map(function(p){return '<label class="item" style="display:flex;align-items:center;gap:10px;margin:0"><input type="checkbox" style="width:22px;height:22px;flex:none" '+(SS[p.id]?'checked ':'')+'onchange="ssTog(\''+p.id+'\',this.checked)"><div style="flex:1"><div class="t">'+esc(p.name)+'</div><div class="m">'+(p.price?fmt(p.price):'Prix non renseigné')+' – '+p.qty+' en stock</div></div></label>'}).join('')+'</div>';
  h+='<button class="full" onclick="ssMake()">Créer l’affiche ('+n+' produit'+(n>1?'s':'')+')</button><div id="ss-prev" style="margin-top:12px"></div>';
  return h;
};
window.ssTog=function(id,v){SS[id]=v;var b=document.querySelector('button.full[onclick="ssMake()"]');var n=Object.keys(SS).filter(function(k){return SS[k]&&S.products.some(function(p){return p.id===k&&p.qty>0})}).length;if(b)b.textContent='Créer l’affiche ('+n+' produit'+(n>1?'s':'')+')'};
window.ssAll=function(v){S.products.forEach(function(p){if(p.qty>0)SS[p.id]=!!v});render()};
function ssSel(){return S.products.filter(function(p){return p.qty>0&&SS[p.id]})}
var ssCv=null,ssTx='';
window.ssMake=function(){
  var l=ssSel();if(!l.length){note('Cochez au moins un produit.');return}
  var MAXP=8,more=l.length>MAXP;l=l.slice(0,MAXP);
  var imgs=l.map(function(p){return new Promise(function(res){if(!p.pic)return res(null);var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=p.pic})});
  Promise.all(imgs).then(function(im){
    var W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d'),F='Arial,Helvetica,sans-serif';
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.fillStyle='#0b1b3a';g.fillRect(0,0,W,H);g.fillStyle='#1b9e5a';g.fillRect(0,100,W,120);
    g.textAlign='center';g.fillStyle='#fff';g.font='800 68px '+F;g.fillText(T('DISPONIBLE'),W/2,184);
    g.fillStyle='#f6efdc';g.font='700 54px '+F;g.fillText(clipTxt(g,S.shop||'Ma boutique',W-100),W/2,300);
    g.fillStyle='#e8c15a';g.font='400 34px '+F;g.fillText(T('En stock aujourd’hui · ')+dfr(today()),W/2,356);
    var n=l.length,cols=n===1?1:2,rows=Math.ceil(n/cols),top=400,avail=1250,gap=26,mx=50;
    var cw=Math.floor((W-2*mx-gap*(cols-1))/cols),ch=Math.min(n===1?900:600,Math.floor((avail-gap*(rows-1))/rows));
    var tz=n<=4?120:100,ph=ch-tz;
    l.forEach(function(p,i){
      var r=Math.floor(i/cols),c=i%cols,items=(r===rows-1)?n-r*cols:cols,off=(cols-items)*(cw+gap)/2;
      var x=mx+c*(cw+gap)+off,y=top+r*(ch+gap);
      g.save();g.beginPath();g.roundRect?g.roundRect(x,y,cw,ch,28):g.rect(x,y,cw,ch);g.clip();
      g.fillStyle='#ffffff';g.fillRect(x,y,cw,ch);
      if(im[i]){var s=Math.max(cw/im[i].width,ph/im[i].height),w=im[i].width*s,h=im[i].height*s;g.save();g.beginPath();g.rect(x,y,cw,ph);g.clip();g.drawImage(im[i],x+cw/2-w/2,y+ph/2-h/2,w,h);g.restore()}
      else{g.fillStyle='#e9e2cf';g.fillRect(x,y,cw,ph);g.fillStyle='#b9a56a';g.textAlign='center';g.font='800 '+Math.round(ph*0.5)+'px '+F;g.fillText((p.name||'?').charAt(0).toUpperCase(),x+cw/2,y+ph/2+ph*0.17)}
      g.fillStyle='#0b1b3a';g.fillRect(x,y+ph,cw,tz);
      g.textAlign='center';g.fillStyle='#fff';g.font='700 '+(n<=4?40:34)+'px '+F;g.fillText(clipTxt(g,p.name,cw-30),x+cw/2,y+ph+(n<=4?48:42));
      g.fillStyle='#e8c15a';g.font='800 '+(n<=4?46:40)+'px '+F;g.fillText(p.price?fmt(p.price):'',x+cw/2,y+ph+(n<=4?100:88));
      g.restore();
    });
    var fy=1730;g.textAlign='center';
    var sub=[S.shopTel,S.addr].filter(Boolean).join(' · ');if(sub){g.fillStyle='#e8c15a';g.font='700 42px '+F;g.fillText(clipTxt(g,sub,W-100),W/2,fy)}
    g.fillStyle='#f6efdc';g.font='400 36px '+F;g.fillText(T('Passez ou écrivez-moi !'),W/2,fy+62);
    g.fillStyle='#6f7fa3';g.font='400 26px '+F;g.fillText('Fait avec Mon Carnet Digital',W/2,H-30);
    ssCv=cv;
    ssTx='✅ DISPONIBLE chez '+(S.shop||'ma boutique')+'\n\n'+l.map(function(p){return '• '+p.name+(p.price?' : '+fmt(p.price):'')}).join('\n')+(more?'\n… et d’autres produits':'')+'\n\n'+(S.shopTel?'📞 '+S.shopTel+'\n':'')+(S.addr?'📍 '+S.addr+'\n':'')+'Passez ou écrivez-moi !';
    var box=$('ss-prev');cv.style.cssText='width:60%;max-width:300px;border-radius:14px;display:block;margin:0 auto 12px';box.innerHTML='';box.appendChild(cv);
    var w2=document.createElement('div');
    w2.innerHTML=(more?'<p class="m" style="color:#b3261e">L’affiche montre les 8 premiers produits cochés. Faites une deuxième affiche pour les autres.</p>':'')+'<div class="card"><div class="t">Texte prêt à coller</div><p class="m" style="white-space:pre-line;color:var(--ink)">'+esc(ssTx)+'</p><button class="ghost full" onclick="ssCopy()">Copier le texte</button></div><button class="full" onclick="ssShare()">📲 Publier sur mon statut WhatsApp</button><p class="m">Dans la liste qui s’ouvre, choisissez WhatsApp puis « Mon statut ».</p>';
    box.appendChild(w2);
  });
};
window.ssShare=function(){if(ssCv)shareCv(ssCv,'stock-statut.png',ssTx)};
window.ssCopy=function(){try{navigator.clipboard.writeText(ssTx).then(function(){note('Texte copié.')},function(){note('Copie impossible.')})}catch(e){note('Copie impossible.')}};
var _home6=vHome;
vHome=function(){var h=_home6();if(role==='emp'||!S.products.some(function(p){return p.qty>0}))return h;
  return h+'<div class="card"><div class="t">📣 Mon stock en statut</div><p class="m">Choisissez vos produits et publiez-les sur votre statut WhatsApp.</p><button class="full" style="margin-top:0" onclick="go(\'stockstatut\')">Publier mon stock</button></div>'};

/* ================= VAGUE 6 : traduction anglaise des nouveaux écrans ================= */
(function(){
var E=[
'Conseil de la semaine::Tip of the week','Plus d’astuces dans le Club::More tips in the Club','Relancer::Chase up','🧰 Outils malins::🧰 Smart tools','Nouvelle vente::New sale',
'⏳ Bientôt en rupture::⏳ Running out soon','📤 Ce que je dois::📤 What I owe','👥 Club des Commerçants::👥 Merchants Club',
'Une astuce de gestion chaque semaine et l’entraide entre commerçants. Gratuit.::A management tip every week and mutual help between merchants. Free.',
'Rejoindre le Club sur WhatsApp::Join the Club on WhatsApp','Plus tard::Later','📣 Mon stock en statut::📣 My stock on status',
'Choisissez vos produits et publiez-les sur votre statut WhatsApp.::Choose your products and post them on your WhatsApp status.','Publier mon stock::Post my stock',
'🎤 Dicter la vente::🎤 Dictate the sale','Client fidèle (points, facultatif)::Loyal customer (points, optional)','Aucun::None','moins d’un jour::less than a day',
'Jours de stock restants::Days of stock left','Estimation d’après vos ventes des 14 derniers jours.::Estimate based on your sales over the last 14 days.','📣 Annoncer un produit sur WhatsApp::📣 Announce a product on WhatsApp',
'📲 Relancer le retard::📲 Chase overdue','Plafond de crédit (FCFA, facultatif)::Credit limit (FCFA, optional)','📲 Rappel WhatsApp::📲 WhatsApp reminder','Ex. 20000::e.g. 20000',
'Sauvegarde cloud::Cloud backup','Gardez vos données en sécurité même si vous changez de téléphone.::Keep your data safe even if you change phones.',
'Envoyer ma sauvegarde::Send my backup','Copier le texte::Copy the text','Installer sur le téléphone::Install on the phone','Android ::Android ',
'dans Chrome, appuyez sur ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».::in Chrome, tap ⋮ then “Install app” or “Add to home screen”.',
'dans Safari, appuyez sur Partager puis « Sur l’écran d’accueil ».::in Safari, tap Share then “Add to Home Screen”.',
'Aide et informations::Help and information','▶ Voir la vidéo (35 s)::▶ Watch the video (35 s)','💬 Contacter le support WhatsApp::💬 Contact WhatsApp support','Conditions::Terms','Confidentialité::Privacy','← Retour::← Back',
'Outils malins::Smart tools','Pour mieux gérer la boutique chaque jour.::To manage your shop better every day.','Objectif de vente du jour::Daily sales goal',
'Une barre de progression s’affiche sur l’accueil. Laissez vide pour la retirer.::A progress bar shows on the home screen. Leave empty to remove it.','Objectif (FCFA)::Goal (FCFA)','Enregistrer l’objectif::Save goal',
'Caisse du soir::Evening cash count','Comptez l’argent en caisse et voyez tout de suite s’il manque ou s’il y a trop.::Count the cash and see right away if some is missing or in excess.',
'Commander au fournisseur::Order from the supplier','L’app calcule ce qu’il faut recommander d’après vos ventes, puis prépare le message WhatsApp.::The app works out what to reorder from your sales, then prepares the WhatsApp message.',
'Catalogue de prix::Price list','Envoyez votre liste de prix du jour à vos clients sur WhatsApp.::Send your price list of the day to your customers on WhatsApp.','Prix::Prices',
'Augmentez tous vos prix de 5 % en un clic, ou trouvez le bon prix de vente.::Raise all your prices by 5 % in one click, or find the right selling price.','Inventaire rapide::Quick inventory',
'Comptez vos produits et découvrez ce qui a disparu.::Count your products and find out what has gone missing.','Résumé de la semaine::Weekly summary','Le bilan de vos 7 derniers jours sur WhatsApp.::Your last 7 days report on WhatsApp.',
'Sauvegarde en fichier::File backup','Gardez une copie de vos données et restaurez-la si besoin.::Keep a copy of your data and restore it if needed.','Ma boutique et logo::My shop and logo',
'Nom, téléphone, adresse et logo sur vos reçus en image.::Name, phone, address and logo on your image receipts.','Fidélité clients::Customer loyalty','Des points pour vos meilleurs clients, avec une récompense.::Points for your best customers, with a reward.',
'Reprendre mon cahier::Import my notebook','Recopiez les dettes et le stock de votre cahier papier.::Copy the debts and stock from your paper notebook.','Mes boutiques::My shops','Gérez plusieurs boutiques dans la même application.::Manage several shops in the same app.',
'Affiche pour mon statut WhatsApp::Poster for my WhatsApp status','Annoncez un nouveau produit, une promo ou un déstockage à vos proches.::Announce a new product, a promo or a clearance to your contacts.',
'Ce que je dois::What I owe','Notez ce que vous devez à vos fournisseurs.::Note what you owe your suppliers.','Mon catalogue en lien::My catalogue link','Envoyez vos produits et prix en un lien à vos clients.::Send your products and prices to your customers as a link.',
'Njangi (tontine)::Njangi (tontine)','Suivez les cotisations et le tour de chacun.::Track contributions and everyone’s turn.','Parrainer un commerçant::Refer a merchant','Gagnez 1 mois Pro gratuit par commerçant parrainé.::Earn 1 free Pro month per merchant referred.',
'Ex. 50000::e.g. 50000','Les 7 derniers jours, prêt à envoyer.::The last 7 days, ready to send.','Envoyer sur WhatsApp::Send on WhatsApp','🖼 Envoyer en image::🖼 Send as image',
'Affiche pour mon statut::Poster for my status','Créez une affiche et un texte prêts à publier. Dans WhatsApp, choisissez « Mon statut ».::Create a poster and a text ready to post. In WhatsApp, choose “My status”.',
'Produit::Product','Choisir un produit::Choose a product','Type d’annonce::Announcement type','🆕 NOUVEAU::🆕 NEW','🔥 PROMO::🔥 PROMO','⚠️ DERNIÈRES PIÈCES::⚠️ LAST PIECES','💥 DÉSTOCKAGE::💥 CLEARANCE','✅ EN STOCK::✅ IN STOCK',
'Ancien prix::Old price','Prix annoncé::Announced price','Petit message (facultatif)::Short message (optional)','Créer l’affiche::Create the poster','Texte prêt à coller::Text ready to paste',
'📲 Publier sur mon statut WhatsApp::📲 Post on my WhatsApp status','Dans la liste qui s’ouvre, choisissez WhatsApp puis « Mon statut ».::In the list that opens, choose WhatsApp then “My status”.','Ex. Valable jusqu’à samedi::e.g. Valid until Saturday',
'Les marchandises prises à crédit chez vos fournisseurs.::Goods taken on credit from your suppliers.','Total à payer::Total to pay','Fournisseur::Supplier','Montant dû (FCFA)::Amount due (FCFA)','À payer avant le (facultatif)::Pay before (optional)','Note (facultatif)::Note (optional)','Ajouter::Add',
'Payer::Pay','Ex. Grossiste Mokolo::e.g. Mokolo wholesaler','Ex. 10 sacs de riz::e.g. 10 bags of rice','Montant payé::Amount paid','Sans date limite::No due date','Vous ne devez rien. 🎉::You owe nothing. 🎉',
'Un lien à envoyer à vos clients : ils voient vos produits en stock et leurs prix, et vous commandent sur WhatsApp. Aucune installation pour eux.::A link to send to your customers: they see your products in stock and their prices, and order from you on WhatsApp. Nothing to install for them.',
'📲 Envoyer le catalogue::📲 Send the catalogue','Copier le lien::Copy the link','Mon catalogue en lien::My catalogue link',
'Suivez qui a cotisé et qui reçoit à chaque tour.::Track who has contributed and who receives each round.','Nom du groupe::Group name','Cotisation par personne (FCFA)::Contribution per person (FCFA)','Membres (un nom par ligne, dans l’ordre de passage)::Members (one name per line, in order of turn)','Créer le groupe::Create the group',
'Ex. Njangi des commerçantes::e.g. Women traders’ njangi','Aidez un autre commerçant à quitter son cahier, et gagnez 1 mois Pro gratuit.::Help another merchant leave their notebook, and earn 1 free Pro month.','Comment ça marche::How it works',
'1. Envoyez le message ci-dessous à un commerçant.::1. Send the message below to a merchant.','2. Quand il prend un abonnement Pro, il indique votre code parrain.::2. When he takes a Pro subscription, he gives your referral code.','3. Vous recevez 1 mois Pro offert.::3. You get 1 free Pro month.',
'Votre code parrain :::Your referral code:','(Le lien contient mon code parrain, tu n’as rien à écrire.)::(The link contains my referral code, you have nothing to type.)','📲 Envoyer sur WhatsApp::📲 Send on WhatsApp',
'Mon stock en statut::My stock on status','Cochez les produits à annoncer. L’application crée une affiche avec leurs prix, à publier sur votre statut WhatsApp.::Tick the products to announce. The app creates a poster with their prices, to post on your WhatsApp status.',
'Tout cocher::Tick all','Tout décocher::Untick all','Reçoit ce tour::Receives this round','Collecté ::Collected ','Pas encore payé::Not paid yet','✓ Payé::✓ Paid','📲 Rappel au groupe sur WhatsApp::📲 Group reminder on WhatsApp','Passer au tour suivant::Go to next round','Supprimer ce groupe::Delete this group','Groupe introuvable.::Group not found.',
'DISPONIBLE::AVAILABLE','En stock aujourd’hui · ::In stock today · ','Passez ou écrivez-moi !::Drop by or write to me!'
];
E.forEach(function(x){var i=x.lastIndexOf('::');if(i>0){var k=x.slice(0,i),v=x.slice(i+2);if(k.slice(-1)===':'&&x.indexOf(':::')>-1){k=x.slice(0,x.indexOf(':::')+1);v=x.slice(x.indexOf(':::')+3)}EX[k]=v}});
[[' produit(s) en stock avec un prix seront dans le catalogue.',' product(s) in stock with a price will be in the catalogue.'],
 ['Le lien montre l’état du stock à l’instant où vous le créez : renvoyez-le après chaque changement.','The link shows the stock as it is when you create it: send it again after each change.'],
 ['à payer à vos fournisseurs','to pay to your suppliers'],[' échéance(s) proche(s)',' due date(s) coming up'],['📦 À recommander bientôt : ','📦 Reorder soon: '],
 [' en stock',' in stock'],[' membres',' members'],[' chacun',' each'],['Tour ','Round '],['Cotisation : ','Contribution: '],
 ['En retard : ','Late: '],['À payer avant le ','Due by '],
 ['Produit n°1 : ','Top product: '],[' vendus)',' sold)'],['Dont à crédit : ','Of which on credit: '],['Dépenses : ','Expenses: '],['Dettes clients : ','Customer debts: '],[' en retard)',' overdue)'],[' : résumé de la semaine (',': weekly summary ('],
 ['Bonjour ! J’utilise « Mon Carnet Digital » pour noter mes ventes, mon stock et les dettes de mes clients sur mon téléphone. Essai gratuit de 14 jours :','Hello! I use “Mon Carnet Digital” to record my sales, stock and my customers’ debts on my phone. 14-day free trial:'],
 ['Plafond de crédit','Credit limit']
].forEach(function(p){PH.push(p)});
[['Vos données sont gardées dans ce navigateur, sur cet appareil.','Your data is kept in this browser, on this device.'],[' Dernière sauvegarde : ',' Last backup: '],[' Envoyez la copie sur WhatsApp (à vous-même ou à un proche) ou copiez le texte.',' Send the copy on WhatsApp (to yourself or a relative) or copy the text.']].forEach(function(p){PH.push(p)});
['💡 Your real profit = sales − purchase price − expenses. Write down the purchase price of your 5 best-selling products.','💡 Set a credit limit for each customer and always ask for a promised payment date.','💡 Reorder before you run out: check every week which products you sell the most.','💡 Announce your new products and prices on your WhatsApp status with the app’s poster.'].forEach(function(v,i){EX[TIPS4[i]]=v});
[['Mise en route de mon cahier','Set up my notebook'],['Photographiez les pages de votre cahier. Nous recopions vos dettes et votre stock, et vous les ajoutez en un clic. Aucune discussion à avoir.','Photograph the pages of your notebook. We copy your debts and stock, and you add them in one tap. No discussion needed.'],['1. Prenez vos photos','1. Take your photos'],['📷 Ajouter des photos','📷 Add photos'],['2. Payez','2. Pay'],['Collez ici le SMS de confirmation du paiement','Paste the payment confirmation SMS here'],['Collez le message reçu après le paiement','Paste the message received after payment'],['Envoyer ma commande','Send my order'],['Envoyer ma réponse','Send my reply'],['Vérifier et ajouter à mon carnet','Check and add to my ledger'],['Nouvelle commande','New order'],['🔄 Actualiser','🔄 Refresh'],['Reprendre l’envoi','Resume sending'],['Pas envie de recopier ?','Don’t want to copy it?'],['Photographiez vos pages : nous les recopions pour vous.','Photograph your pages: we copy them for you.'],['Faire recopier mon cahier','Have my notebook copied'],['Envoyez des photos de votre cahier : nous recopions vos dettes et votre stock.','Send photos of your notebook: we copy your debts and stock.'],
['📥 Commande reçue. Nous vérifions votre paiement et vos photos.','📥 Order received. We are checking your payment and photos.'],['✍️ Votre cahier est en cours de saisie.','✍️ Your notebook is being typed in.'],['❓ Nous avons une question pour vous.','❓ We have a question for you.'],['✅ Votre cahier est prêt !','✅ Your notebook is ready!'],['🎉 Commande terminée.','🎉 Order completed.']].forEach(function(x){EX[x[0]]=x[1]});
[[' Tarif : ','Price: '],['Maximum 10 photos.','Maximum 10 photos.'],[' pour ',' for ']].slice(0,1).forEach(function(p){PH.push(p)});
EX['Collecté :']='Collected:';EX['Ex. Mama Adèle']='e.g. Mama Adele';EX['Ex. Fatou']='e.g. Fatou';
PH.sort(function(a,b){return b[0].length-a[0].length});
RX.push([/^(\d+) clients? en retard$/,'$1 customer(s) overdue'],[/^📲 Relancer mes clients \((\d+)\)$/,'📲 Chase my customers ($1)'],[/^(\d+) jours?$/,'$1 day(s)'],[/^≈ (\d+) jours?$/,'≈ $1 day(s)'],[/^de stock \((\d+) restant\)$/,'of stock ($1 left)'],
 [/^sur (\d[\d\s ]*FCFA)$/,'out of $1'],[/^Créer l’affiche \((\d+) produits?\)$/,'Create the poster ($1 product(s))'],[/(\d{2}\/\d{2}\/\d{4}) au (\d{2}\/\d{2}\/\d{4})/g,'$1 to $2']);
})();

/* ================= VAGUE 7 : mise en route du cahier (commande en ligne) ================= */
var SB={url:'https://brgasbiviupkmvxxfege.supabase.co',key:'sb_publishable_Bc3DafpRFUGH_aw4q_ISJA_gQMQxnFT'};
var CAH={maxPhotos:10,om:'695321078',tiers:[[3,2000],[6,3000],[10,4000]]};
function chPrice(n){for(var i=0;i<CAH.tiers.length;i++)if(n<=CAH.tiers[i][0])return CAH.tiers[i][1];return CAH.tiers[CAH.tiers.length-1][1]}
var chPhotos=[],chBusy=false,chForm={proof:'',ok:false};
function sbH(extra){return Object.assign({apikey:SB.key},extra||{})}
function sbRpc(fn,body){return fetch(SB.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:sbH({'Content-Type':'application/json'}),body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.text().then(function(t){return t?JSON.parse(t):null})})}
function chToken(){var a=new Uint8Array(24);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}
function chCompress(file){return new Promise(function(res,rej){
  var im=new Image(),u=URL.createObjectURL(file);
  im.onerror=function(){URL.revokeObjectURL(u);rej(new Error('img'))};
  im.onload=function(){
    function go(max,q){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      c.toBlob(function(b){if(b&&b.size>1400000&&q>0.5)return go(max*0.8,q-0.12);URL.revokeObjectURL(u);b?res(b):rej(new Error('blob'))},'image/jpeg',q)}
    go(1800,0.74)};
  im.src=u})}
window.chPick=function(files){
  var l=Array.prototype.slice.call(files||[]);if(!l.length)return;
  var room=CAH.maxPhotos-chPhotos.length;if(l.length>room){note('Maximum '+CAH.maxPhotos+' photos par commande.');l=l.slice(0,room)}
  note('Préparation des photos…');
  Promise.all(l.map(chCompress)).then(function(bs){bs.forEach(function(b){chPhotos.push({b:b,u:URL.createObjectURL(b)})});chKeep();render()}).catch(function(){note('Une photo n’a pas pu être lue. Réessayez.')});
};
window.chDel=function(i){var p=chPhotos.splice(i,1)[0];if(p)URL.revokeObjectURL(p.u);chKeep();render()};
function chKeep(){var e=$('ch-pf');if(e)chForm.proof=e.value;var c=$('ch-ok');if(c)chForm.ok=c.checked}
window.chKeep=chKeep;
XV.cahier=function(){
  var h=back('outils')+'<h1>Mise en route de mon cahier</h1>';
  if(!S.cah){
    chKeep();
    var n=chPhotos.length,pr=n?chPrice(n):CAH.tiers[0][1];
    h+='<p class="sub">Photographiez les pages de votre cahier. Nous recopions vos dettes et votre stock, et vous les ajoutez en un clic. Aucune discussion à avoir.</p>'
     +'<div class="card"><div class="t">1. Prenez vos photos</div><p class="m">À plat, en pleine lumière, sans ombre. Une page par photo, écriture bien lisible. Pas de pages anciennes déjà payées. Maximum '+CAH.maxPhotos+' photos.</p>'
     +'<input type="file" id="ch-f" accept="image/*" multiple style="display:none" onchange="chPick(this.files)"><button class="full" style="margin-top:0" onclick="$(\'ch-f\').click()">📷 Ajouter des photos</button>'
     +(n?'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">'+chPhotos.map(function(p,i){return '<div style="position:relative"><img src="'+p.u+'" style="width:100%;height:90px;object-fit:cover;border-radius:10px"><button class="ghost small" style="position:absolute;top:2px;right:2px;padding:2px 8px;min-height:0" onclick="chDel('+i+')">✕</button></div>'}).join('')+'</div><p class="m">'+n+' photo'+(n>1?'s':'')+'</p>':'')+'</div>';
    h+='<div class="card"><div class="t">2. Payez</div><p class="m">Tarif : <b>'+fmt(pr)+'</b> '+(n?'pour '+n+' photo'+(n>1?'s':''):'(jusqu’à 3 photos)')+'. '+CAH.tiers.map(function(t,i){return (i?(CAH.tiers[i-1][0]+1):1)+' à '+t[0]+' photos : '+fmt(t[1])}).join(' · ')+'.</p>'
     +'<a class="btn" style="display:block" href="tel:%23150*1*1*'+esc(CAH.om)+'*'+pr+'*2%23">📲 Payer '+fmt(pr)+' par Orange Money</a>'
     +'<label>Collez ici le SMS de confirmation du paiement</label><textarea id="ch-pf" rows="3" oninput="chKeep()" placeholder="Collez le message reçu après le paiement">'+esc(chForm.proof)+'</textarea></div>';
    h+='<div class="card"><label class="item" style="display:flex;gap:10px;align-items:flex-start;margin:0"><input type="checkbox" id="ch-ok" style="width:22px;height:22px;flex:none" '+(chForm.ok?'checked ':'')+'onchange="chKeep()"><span class="m" style="margin:0">J’accepte que mes photos soient lues pour recopier mon cahier. Elles ne sont vues que par l’équipe et sont supprimées après la livraison.</span></label></div>'
     +'<button class="full" onclick="chSend()">Envoyer ma commande</button>';
    return h;
  }
  var c=S.cah,st=c.status||'recue';
  h+='<div class="card" style="text-align:center"><div class="m">Commande</div><div style="font-size:18px;font-weight:800">'+esc(c.ref||'')+'</div><div class="m">'+c.pages+' photo'+(c.pages>1?'s':'')+' – '+fmt(c.price)+'</div></div>';
  if(c.up<c.pages)h+='<div class="card"><p class="m" style="margin-top:0">Envoi des photos en cours : '+c.up+' sur '+c.pages+'.</p><button class="full" onclick="chResume()">Reprendre l’envoi</button></div>';
  var tx={recue:'📥 Commande reçue. Nous vérifions votre paiement et vos photos.',en_cours:'✍️ Votre cahier est en cours de saisie.',question:'❓ Nous avons une question pour vous.',prete:'✅ Votre cahier est prêt !',terminee:'🎉 Commande terminée.',annulee:'Cette commande a été annulée. Si vous avez payé, contactez le support.'}[st]||'';
  h+='<div class="card"><div class="t">'+tx+'</div>';
  if(st==='question')h+='<p class="m" style="color:var(--ink)">'+esc(c.question||'')+'</p><input id="ch-an" placeholder="Votre réponse (court)" maxlength="200"><button class="full" onclick="chAnswer()">Envoyer ma réponse</button>';
  if(st==='prete')h+='<p class="m">Vérifiez bien les montants avant d’ajouter. Vous pourrez corriger les lignes.</p><button class="full" onclick="chOpenResult()">Vérifier et ajouter à mon carnet</button>';
  if(st==='terminee')h+='<button class="ghost full" onclick="chNew()">Nouvelle commande</button>';
  h+='<button class="ghost full" onclick="chRefresh(1)">🔄 Actualiser</button></div>';
  return h;
};
window.chSend=function(){
  chKeep();if(chBusy)return;
  var n=chPhotos.length,pf=(chForm.proof||'').trim();
  if(!n){note('Ajoutez au moins une photo.');return}
  if(pf.length<15){note('Collez le SMS de confirmation du paiement.');return}
  if(!chForm.ok){note('Cochez la case d’accord.');return}
  chBusy=true;note('Envoi de la commande…');
  var tok=chToken(),price=chPrice(n);
  sbRpc('cahier_create',{p_token:tok,p_sid:S.sid||'',p_shop:S.shop||'',p_phone:S.shopTel||'',p_pages:n,p_pay_txt:pf}).then(function(id){
    S.cah={tok:tok,id:id,ref:String(id).slice(0,8).toUpperCase(),pages:n,price:price,up:0,status:'recue'};save();chBusy=false;chResume();
  }).catch(function(){chBusy=false;note('Envoi impossible. Vérifiez votre connexion et réessayez.')});
};
window.chResume=function(){
  var c=S.cah;if(!c||chBusy)return;chBusy=true;
  (function next(){
    if(c.up>=c.pages||c.up>=chPhotos.length){chBusy=false;if(c.up>=c.pages){chPhotos.forEach(function(p){URL.revokeObjectURL(p.u)});chPhotos=[];note('Photos envoyées.')}else note('Photos perdues (application fermée). Contactez le support.');save();render();return}
    var p=chPhotos[c.up];
    fetch(SB.url+'/storage/v1/object/cahiers/'+c.tok+'/'+(c.up+1)+'.jpg',{method:'POST',headers:sbH({'Content-Type':'image/jpeg'}),body:p.b}).then(function(r){
      if(!r.ok&&r.status!==409)throw new Error('http '+r.status);c.up++;save();render();next()}).catch(function(){chBusy=false;note('Envoi interrompu : touchez « Reprendre l’envoi ».');render()});
  })();
};
window.chRefresh=function(manual){
  var c=S.cah;if(!c)return;
  sbRpc('cahier_get',{p_token:c.tok}).then(function(r){var o=r&&r[0];if(!o)return;
    var ch=(c.status!==o.status)||(c.question!==o.question);
    c.status=o.status;c.question=o.question;c.result=o.result;save();if(ch||manual){if(manual&&!ch)note('À jour.');render()}
  }).catch(function(){if(manual)note('Connexion impossible.')});
};
window.chAnswer=function(){var v=($('ch-an').value||'').trim();if(!v){note('Écrivez votre réponse.');return}
  sbRpc('cahier_answer',{p_token:S.cah.tok,p_answer:v}).then(function(){S.cah.status='en_cours';save();render();note('Réponse envoyée.')}).catch(function(){note('Envoi impossible.')})};
window.chOpenResult=function(){
  var r=S.cah.result||{};go('reprise');
  setTimeout(function(){var d=$('rp-d'),p=$('rp-p');if(d)d.value=r.d||'';if(p)p.value=r.p||'';if(window.repView)repView()},60);
};
window.chNew=function(){S.cah=null;chPhotos=[];chForm={proof:'',ok:false};save();render()};
var _repGo7=window.repGo;
window.repGo=function(){
  var a=S.clients.length,b=S.products.length,fromOrder=S.cah&&S.cah.status==='prete';
  _repGo7();
  if(fromOrder&&(S.clients.length!==a||S.products.length!==b)){
    sbRpc('cahier_close',{p_token:S.cah.tok}).catch(function(){});S.cah.status='terminee';save();
  }
};
var _rep7=XV.reprise;
XV.reprise=function(){return _rep7()+(S.cah?'':'<div class="card"><div class="t">Pas envie de recopier ?</div><p class="m">Photographiez vos pages : nous les recopions pour vous.</p><button class="full navy" style="margin-top:0" onclick="go(\'cahier\')">Faire recopier mon cahier</button></div>')};
var _out7=XV.outils;
XV.outils=function(){return _out7()+'<div class="card"><div class="t">Mise en route de mon cahier</div><p class="m">Envoyez des photos de votre cahier : nous recopions vos dettes et votre stock.</p><button class="full navy" style="margin-top:0" onclick="go(\'cahier\')">Ouvrir</button></div>'};
document.addEventListener('visibilitychange',function(){if(!document.hidden&&S.cah&&S.cah.status!=='terminee'&&tab==='cahier')chRefresh(0)});
(function(){var f=XV.cahier;XV.cahier=function(){if(S.cah&&!window._chPoll){window._chPoll=1;setTimeout(function(){window._chPoll=0;if(tab==='cahier')chRefresh(0)},400)}return f()}})();


/* ================= VAGUE 8 : abonnement Pro automatique (demande + vérification) ================= */
var proBusy=false,proPoll=0;
window.proSendReq=function(){
  if(proBusy)return;
  var e=$('pf'),pf=e?e.value.trim():proTxt;proTxt=pf;var pl=proPlan();
  var n=$('pf-ph'),ph=n?n.value.replace(/\D/g,'').slice(-9):(S.omNum||'');
  if(!/^6\d{8}$/.test(ph)){note('Entrez le numéro Orange Money qui a payé (9 chiffres).');return}
  S.omNum=ph;proBusy=true;
  sbRpc('pro_request',{p_sid:S.sid,p_shop:S.shop||'',p_phone:S.shopTel||'',p_months:pl.m,p_amount:pl.p,p_proof:pf,p_ref:S.ref||'',p_payer:ph}).then(function(){
    proBusy=false;S.proReq={at:today(),m:pl.m};save();render();note('Demande envoyée. Vérification en cours.');
    var k=0;clearInterval(proPoll);proPoll=setInterval(function(){k++;if(k>18||!S.proReq){clearInterval(proPoll);return}proCheck(0)},10000)
  }).catch(function(){proBusy=false;note('Envoi impossible. Utilisez WhatsApp ci-dessous.')});
};
window.proCheck=function(manual){
  return sbRpc('pro_status',{p_sid:S.sid}).then(function(r){
    var o=r&&r[0];if(!o)return;
    if(o.until_date&&/^\d{4}-\d\d-\d\d$/.test(o.until_date)&&o.until_date>(S.proUntil||'')){
      S.proUntil=o.until_date;S.proReq=null;save();render();
      if(o.until_date>=today())note('Pro activé jusqu’au '+dfr(o.until_date));return}
    if(o.pending){if(manual||o.paid)note(o.paid?'Paiement reçu. Activation en cours.':'Demande en cours de vérification.');return}
    if(o.refused&&S.proReq){S.proReq=null;save();render();note('Paiement non reconnu. Contactez-nous sur WhatsApp.');return}
    if(manual)note('Rien de nouveau pour le moment.')
  }).catch(function(){if(manual)note('Vérification impossible. Réessayez avec internet.')});
};
var _vPro8=vPro;
vPro=function(){
  var h=_vPro8();
  var st=S.proReq?'<p class="m">⏳ Demande envoyée le '+dfr(S.proReq.at)+'. Vérification en cours.</p>':'';
  var c='<div class="card"><div class="t">Envoi automatique</div><p class="m">Après avoir payé, entrez le numéro Orange Money qui a envoyé l’argent, puis envoyez votre demande. Votre Pro s’active tout seul dès que le paiement est reçu : ouvrez l’application, ou touchez « Vérifier ».</p><label>Numéro Orange Money qui a payé</label><input id="pf-ph" inputmode="numeric" maxlength="12" placeholder="Ex. 677123456" value="'+esc(S.omNum||(/^6\d{8}$/.test(S.shopTel||'')?S.shopTel:''))+'">'+st+'<button class="full" onclick="proSendReq()">📨 Envoyer ma demande</button><button class="ghost full" onclick="proCheck(1)">🔄 Vérifier mon abonnement</button></div>';
  var k='<div class="card"><div class="t">J’ai un code</div>';
  return h.indexOf(k)>-1?h.replace(k,c+k):h+c;
};
(function(){
  if(location.hash.indexOf('#cat=')===0)return;
  setTimeout(function(){try{if(S.sid&&(S.proReq||S.proChk!==today())){S.proChk=today();save();proCheck(0)}}catch(e){}},3500);
})();
[['Envoi automatique','Automatic sending'],['Après avoir payé, entrez le numéro Orange Money qui a envoyé l’argent, puis envoyez votre demande. Votre Pro s’active tout seul dès que le paiement est reçu : ouvrez l’application, ou touchez « Vérifier ».','After paying, enter the Orange Money number that sent the money, then send your request. Your Pro activates by itself once the payment is received: open the app, or tap “Check”.'],['Numéro Orange Money qui a payé','Orange Money number that paid'],['Entrez le numéro Orange Money qui a payé (9 chiffres).','Enter the Orange Money number that paid (9 digits).'],['Paiement reçu. Activation en cours.','Payment received. Activation in progress.'],['Collez le SMS de paiement ci-dessus, puis envoyez votre demande. Votre Pro s’active tout seul dès que le paiement est vérifié : ouvrez l’application, ou touchez « Vérifier ».','Paste the payment SMS above, then send your request. Your Pro activates by itself once the payment is checked: open the app, or tap “Check”.'],['📨 Envoyer ma demande','📨 Send my request'],['🔄 Vérifier mon abonnement','🔄 Check my subscription'],['⏳ Demande envoyée le ','⏳ Request sent on '],['. Vérification en cours.','. Checking in progress.'],['Collez d’abord le SMS de paiement.','Paste the payment SMS first.'],['Demande envoyée. Vérification en cours.','Request sent. Checking in progress.'],['Envoi impossible. Utilisez WhatsApp ci-dessous.','Could not send. Use WhatsApp below.'],['Demande en cours de vérification.','Request being checked.'],['Rien de nouveau pour le moment.','Nothing new for now.'],['Vérification impossible. Réessayez avec internet.','Could not check. Try again with internet.'],['Paiement non reconnu. Contactez-nous sur WhatsApp.','Payment not recognised. Contact us on WhatsApp.']].forEach(function(p){PH.push(p)});PH.sort(function(a,b){return b[0].length-a[0].length});


/* iPhone : le lien d'appel USSD ne fonctionne pas (WhatsApp s'ouvre, # et * perdus) : on affiche le code à copier */
function isIOS(){var u=navigator.userAgent||'';return /iPad|iPhone|iPod/.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
window.copyUssd=function(code){
  var ok=function(){note('Code copié. Collez-le dans le clavier du téléphone.')},ko=function(){note('Copie impossible. Recopiez le code à la main.')};
  try{navigator.clipboard.writeText(code).then(ok).catch(function(){try{var t=document.createElement('textarea');t.value=code;document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);ok()}catch(e){ko()}})}catch(e){ko()}
};
function iosFix(h){
  if(!isIOS())return h;
  return h.replace(/<a class="btn"[^>]*href="tel:%23150\*1\*1\*(\d+)\*(\d+)\*2%23"[^>]*>[^<]*<\/a>(<p class="m" style="margin:6px 0 0">[^<]*<\/p>)?/g,function(_,om,p){
    var code='#150*1*1*'+om+'*'+p+'*2#';
    return '<div style="border:1px solid var(--line,#e2dccb);border-radius:14px;padding:12px;margin:8px 0"><b>Sur iPhone</b><p class="m" style="margin:6px 0">1. Touchez « Copier le code ».<br>2. Ouvrez l’app Téléphone et collez le code dans le clavier.<br>3. Appuyez sur appel, puis tapez votre code secret.</p><div style="font-size:18px;font-weight:700;word-break:break-all;margin:6px 0">'+code+'</div><button class="full" style="margin-top:6px" onclick="copyUssd(\''+code+'\')">📋 Copier le code</button></div>'});
}
var _vPro9=vPro;vPro=function(){return iosFix(_vPro9())};
var _xc9=XV.cahier;XV.cahier=function(){return iosFix(_xc9.apply(this,arguments))};
[['Sur iPhone','On iPhone'],['1. Touchez « Copier le code ».','1. Tap “Copy the code”.'],['2. Ouvrez l’app Téléphone et collez le code dans le clavier.','2. Open the Phone app and paste the code on the keypad.'],['3. Appuyez sur appel, puis tapez votre code secret.','3. Press call, then type your secret code.'],['📋 Copier le code','📋 Copy the code'],['Code copié. Collez-le dans le clavier du téléphone.','Code copied. Paste it on the phone keypad.'],['Copie impossible. Recopiez le code à la main.','Could not copy. Type the code by hand.']].forEach(function(p){PH.push(p)});PH.sort(function(a,b){return b[0].length-a[0].length});


/* ================= VAGUE 9 : sauvegarde dans le nuage chiffrée (sans e-mail) ================= */
var NU={alpha:'ABCDEFGHJKMNPQRSTUVWXYZ23456789',max:1500000,busy:false,t:0,keys:{},show:false};
function nuB64(u){var s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function nuUn(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function nuNorm(c){return String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function nuFmt(c){return c.replace(/(.{4})(?=.)/g,'$1-')}
function nuGen(){var a=NU.alpha,o='';while(o.length<16){var b=crypto.getRandomValues(new Uint8Array(32));for(var i=0;i<b.length&&o.length<16;i++)if(b[i]<248)o+=a[b[i]%31]}return o}
function nuKey(code,salt){
  var k=code+'|'+nuB64(salt);if(NU.keys[k])return Promise.resolve(NU.keys[k]);
  return crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']).then(function(m){
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:120000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}).then(function(key){NU.keys[k]=key;return key});
}
function nuToken(code,sid){return crypto.subtle.digest('SHA-256',new TextEncoder().encode('bk-write:'+sid+':'+code)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')})}
function nuGz(u8){
  if(!window.CompressionStream)return Promise.resolve({z:0,data:u8});
  return new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function(b){return {z:1,data:new Uint8Array(b)}}).catch(function(){return {z:0,data:u8}});
}
function nuGun(u8){return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function nuData(level){
  var o=JSON.parse(JSON.stringify(S));['pin','epin','ntfy','nuage','cah','proReq','proChk'].forEach(function(k){delete o[k]});
  if(level>=1&&o.products)o.products.forEach(function(p){delete p.pic});
  if(level>=2)delete o.logo;
  return o;
}
function nuPack(code,level){
  var txt=JSON.stringify(nuData(level)),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  return nuGz(new TextEncoder().encode(txt)).then(function(g){
    return nuKey(code,salt).then(function(key){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,g.data)}).then(function(ct){
      return {s:JSON.stringify({v:1,z:g.z,s:nuB64(salt),i:nuB64(iv),c:nuB64(new Uint8Array(ct))}),h:h53(txt).toString(36),lv:level}})});
}
function nuPackFit(code){
  return nuPack(code,0).then(function(r){if(r.s.length<=NU.max)return r;return nuPack(code,1).then(function(r2){if(r2.s.length<=NU.max)return r2;return nuPack(code,2)})});
}
function nuUnpack(str,code){
  var h=JSON.parse(str);
  return nuKey(code,nuUn(h.s)).then(function(key){return crypto.subtle.decrypt({name:'AES-GCM',iv:nuUn(h.i)},key,nuUn(h.c))}).then(function(buf){var u=new Uint8Array(buf);return h.z?nuGun(u):u}).then(function(u){return JSON.parse(new TextDecoder().decode(u))});
}
window.nuPush=function(manual){
  var n=S.nuage;if(!n||!n.on||!n.ack||!n.code||NU.busy)return Promise.resolve();
  if(!isPro()){if(manual)note('La sauvegarde automatique est une fonction Pro.');return Promise.resolve()}
  NU.busy=true;
  return nuPackFit(n.code).then(function(r){
    if(!manual&&r.h===n.hash){NU.busy=false;return}
    if(r.s.length>NU.max*1.6)throw new Error('big');
    return nuToken(n.code,n.sid).then(function(tk){return sbRpc('bk_put',{p_sid:n.sid,p_token:tk,p_blob:r.s})}).then(function(){
      n.last=new Date().toISOString();n.hash=r.h;n.size=r.s.length;n.lv=r.lv;_save();NU.busy=false;
      if(manual){render();note('Sauvegarde faite.')}else if(tab==='nuage')render()})
  }).catch(function(e){NU.busy=false;if(manual)note(/big/.test(e&&e.message)?'Données trop volumineuses.':/trop_vite/.test(e&&e.message)?'Patientez quelques secondes puis réessayez.':'Sauvegarde impossible pour le moment.')});
};
window.nuOn=function(){
  if(!isPro()){go('pro');return}
  if(!$('nu-ok')||!$('nu-ok').checked){note('Cochez la case pour confirmer votre accord.');return}
  S.nuage={on:1,ack:0,sid:S.sid,code:nuGen(),last:'',hash:'',size:0};_save();NU.show=true;render();
};
window.nuAck=function(){
  if(!$('nu-ack')||!$('nu-ack').checked){note('Notez d’abord votre code, puis cochez la case.');return}
  S.nuage.ack=1;_save();NU.show=false;render();nuPush(1);
};
window.nuShow=function(){NU.show=!NU.show;render()};
window.nuCopy=function(){
  var c=nuFmt(S.nuage.code),ok=function(){note('Code copié.')},ko=function(){note('Copie impossible. Notez le code à la main.')};
  try{navigator.clipboard.writeText(c).then(ok).catch(ko)}catch(e){ko()}
};
window.nuShare=function(){
  var t='Sauvegarde Mon Carnet Digital\nIdentifiant boutique : '+S.nuage.sid+'\nCode de récupération : '+nuFmt(S.nuage.code);
  if(navigator.share)navigator.share({text:t}).catch(function(){});else nuCopy();
};
window.nuOff=function(){
  ask('nuoff','Cela supprime la copie dans le nuage.',function(){
    var n=S.nuage;nuToken(n.code,n.sid).then(function(tk){return sbRpc('bk_delete',{p_sid:n.sid,p_token:tk})}).then(function(){S.nuage=null;_save();NU.show=false;render();note('Copie supprimée.')}).catch(function(){note('Suppression impossible. Réessayez avec internet.')});
  });
};
window.nuRestore=function(){
  var sid=nuNorm($('nu-rsid').value),code=nuNorm($('nu-rcode').value);
  if(sid.length<4||code.length!==16){note('Entrez l’identifiant de la boutique et le code de 16 caractères.');return}
  ask('nurest','Cela remplace les données de ce téléphone.',function(){
    sbRpc('bk_get',{p_sid:sid}).then(function(r){var o=r&&r[0];if(!o||!o.blob)throw new Error('none');return nuUnpack(o.blob,code)}).then(function(p){
      if(!(p&&p.sales&&p.products&&p.clients))throw new Error('bad');
      var old=S;
      p.sid=sid;p.first=dMin(p.first,old.first);p.proUntil=old.proUntil||'';
      p.pin='';p.epin='';p.ntfy=old.ntfy||'';p.exp=p.exp||[];p.onb=1;
      p.nuage={on:1,ack:1,sid:sid,code:code,last:new Date().toISOString(),hash:'',size:0};
      S=p;_save();go('home');note('Données restaurées.');try{proCheck(0)}catch(e){}
    }).catch(function(e){note(/none/.test(e&&e.message)?'Aucune sauvegarde pour cet identifiant.':'Code incorrect ou sauvegarde illisible.')});
  });
};
XV.nuage=function(){
  var n=S.nuage,h=back('more')+'<h1>Sauvegarde dans le nuage</h1><p class="sub">Retrouvez vos ventes, votre stock et vos dettes si vous perdez ou changez de téléphone.</p>';
  if(n&&n.on&&!n.ack){
    h+='<div class="card"><div class="t">Votre code de récupération</div><div style="font-size:24px;font-weight:700;letter-spacing:1px;text-align:center;margin:12px 0;word-break:break-all">'+esc(nuFmt(n.code))+'</div><p class="m">Notez-le sur papier, avec l’identifiant de votre boutique : <b>'+esc(n.sid)+'</b>. <b>Sans ce code, personne ne peut lire votre sauvegarde, pas même nous.</b> Si vous le perdez, la sauvegarde sera inutilisable.</p><button class="ghost full" onclick="nuCopy()">📋 Copier le code</button><button class="ghost full" onclick="nuShare()">📤 Me l’envoyer sur WhatsApp</button><label style="display:flex;gap:8px;align-items:flex-start;margin:12px 0"><input id="nu-ack" type="checkbox" style="width:auto;margin-top:3px"><span>J’ai noté mon code et mon identifiant.</span></label><button class="full" onclick="nuAck()">Terminer et sauvegarder</button></div>';
  }else if(n&&n.on){
    h+='<div class="card"><div class="t">Sauvegarde active</div><p class="m">'+(n.last?'Dernière sauvegarde : '+esc(new Date(n.last).toLocaleString('fr-FR')):'Pas encore de sauvegarde.')+'<br>Identifiant de la boutique : <b>'+esc(n.sid)+'</b>'+(n.lv?'<br>Les photos de produits ne sont pas sauvegardées (trop volumineuses).':'')+'</p>'+(isPro()?'<p class="m">Une copie est envoyée automatiquement chaque jour, quand vous avez internet.</p>':'<p class="m">⚠️ Votre Pro est terminé : la sauvegarde automatique est suspendue. Vous pouvez toujours restaurer.</p>')+'<button class="full" onclick="nuPush(1)">Sauvegarder maintenant</button><button class="ghost full" onclick="nuShow()">'+(NU.show?'Masquer':'Afficher')+' mon code</button>'+(NU.show?'<div style="font-size:22px;font-weight:700;text-align:center;margin:10px 0;word-break:break-all">'+esc(nuFmt(n.code))+'</div><button class="ghost full" onclick="nuCopy()">📋 Copier le code</button>':'')+'<button class="ghost full" onclick="nuOff()">Arrêter et supprimer la copie</button></div>';
  }else{
    h+='<div class="card"><div class="t">Sauvegarde automatique <span class="tag">Pro</span></div><p class="m">Une copie de votre carnet est envoyée chaque jour, quand vous avez internet. Elle est <b>chiffrée sur votre téléphone</b> avec un code que vous seul avez : nous ne pouvons pas la lire. Vous pouvez la supprimer quand vous voulez.</p><label style="display:flex;gap:8px;align-items:flex-start;margin:10px 0"><input id="nu-ok" type="checkbox" style="width:auto;margin-top:3px"><span>J’accepte l’envoi d’une copie chiffrée de mes données.</span></label><button class="full" onclick="nuOn()">Activer la sauvegarde</button></div>';
  }
  h+='<div class="card"><div class="t">Restaurer une sauvegarde</div><p class="m">Sur un nouveau téléphone, entrez l’identifiant de votre boutique et votre code de 16 caractères.</p><label>Identifiant de la boutique</label><input id="nu-rsid" autocapitalize="characters" autocomplete="off" placeholder="Ex. A7K3Q9"><label>Code de récupération</label><input id="nu-rcode" autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="full" onclick="nuRestore()">Restaurer</button></div>';
  return h;
};
var _vMore9=vMore;
vMore=function(){
  var h=_vMore9(),n=S.nuage;
  var c='<div class="card"><div class="t">Sauvegarde dans le nuage <span class="tag">Pro</span></div><p class="m">'+(n&&n.on&&n.ack?(n.last?'Active. Dernière copie : '+esc(new Date(n.last).toLocaleDateString('fr-FR')):'Active.'):'Retrouvez vos données si vous perdez ou changez de téléphone.')+'</p><button class="full" style="margin-top:0" onclick="go(\'nuage\')">Ouvrir</button></div>';
  var re=/<div class="card"><div class="t">Sauvegarde cloud<\/div>[\s\S]*?<\/button><\/div>/;
  return re.test(h)?h.replace(re,c):h+c;
};
var _save9=save;
save=function(){_save9();if(S.nuage&&S.nuage.on&&S.nuage.ack&&!NU.busy){clearTimeout(NU.t);NU.t=setTimeout(function(){nuPush(0)},90000)}};
(function(){
  if(location.hash.indexOf('#cat=')===0)return;
  setTimeout(function(){try{var n=S.nuage;if(n&&n.on&&n.ack&&isPro()&&(n.last||'').slice(0,10)!==today())nuPush(0)}catch(e){}},8000);
})();
[['Sauvegarde dans le nuage','Cloud backup'],['Retrouvez vos ventes, votre stock et vos dettes si vous perdez ou changez de téléphone.','Get back your sales, stock and debts if you lose or change phone.'],['Retrouvez vos données si vous perdez ou changez de téléphone.','Get your data back if you lose or change phone.'],['Votre code de récupération','Your recovery code'],['Notez-le sur papier, avec l’identifiant de votre boutique : ','Write it on paper, with your shop ID: '],['Sans ce code, personne ne peut lire votre sauvegarde, pas même nous.','Without this code, nobody can read your backup, not even us.'],[' Si vous le perdez, la sauvegarde sera inutilisable.',' If you lose it, the backup will be unusable.'],['📋 Copier le code','📋 Copy the code'],['📤 Me l’envoyer sur WhatsApp','📤 Send it to me on WhatsApp'],['J’ai noté mon code et mon identifiant.','I wrote down my code and my ID.'],['Terminer et sauvegarder','Finish and back up'],['Sauvegarde active','Backup active'],['Dernière sauvegarde : ','Last backup: '],['Pas encore de sauvegarde.','No backup yet.'],['Identifiant de la boutique : ','Shop ID: '],['Les photos de produits ne sont pas sauvegardées (trop volumineuses).','Product photos are not backed up (too large).'],['Une copie est envoyée automatiquement chaque jour, quand vous avez internet.','A copy is sent automatically every day when you have internet.'],['⚠️ Votre Pro est terminé : la sauvegarde automatique est suspendue. Vous pouvez toujours restaurer.','⚠️ Your Pro has ended: automatic backup is paused. You can still restore.'],['Sauvegarder maintenant','Back up now'],['Afficher mon code','Show my code'],['Masquer mon code','Hide my code'],['Arrêter et supprimer la copie','Stop and delete the copy'],['Sauvegarde automatique','Automatic backup'],['Une copie de votre carnet est envoyée chaque jour, quand vous avez internet. Elle est ','A copy of your ledger is sent every day when you have internet. It is '],['chiffrée sur votre téléphone','encrypted on your phone'],[' avec un code que vous seul avez : nous ne pouvons pas la lire. Vous pouvez la supprimer quand vous voulez.',' with a code only you have: we cannot read it. You can delete it any time.'],['J’accepte l’envoi d’une copie chiffrée de mes données.','I agree to send an encrypted copy of my data.'],['Activer la sauvegarde','Turn on backup'],['Restaurer une sauvegarde','Restore a backup'],['Sur un nouveau téléphone, entrez l’identifiant de votre boutique et votre code de 16 caractères.','On a new phone, enter your shop ID and your 16-character code.'],['Code de récupération','Recovery code'],['Restaurer','Restore'],['Active. Dernière copie : ','Active. Last copy: '],['Sauvegarde faite.','Backup done.'],['Code copié.','Code copied.'],['Cochez la case pour confirmer votre accord.','Tick the box to confirm your consent.'],['Notez d’abord votre code, puis cochez la case.','Write down your code first, then tick the box.'],['Entrez l’identifiant de la boutique et le code de 16 caractères.','Enter the shop ID and the 16-character code.'],['Aucune sauvegarde pour cet identifiant.','No backup for this ID.'],['Code incorrect ou sauvegarde illisible.','Wrong code or unreadable backup.'],['Données restaurées.','Data restored.'],['Copie supprimée.','Copy deleted.'],['Suppression impossible. Réessayez avec internet.','Could not delete. Try again with internet.'],['Sauvegarde impossible pour le moment.','Backup not possible right now.'],['La sauvegarde automatique est une fonction Pro.','Automatic backup is a Pro feature.']].forEach(function(p){PH.push(p)});PH.sort(function(a,b){return b[0].length-a[0].length});

XV.tuto=function(){
  return back('home')+'<h1>Comment ça marche</h1><p class="sub">Une visite de 35 secondes.</p><div class="card" style="padding:10px"><video controls playsinline preload="metadata" poster="tuto-poster.jpg" src="tuto.mp4" style="width:100%;border-radius:14px;background:#000;display:block"></video></div><p class="m">Notez vos ventes, suivez vos dettes, relancez vos clients et connaissez votre vrai bénéfice.</p>';
};

/* ---------- vérification quotidienne de l’abonnement ---------- */
try{if(cfg()&&cs().uid&&localStorage.getItem('carnet_subchk')!==today()){localStorage.setItem('carnet_subchk',today());setTimeout(function(){cloudSub(true)},1500)}}catch(e){}
render();
})();
