
(() => {
"use strict";
const $=id=>document.getElementById(id),base=JSON.parse($("gift-content").textContent);
const clone=obj=>JSON.parse(JSON.stringify(obj));
const giftMode=document.documentElement.dataset.gift==="true";
const key="aj-date-deck-v1-"+base.instance;
let deck=clone(base), log={}, filter="all", activeId=null, editing="intro", toastTimer;
function readStore(){try{const v=JSON.parse(localStorage.getItem(key)||"null");if(v&&v.deck&&v.deck.cards.length===base.cards.length){
 // A gift always shows the wording it was built with; only the maker's copy has local edits.
 if(!giftMode)deck=v.deck;log=v.log||{};
 // Older saves used status "done"; enjoyment now lives in uses so picking again keeps it.
 for(const s of Object.values(log))if(s.status==="done"){s.status="ready";s.uses=Math.max(1,s.uses||0)}}}catch{}}
function persist(){try{localStorage.setItem(key,JSON.stringify({deck,log}));return true}catch{return false}}
readStore();
// An open modal covers everything outside it, so the toast has to live inside the modal.
function toast(message){(document.querySelector("dialog[open]")||document.body).append($("toast"));$("toast").textContent=message;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,3000)}
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
function cardStatus(id){return log[id]||(log[id]={status:"ready",favorite:false,day:"",uses:0})}
function isEnjoyed(id){const s=cardStatus(id);return id!=="wild"&&s.status!=="picked"&&s.uses>0}
function shortDay(day){return new Date(day+"T00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})}
function cardBy(id){return deck.cards.find(c=>c.id===id)}
function openDialog(id){const d=$(id);if(!d.open)d.showModal()}
function closeDialog(id){const d=$(id);if(d.open)d.close()}
function setTheme(node,c){node.style.setProperty("--accent",c.color);node.style.setProperty("--tint",c.tint)}
function makeCard(c,isButton=true){
 const state=cardStatus(c.id),card=el(isButton?"button":"div","date-card"+(c.id==="wild"?" wild":"")+(isEnjoyed(c.id)?" done":""));setTheme(card,c);
 if(isButton){card.type="button";card.setAttribute("aria-label","Open "+c.title);card.dataset.id=c.id;card.addEventListener("click",()=>openDate(c.id))}
 const frame=el("div","card-border"),number=el("span","card-number",c.number),core=el("div","card-core"),seal=el("span","seal",c.mark);seal.setAttribute("aria-hidden","true");
 core.append(seal,el("div","card-title"+(c.title.length>28?" long-title":""),c.title),el("div","card-tag"+(c.tag.length>55?" long-tag":""),c.tag));
 const status=isEnjoyed(c.id)?"Enjoyed":state.status==="picked"?"Picked"+(state.day?" · "+shortDay(state.day):""):c.id==="wild"&&state.uses>0?state.uses+" enjoyed":c.kind;
 frame.append(number,core,el("div","card-bottom",status));
 if(state.favorite&&isButton){const icon=el("span","card-state","♥");icon.setAttribute("aria-label","Favorite");card.append(icon)}
 card.append(frame);return card
}
function renderIntro(){
 const i=deck.intro;$("hero-title").replaceChildren();
 // Keep the distinctive italic last word, even when Alex replaces the headline.
 const words=i.heroTitle.trim().split(/\s+/);if(words.length>1){const last=words.pop();$("hero-title").append(document.createTextNode(words.join(" ")+" "),el("em","",last))}else $("hero-title").textContent=i.heroTitle;
 $("hero-intro").textContent=i.heroIntro;$("hero-caption").textContent=i.heroCaption;$("letter-title").textContent=i.letterTitle;$("letter-body").textContent=i.letterBody;$("letter-sign").textContent=i.letterSign;$("footer-love").textContent=i.footer
}
function applyFilter(){const cards=deck.cards.filter(c=>{const s=cardStatus(c.id);return filter==="all"||(filter==="picked"&&s.status==="picked")||(filter==="favorite"&&s.favorite)||(filter==="done"&&s.uses>0)});$("cards").replaceChildren(...cards.map(c=>makeCard(c)));if(!cards.length)$("cards").append(el("div","empty",filter==="favorite"?"Nothing favorited yet. Open a card and tap the heart.":filter==="picked"?"No dates picked yet. Open a card to choose one.":"The best memories are still ahead of us."));$("result-count").textContent=cards.length+" "+(cards.length===1?"card":"cards");
 document.querySelectorAll(".filter").forEach(b=>{const a=b.dataset.filter===filter;b.classList.toggle("active",a);b.setAttribute("aria-pressed",a)});
 const total=deck.cards.filter(c=>c.id!=="wild").length,done=deck.cards.filter(c=>c.id!=="wild"&&cardStatus(c.id).uses>0).length;$("progress-text").textContent=done+" / "+total;$("progress-fill").style.width=done/total*100+"%";$("progress-track").setAttribute("aria-valuemax",total);$("progress-track").setAttribute("aria-valuenow",done);
}
function render(){renderIntro();applyFilter()}
function makePart(label,copy){let x=el("div","part"),l=el("label","",label);x.append(l,el("p","",copy));return x}
function saveLog(message){persist();applyFilter();if(message)toast(message)}
function renderDetail(){
 const c=cardBy(activeId);if(!c)return;const state=cardStatus(c.id);
 const body=$("detail-body"),wrap=el("div","detail-layout");setTheme(wrap,c);
 const art=el("div","detail-art");art.append(makeCard(c,false));const copy=el("div","detail-content");copy.append(el("div","detail-kicker",c.number+" · "+c.kind));const title=el("h2","",c.title);title.id="detail-title";copy.append(title,el("p","detail-plan",c.plan));const parts=el("div","parts");parts.append(makePart("YOUR PART",c.your),makePart("MY PART",c.mine));copy.append(parts,el("p","detail-foot",c.closer));
 const actions=el("div","detail-actions"),pick=el("button","button primary",state.status==="picked"?"Unpick date":isEnjoyed(c.id)?"Pick again":"Pick this date");pick.type="button";pick.onclick=()=>{state.status=state.status==="picked"?"ready":"picked";state.day="";saveLog(state.status==="picked"?"Date picked!":"Date moved back to the deck.");renderDetail()};
 const mark=el("button","button subtle",c.id==="wild"?"Log an adventure":isEnjoyed(c.id)?"Undo enjoyed":"Mark as enjoyed");mark.type="button";mark.onclick=()=>{if(c.id==="wild"){state.uses=(state.uses||0)+1;state.status="ready";state.day="";saveLog("Another little adventure!");}else if(isEnjoyed(c.id)){state.uses--;state.status=state.day?"picked":"ready";saveLog("Enjoyed undone.")}else{state.uses=(state.uses||0)+1;state.status="ready";saveLog("A memory made!")}renderDetail()};actions.append(pick,mark);copy.append(actions);
 const meta=el("div","detail-meta"),dateLabel=el("label","date-field","Plan a day (optional)"),dateInput=el("input");dateInput.type="date";dateInput.value=state.day||"";dateInput.setAttribute("aria-label","Plan a day");dateInput.onchange=()=>{state.day=dateInput.value;if(state.day&&!isEnjoyed(c.id))state.status="picked";saveLog(state.day?"Day saved.":"Day cleared.");
  // Update in place: a full re-render replaces the input while the year is still being typed.
  if(state.status==="picked")pick.textContent="Unpick date";art.replaceChildren(makeCard(c,false))};dateLabel.append(dateInput);
 const heart=el("button","heart-button"+(state.favorite?" active":""),state.favorite?"♥":"♡");heart.type="button";heart.title=state.favorite?"Remove favorite":"Add to favorites";heart.setAttribute("aria-label",heart.title);heart.setAttribute("aria-pressed",state.favorite);heart.onclick=()=>{state.favorite=!state.favorite;saveLog(state.favorite?"Added to favorites.":"Removed from favorites.");renderDetail()};meta.append(dateLabel,heart);copy.append(meta);wrap.append(art,copy);body.replaceChildren(wrap)
}
function openDate(id){activeId=id;renderDetail();openDialog("detail")}
function draw(){const available=deck.cards.filter(c=>!isEnjoyed(c.id));const pool=available.length?available:deck.cards;openDate(pool[Math.floor(Math.random()*pool.length)].id)}
const introFields=[["heroTitle","Gift headline",false,65],["heroIntro","Welcome message",true,320],["heroCaption","Little closing line",false,100],["letterTitle","Letter greeting",false,70],["letterBody","Your letter to Julia",true,2200],["letterSign","Letter sign-off",false,120],["footer","Footer message",false,100]];
const dateFields=[["title","Card title",false,55],["tag","Front tagline",false,105],["kind","Type of date",false,40],["plan","The plan",true,700],["your","Her part",true,250],["mine","Your part",true,250],["closer","Closing line",false,150]];
function renderEditor(){
 $("edit-select").replaceChildren(new Option("The cover & letter","intro"),...deck.cards.map(c=>new Option(c.number+" · "+c.title,c.id)));$("edit-select").value=editing;
 const current=editing==="intro"?deck.intro:cardBy(editing),fields=editing==="intro"?introFields:dateFields;
 $("editor-fields").replaceChildren(...fields.map(([name,label,long,max])=>{const wrap=el("div","field"),l=el("label","",label);l.htmlFor="field-"+name;const field=el(long?"textarea":"input");field.id="field-"+name;field.name=name;field.value=current[name];field.maxLength=max;field.required=true;if(long)field.rows=name==="letterBody"?7:3;wrap.append(l,field);return wrap}))
}
function editSave(silent=false){const form=$("edit-form");if(!form.checkValidity()){form.reportValidity();return false}const target=editing==="intro"?deck.intro:cardBy(editing),fields=editing==="intro"?introFields:dateFields;for(const [name] of fields)target[name]=$("field-"+name).value.trim();const saved=persist();render();if(!silent)toast(saved?"Your changes are saved.":"Changes applied; download to preserve them.");return true}
// Blank fields are skipped, so a half-finished rewrite keeps the last real wording.
function autosave(){const target=editing==="intro"?deck.intro:cardBy(editing);for(const [name] of editing==="intro"?introFields:dateFields){const value=$("field-"+name).value.trim();if(value)target[name]=value}const saved=persist();render();if(!saved)toast("Changes applied; download to preserve them.")}
function downloadGift(){
 if(!editSave(true))return;
 const content=clone(deck);content.instance="gift-"+Date.now().toString(36);
 const html=document.documentElement.cloneNode(true);html.dataset.gift="true";html.querySelector("#gift-content").textContent=JSON.stringify(content).replace(/</g,"\\u003c");html.querySelectorAll("dialog").forEach(d=>d.removeAttribute("open"));html.querySelector("#toast").setAttribute("hidden","");html.querySelector("#detail-body").replaceChildren();html.querySelector("#editor-fields").replaceChildren();const blob=new Blob(["<!doctype html>\n"+html.outerHTML],{type:"text/html"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="Julia-Date-Deck-2027.html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast("Your personalized gift is ready.")
}
$("draw").onclick=draw;$("browse").onclick=()=>$("deck").scrollIntoView({behavior:"smooth",block:"start"});$("nav-note").onclick=$("hero-note").onclick=()=>openDialog("letter");
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;applyFilter()}));
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeDialog(b.dataset.close));
document.querySelectorAll("dialog").forEach(d=>{
 const onBackdrop=e=>{const r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
 // Only close when the press also began on the backdrop, not when a text selection ends there.
 let pressed=false;d.addEventListener("mousedown",e=>{pressed=onBackdrop(e)});d.addEventListener("click",e=>{if(pressed&&onBackdrop(e))d.close()});
 d.addEventListener("close",()=>{if(d.contains($("toast")))document.body.append($("toast"))});
});
$("edit").onclick=()=>{editing="intro";renderEditor();openDialog("editor-dialog")};$("edit-select").onchange=()=>{const next=$("edit-select").value;if(!editSave(true)){$("edit-select").value=editing;return}editing=next;renderEditor()};$("edit-form").oninput=autosave;$("edit-form").onsubmit=e=>{e.preventDefault();editSave()};$("reset-section").onclick=()=>{if(!confirm("Restore the sample copy for this section?"))return;if(editing==="intro")deck.intro=clone(base.intro);else{const index=deck.cards.findIndex(c=>c.id===editing);deck.cards[index]=clone(base.cards.find(c=>c.id===editing))}persist();render();renderEditor();toast("Sample copy restored.")};$("download-gift").onclick=downloadGift;
render();
})();
  