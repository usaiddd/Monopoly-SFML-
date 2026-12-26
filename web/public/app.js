import {board} from "/board.js";
const app=document.querySelector("#app"),overlay=document.querySelector("#overlay"),toast=document.querySelector("#toast");
const paths={
 hat:'<path d="M5 17h14v3H5zM8 17 7 5h10l-1 12M8 13h8"/>',
 ship:'<path d="M3 16h18l-3 5H7zM12 3v13M10 5 4 14h6zM14 6l6 8h-6z"/>',
 car:'<path d="m4 13 3-6h10l3 6 1 1v5H3v-5zM6 13h12"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/>',
 cat:'<path d="M5 11 4 4l6 4h4l6-4-1 7c4 8-2 11-7 11S1 18 5 11zM8 14h1m6 0h1m-6 4 2 1 2-1"/>',
 rail:'<path d="M6 4h12v12H6zM8 8h8v5H8zM8 16l-3 5m11-5 3 5M8 19h8"/><circle cx="9" cy="15" r="1"/><circle cx="15" cy="15" r="1"/>',
 utility:'<path d="m13 2-8 12h6l-1 8 9-13h-7z"/>',
 chance:'<path d="M7 8c0-6 11-6 11 0 0 4-6 4-6 9"/><circle cx="12" cy="21" r="1"/>',
 chest:'<path d="M3 11h18v10H3zM3 11c0-9 18-9 18 0M3 15h18M10 13h4v5h-4z"/>',
 go:'<path d="M3 8h12V4l7 8-7 8v-4H3z"/>',
 jail:'<path d="M4 4h16v16H4zM8 4v16m4-16v16m4-16v16M4 9h16"/>',
 parking:'<path d="M8 21V3h6c7 0 7 10 0 10H8"/>',
 gotojail:'<path d="M3 8h10V4l8 8-8 8v-4H3z"/>',
 tax:'<path d="M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="16" r="1"/><circle cx="12" cy="12" r="1"/>',
 people:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-3c0-6 14-6 14 0v3M16 4c5 0 5 7 1 7m2 3c3 1 3 4 3 6"/>',
 crown:'<path d="m3 7 5 5 4-8 4 8 5-5-2 12H5zM5 22h14"/>'
};
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[n]||paths.dice)+'</svg>';
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cash=n=>"$"+Number(n).toLocaleString("en-US");
const tokens=["hat","ship","car","cat"],colors=["#d35242","#3978bc","#dfad3c","#46966a"];
let state=null,session=null,screen="home",selected="hat",sound=false,modal=null,polling=false,busy=false,lastCard=0,zoom=false,toastTimer;
try{session=JSON.parse(sessionStorage.getItem("board-session")||"null");sound=localStorage.getItem("board-sound")==="on"}catch{}
function notify(s){toast.textContent=s;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3200)}
function beep(kind="click"){
 if(!sound)return;
 try{const C=window.AudioContext||window.webkitAudioContext,ctx=new C(),o=ctx.createOscillator(),g=ctx.createGain();
 o.type="sine";o.frequency.value=kind==="roll"?340:kind==="money"?620:480;g.gain.setValueAtTime(.045,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.12);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.13);o.onended=()=>ctx.close()}catch{}
}
function point(i){
 if(i===0)return [11,11];if(i<10)return [11-i,11];if(i===10)return [1,11];
 if(i<20)return [1,21-i];if(i===20)return [1,1];if(i<30)return [i-19,1];
 if(i===30)return [11,1];return [11,i-29];
}
function boardHTML(g=null){
 const tiles=board.map(t=>{
  const [x,y]=point(t.id),side=y===11?"bottom":y===1?"top":x===1?"left":"right";
  const corner=t.id%10===0,a=g?.assets?.[t.id],owner=g?.players.find(p=>p.id===a?.owner);
  const here=g?.players.filter(p=>!p.bankrupt&&p.pos===t.id)||[];
  const available=g?.phase==="purchase"&&g.pending?.tile===t.id;
  const tag=g?"button":"div",symbol=t.type==="street"?"":t.type;
  const name=t.type==="jail"?"Jail / Just Visiting":t.name;
  return '<'+tag+' '+(g?'type="button" data-tile="'+t.id+'" aria-label="'+esc(name)+'"':'')+
   ' class="tile '+side+' '+t.type+(corner?' corner':'')+(available?' available':'')+(here.length?' current':'')+
   '" style="grid-column:'+x+';grid-row:'+y+';--band:'+(t.color||"transparent")+'">'+
   '<span class="face">'+(t.color?'<span class="band"></span>':'')+
   (symbol?'<span class="tile-icon">'+icon(symbol)+'</span>':'')+
   '<span class="tile-name">'+esc(name)+'</span>'+
   (t.price?'<span class="tile-price">'+cash(t.price)+'</span>':'')+'</span>'+
   (owner?'<span class="owner-line" style="--owner:'+owner.color+'"></span>':'')+
   (here.length?'<span class="tokens">'+here.map(p=>'<span data-piece="'+p.id+'" class="token-piece '+(p.id===g.players[g.turn].id?'active':'')+'" style="--token:'+p.color+'">'+icon(p.token)+'</span>').join("")+'</span>':'')+
   '</'+tag+'>';
 }).join("");
 return '<div class="board">'+tiles+
 '<div class="board-center"><div class="deck chance-deck"><strong>?</strong>CHANCE</div><div class="deck chest-deck"><strong>✦</strong>COMMUNITY</div><div class="board-logo">MONOPOLY</div><div class="center-caption">The property trading game</div></div></div>';
}
function avatar(p){return '<span class="avatar" style="--token:'+p.color+'">'+icon(p.token)+'</span>'}
function home(){
 return '<section class="landing"><div class="hero"><div><div class="eyebrow">Board Club · Game room</div>'+
 '<h1>Monopoly<span>Property trading game</span></h1>'+
 '<p class="hero-copy">Gather your friends around the board. Buy streets, build your empire, and make every roll count.</p>'+
 '<div class="hero-actions"><button class="btn primary" data-action="play">Play game <span>→</span></button><button class="btn secondary" data-action="create">Create game</button><button class="btn secondary" data-action="join">Join game</button>'+
 (session?'<button class="btn secondary" data-action="resume">Resume game</button>':'')+'</div>'+
 '<div class="hero-note"><i></i> Multiplayer · 2–4 players</div></div>'+
 '<div class="preview-wrap" aria-label="Traditional Monopoly board preview">'+boardHTML()+'</div></div>'+
 '<div class="feature-strip">'+
 [['dice','Roll & move','Take your chances on every turn.'],['crown','Build an empire','Collect streets and develop them.'],['people','Play together','Invite friends with a room code.']].map(([i,t,d])=>'<div class="feature"><span class="feature-icon">'+icon(i)+'</span><div><b>'+t+'</b><small>'+d+'</small></div></div>').join("")+
 '</div><button class="linkbtn" data-action="rules" style="align-self:center;margin-top:12px">How to play</button></section>';
}
function setup(mode){
 selected="hat";
 app.innerHTML='<section class="screen"><div class="screen-card"><div class="kicker">Game room</div><h1>'+(mode==="create"?"Create a game":"Join a game")+'</h1>'+
 '<p class="muted">'+(mode==="create"?"Set up your seat and invite friends to the table.":"Enter the room code shared by your host.")+'</p>'+
 '<form class="form" id="setup" data-mode="'+mode+'"><label>Your name<input name="name" maxlength="24" required placeholder="Enter your name" autocomplete="nickname"></label>'+
 (mode==="join"?'<label>Room code<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="6-digit code"></label>':'')+
 '<div><div class="field-label" style="margin-bottom:8px">Choose your token</div><div class="token-picker">'+tokens.map((t,i)=>'<button type="button" class="token-choice '+(i===0?'selected':'')+'" data-token="'+t+'"><span class="avatar" style="--token:'+colors[i]+'">'+icon(t)+'</span>'+t+'</button>').join("")+'</div></div>'+
 (mode==="create"?'<p class="muted">Table size: 2–4 players. Starting balance: $1,500.</p>':'')+
 '<div class="form-actions"><button class="btn primary" type="submit">'+(mode==="create"?"Create room":"Join room")+'</button><button type="button" class="btn quiet" data-action="home">Back</button></div></form></div></section>';
}
function playerCard(p,active=false,host=false){
 const count=state?Object.values(state.assets).filter(a=>a.owner===p.id):[];
 const houses=count.filter(a=>a.level>0&&a.level<5).reduce((s,a)=>s+a.level,0),hotels=count.filter(a=>a.level===5).length;
 return '<div class="player-card '+(active?'active':'')+'">'+avatar(p)+'<div class="player-info"><b>'+esc(p.name)+(p.id===state?.viewer?' · You':'')+'</b>'+
 (state?.status==="lobby"?'<small>'+(host?'Host':'Ready')+'</small>':'<small>'+(p.bankrupt?'Bankrupt':count.length+' properties · '+houses+' houses · '+hotels+' hotels')+'</small><small>'+esc(board[p.pos].name)+'</small>')+
 '</div>'+(state?.status==="lobby"?'': '<span class="cash">'+cash(p.cash)+'</span>')+'</div>';
}
function lobby(){
 const host=state.players[0].id===state.viewer;
 return '<section class="screen"><div class="screen-card"><div class="kicker">Waiting lobby</div><h1>Gather the players</h1><p class="muted">Share the room code with your friends.</p>'+
 '<div class="code-box"><span class="lobby-code">'+state.code+'</span><button class="btn secondary" data-action="copy">Copy code</button></div>'+
 '<div class="panel-title"><h2 class="serif">At the table</h2><span class="pill">'+state.players.length+' / 4</span></div>'+
 '<div class="lobby-list">'+state.players.map((p,i)=>playerCard(p,false,i===0)).join("")+
 Array.from({length:4-state.players.length},()=>'<div class="slot">＋ Open seat</div>').join("")+'</div>'+
 (host?'<button class="btn primary" data-action="start" '+(state.players.length<2?'disabled':'')+'>Start game</button>':'<p class="muted">Waiting for the host to start.</p>')+
 '</div></section>';
}
const pipMap={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
function die(n){return '<span class="die" aria-label="Die '+n+'">'+Array.from({length:9},(_,i)=>pipMap[n].includes(i+1)?'<i class="pip"></i>':'<i></i>').join("")+'</span>'}
function actionButton(type,label,enabled,style="secondary"){return '<button class="btn '+style+'" data-game="'+type+'" '+(enabled?'':'disabled')+'>'+label+'</button>'}
function game(){
 const p=state.players[state.turn],mine=p.id===state.viewer,phase=state.phase,free=mine&&!state.trade,manage=free&&["roll","end"].includes(phase);
 const hints={roll:"Roll the dice to move.",purchase:"Decide whether to buy this property.",rent:"Rent is due to the owner.",card:"A card has been drawn.",end:"Finish your turn when ready."};
 const pending=state.pending,t=pending?board[pending.tile]:null;
 let actions=actionButton("roll","Roll dice",free&&phase==="roll","primary");
 if(phase==="purchase")actions+=actionButton("buy","Buy "+(t?cash(t.price):"property"),free&&p.cash>=t.price,"primary")+actionButton("pass","Pass on property",free);
 if(phase==="rent")actions+=actionButton("pay","Pay rent · "+cash(pending.amount),free,"primary");
 if(phase==="card")actions+=actionButton("ack","Continue",free,"primary");
 actions+=actionButton("end","End turn",free&&phase==="end");
 actions+='<div class="action-grid">'+
 '<button class="btn secondary" data-action="properties">Properties</button><button class="btn secondary" data-action="rules">Game rules</button>'+
 '<button class="btn secondary" data-action="trade" '+(manage?'':'disabled')+'>Trade</button><button class="btn secondary" data-action="manage" '+(manage?'':'disabled')+'>Manage</button></div>';
 if(state.trade)actions+='<button class="btn primary" data-action="review">Review trade</button>';
 if(manage)actions+='<button class="linkbtn" data-action="bankrupt">Declare bankruptcy</button>';
 return '<section class="game-shell"><div class="game-head"><div><div class="kicker">Board Club / Room '+state.code+'</div><h1>Monopoly table</h1></div><span class="pill">Round '+state.round+' · '+state.players.filter(x=>!x.bankrupt).length+' players</span></div>'+
 '<div class="game-layout"><div class="board-stage '+(zoom?'zoom-mode':'')+'">'+boardHTML(state).replace('class="board"','class="board '+(zoom?'zoomed':'')+'"')+
 '<div class="board-tools"><span>Select a space to inspect it</span><button data-action="zoom">'+(zoom?"Fit board":"Enlarge board")+'</button></div></div>'+
 '<aside class="sidebar"><section class="panel turn-panel"><div class="kicker">Current turn</div><div class="turn-name">'+esc(p.name)+'</div>'+
 '<div class="turn-meta"><span class="cash">'+cash(p.cash)+'</span><div class="dice-pair">'+(state.dice||[1,1]).map(die).join("")+'</div></div>'+
 '<p class="action-hint">'+(mine?hints[phase]:"Waiting for "+esc(p.name)+".")+'</p><div class="actions">'+actions+'</div></section>'+
 '<section class="panel"><h2>Players</h2><div class="player-list">'+state.players.map(x=>playerCard(x,x.id===p.id)).join("")+'</div></section>'+
 '<section class="panel activity"><h2>Table activity</h2><div class="feed">'+state.events.slice(0,12).map(e=>'<p>'+esc(e.text)+'</p>').join("")+'</div></section></aside></div></section>';
}
function results(){
 const winner=state.players.find(p=>p.id===state.winner);
 return '<section class="screen"><div class="screen-card"><div class="kicker">Game complete</div><h1>🏆 '+esc(winner?.name)+' wins</h1>'+
 '<p class="muted">Final standings at the table.</p><div class="lobby-list">'+state.players.map(p=>playerCard(p,p.id===state.winner)).join("")+'</div>'+
 '<div class="form-actions"><button class="btn primary" data-action="again">Play again</button><button class="btn secondary" data-action="home">Home</button></div></div></section>';
}

function renderMotion(old){
 const before=new Map();
 document.querySelectorAll("[data-piece]").forEach(el=>before.set(el.dataset.piece,el.getBoundingClientRect()));
 render();
 if(!old||!state||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 for(const p of state.players){
  const prior=old.players.find(x=>x.id===p.id),el=document.querySelector('[data-piece="'+p.id+'"]'),start=before.get(p.id);
  if(!prior||!el||!start||prior.pos===p.pos)continue;
  const end=el.getBoundingClientRect();
  const frames=[{transform:"translate("+(start.x-end.x)+"px,"+(start.y-end.y)+"px) scale(1.15)"}];
  const steps=(p.pos-prior.pos+40)%40;
  if(steps>1&&steps<=12)for(let n=1;n<steps;n++){
   const tile=document.querySelector('[data-tile="'+((prior.pos+n)%40)+'"]');if(!tile)continue;
   const r=tile.getBoundingClientRect();
   frames.push({transform:"translate("+(r.x+r.width/2-end.x-end.width/2)+"px,"+(r.y+r.height/2-end.y-end.height/2)+"px)"});
  }
  frames.push({transform:"translate(0,0)"});
  el.animate(frames,{duration:Math.min(1300,Math.max(350,steps<=12?steps*110:400)),easing:"ease-in-out"});
 }
}

function render(){
 if(screen==="home")app.innerHTML=home();
 else if(screen==="create"||screen==="join")setup(screen);
 else if(state)app.innerHTML=state.status==="lobby"?lobby():state.status==="finished"?results():game();
 document.querySelector(".sound span").textContent=sound?"Sound on":"Sound off";
}
function openModal(title,body,kind="normal"){
 modal=kind;overlay.hidden=false;overlay.innerHTML='<section class="modal" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><button class="close" data-action="close" aria-label="Close">×</button><h2>'+esc(title)+'</h2>'+body+'</section>';
 overlay.querySelector(".close").focus();
}
function closeModal(){modal=null;overlay.hidden=true;overlay.innerHTML=""}
function rules(){
 openModal("How to play",'<ol><li>Invite 2–4 players using a room code. The host starts the game.</li><li>Roll the dice to move. Collect $200 when passing GO. Doubles grant another roll, but three doubles send you to jail.</li><li>Buy unowned properties or pass. Pay rent when you land on another player’s property.</li><li>Collect complete color groups to build evenly. Five development levels represent four houses and a hotel.</li><li>Mortgage properties for cash, or trade cash and undeveloped properties with another player.</li><li>Chance and Community Chest cards take effect when drawn. In jail, roll doubles to leave or pay $50 after three unsuccessful rolls.</li><li>When a player cannot pay, they go bankrupt. The last remaining player wins.</li></ol><p class="muted">This table uses the desktop project’s five-card decks. Auctions are not used.</p><button class="btn primary" data-action="close">Got it</button>');
}
function deed(id){
 const t=board[id];if(!t)return;
 const a=state?.assets[id],owner=state?.players.find(p=>p.id===a?.owner);
 if(!a){openModal(t.name,'<p>'+esc(({go:"Collect $200 when you pass GO.",jail:"Just visiting unless you were sent to jail.",parking:"A free resting space.",gotojail:"Go directly to jail.",chance:"Draw a Chance card.",chest:"Draw a Community Chest card.",tax:"Pay "+cash(id===4?200:100)+" to the bank."})[t.type]||"")+'</p>');return}
 const mine=a.owner===state.viewer,turn=state.players[state.turn].id===state.viewer,can=mine&&turn&&["roll","end"].includes(state.phase)&&!state.trade;
 const full=t.group&&board.filter(x=>x.group===t.group).every(x=>state.assets[x.id].owner===state.viewer&&!state.assets[x.id].mortgaged);
 const row=(l,v)=>'<div class="deed-row"><span>'+l+'</span><b>'+v+'</b></div>';
 let details=row("Purchase price",cash(t.price))+row("Mortgage value",cash(t.mortgage))+row("Owner",esc(owner?.name||"Bank"))+
 row("Status",a.mortgaged?"Mortgaged":a.level===5?"Hotel":a.level+" houses");
 if(t.rents)details+=t.rents.map((r,i)=>row(["Base rent","1 house","2 houses","3 houses","4 houses","Hotel"][i],cash(r))).join("")+row("House / hotel cost",cash(t.build)+" each");
 else if(t.type==="rail")details+=row("Rent by railroads","$25 / $50 / $100 / $200");
 else details+=row("Utility rent","4× / 10× dice total");
 const actions=can?'<div class="deed-actions">'+
 (t.type==="street"&&full&&a.level<5?'<button class="btn primary" data-manage="build" data-id="'+id+'">'+(a.level===4?"Build hotel":"Build house")+'</button>':'')+
 (a.level>0?'<button class="btn secondary" data-manage="sell" data-id="'+id+'">Sell building</button>':'')+
 '<button class="btn secondary" data-manage="'+(a.mortgaged?"unmortgage":"mortgage")+'" data-id="'+id+'">'+(a.mortgaged?"Unmortgage":"Mortgage")+'</button></div>':'';
 openModal("Property deed",'<div class="deed" style="--band:'+(t.color||"#d0b775")+'"><div class="deed-band">TITLE DEED</div><h3>'+esc(t.name)+'</h3>'+details+'</div>'+actions,"deed");
}
function properties(manage=false){
 const list=board.filter(t=>state?.assets[t.id]&&(!manage||state.assets[t.id].owner===state.viewer));
 openModal(manage?"Manage properties":"Property register",'<div class="property-list">'+
 (list.length?list.map(t=>{const a=state.assets[t.id],p=state.players.find(x=>x.id===a.owner);return '<button data-tile="'+t.id+'"><span><i class="swatch" style="--band:'+(t.color||"#b39a5c")+'"></i>'+esc(t.name)+'</span><small>'+esc(p?.name||"Bank")+'</small></button>'}).join(""):'<p>You do not own any properties yet.</p>')+'</div>');
}
function tradeForm(){
 const me=state.players.find(p=>p.id===state.viewer),others=state.players.filter(p=>p.id!==me.id&&!p.bankrupt);
 if(!others.length){notify("No other players available.");return}
 const checks=id=>board.filter(t=>state.assets[t.id]?.owner===id&&!state.assets[t.id].level).map(t=>'<label><input type="checkbox" name="asset" value="'+t.id+'"> '+esc(t.name)+'</label>').join("")||'<small class="muted">No eligible properties</small>';
 openModal("Propose a trade",'<form class="form" id="trade-form"><label>Trade with<select name="to">'+others.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join("")+'</select></label>'+
 '<div class="trade-columns"><div><b>You offer</b><label>Cash<input name="offerCash" type="number" min="0" max="'+me.cash+'" value="0"></label><div class="checks" id="offer-checks">'+checks(me.id)+'</div></div>'+
 '<div><b>You request</b><label>Cash<input name="requestCash" type="number" min="0" max="1000000" value="0"></label><div class="checks" id="request-checks">'+checks(others[0].id)+'</div></div></div>'+
 '<button class="btn primary">Send offer</button></form>',"tradeForm");
 overlay.querySelector("select").addEventListener("change",e=>{overlay.querySelector("#request-checks").innerHTML=checks(e.target.value)});
}
function reviewTrade(){
 const tr=state.trade;if(!tr)return;
 const from=state.players.find(p=>p.id===tr.from),to=state.players.find(p=>p.id===tr.to);
 const desc=(c,ids)=>cash(c)+(ids.length?" · "+ids.map(id=>esc(board[id].name)).join(", "):"");
 openModal("Trade offer",'<p>'+esc(from.name)+' offers '+esc(to.name)+' the following.</p><div class="deed-row"><b>Offer</b><span>'+desc(tr.offerCash,tr.offer)+'</span></div><div class="deed-row"><b>Request</b><span>'+desc(tr.requestCash,tr.request)+'</span></div><div class="deed-actions">'+
 (tr.to===state.viewer?'<button class="btn primary" data-response="yes">Accept</button><button class="btn secondary" data-response="no">Reject</button>':tr.from===state.viewer?'<button class="btn secondary" data-game="cancelTrade">Cancel offer</button>':'<p class="muted">Waiting for a response.</p>')+'</div>',"trade");
}
function syncModal(){
 if(!state||screen!=="table")return;
 if(state.phase==="card"&&state.status==="playing"&&state.pending?.type==="card"){
  const id=state.events.find(e=>e.type==="card")?.id||0;
  if(id!==lastCard){lastCard=id;const c=state.pending;
   openModal(c.deck==="chance"?"Chance":"Community Chest",'<div class="draw-card '+(c.deck==="chest"?"chest-card":"")+'"><div class="card-symbol">'+(c.deck==="chance"?"?":"✦")+'</div><h3>'+ (c.deck==="chance"?"Chance":"Community Chest")+'</h3><p>'+esc(c.text)+'</p></div>'+
   (state.players[state.turn].id===state.viewer?'<button class="btn primary" data-game="ack">Continue</button>':'<p class="muted">Waiting for the active player.</p>'),"card");
  }
 }
 if(state.trade?.to===state.viewer&&modal!=="trade"){reviewTrade()}
}
async function api(path,body){
 const res=await fetch("/api/"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
 const data=await res.json();if(!res.ok)throw new Error(data.error||"Request failed.");return data;
}
function saveSession(code,key){
 session={code,key};try{sessionStorage.setItem("board-session",JSON.stringify(session))}catch{}
}
async function enter(mode,form){
 const f=new FormData(form);
 const data=await api(mode,{name:f.get("name"),code:f.get("code"),token:selected});
 state=data.state;saveSession(state.code,data.key);screen="table";closeModal();render();beep();syncModal();
}
async function act(action){
 if(busy||!session)return;busy=true;
 const dice=action.type==="roll"?document.querySelector(".dice-pair"):null;
 if(dice)dice.classList.add("rolling");
 try{
  const result=await api("action",{...session,action});
  if(dice)await new Promise(r=>setTimeout(r,480));
  const old=state;state=result.state;closeModal();beep(action.type==="roll"?"roll":"money");renderMotion(old);syncModal();
 }catch(e){notify(e.message);if(dice)dice.classList.remove("rolling")}
 finally{busy=false}
}
async function refresh(){
 if(polling||busy||!session||screen!=="table")return;polling=true;
 try{
  const data=await api("state",session);
  if(JSON.stringify(data.state)!==JSON.stringify(state)){
   const old=state,oldPhase=state?.phase;state=data.state;
   if((modal==="card"&&oldPhase==="card"&&state.phase!=="card")||(modal==="trade"&&!state.trade))closeModal();
   renderMotion(old);syncModal();
  }
 }catch(e){notify(e.message)}finally{polling=false}
}
document.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b||b.disabled)return;
 if(b.dataset.token){selected=b.dataset.token;document.querySelectorAll(".token-choice").forEach(x=>x.classList.toggle("selected",x===b));beep();return}
 if(b.dataset.tile!==undefined){deed(Number(b.dataset.tile));return}
 if(b.dataset.manage){await act({type:b.dataset.manage,tile:Number(b.dataset.id)});return}
 if(b.dataset.response){await act({type:"respondTrade",accept:b.dataset.response==="yes"});return}
 if(b.dataset.game){await act({type:b.dataset.game});return}
 const a=b.dataset.action;if(!a)return;beep();
 if(a==="home"){screen="home";closeModal();render()}
 else if(a==="create"||a==="join"){screen=a;closeModal();render()}
 else if(a==="play"){openModal("Play Monopoly",'<p>Choose how to join the table.</p><div class="deed-actions"><button class="btn primary" data-action="create">Create game</button><button class="btn secondary" data-action="join">Join game</button></div>')}
 else if(a==="resume"){screen="table";await refresh();render();syncModal()}
 else if(a==="rules")rules();
 else if(a==="close")closeModal();
 else if(a==="start")await act({type:"start"});
 else if(a==="copy"){try{await navigator.clipboard.writeText(state.code);notify("Room code copied.")}catch{notify("Room code: "+state.code)}}
 else if(a==="zoom"){zoom=!zoom;render()}
 else if(a==="properties")properties();
 else if(a==="manage")properties(true);
 else if(a==="trade")tradeForm();
 else if(a==="review")reviewTrade();
 else if(a==="bankrupt")openModal("Declare bankruptcy?",'<p>You will leave the game and transfer your properties to the bank. This cannot be undone.</p><div class="deed-actions"><button class="btn danger" data-game="bankrupt">Confirm bankruptcy</button><button class="btn secondary" data-action="close">Cancel</button></div>');
 else if(a==="again"){session=null;state=null;try{sessionStorage.removeItem("board-session")}catch{}screen="create";render()}
});
document.addEventListener("submit",async e=>{
 if(e.target.id==="setup"){e.preventDefault();if(busy)return;busy=true;try{await enter(e.target.dataset.mode,e.target)}catch(err){notify(err.message)}finally{busy=false}}
 if(e.target.id==="trade-form"){e.preventDefault();const f=new FormData(e.target);
 await act({type:"trade",to:f.get("to"),offerCash:Number(f.get("offerCash")),requestCash:Number(f.get("requestCash")),
 offer:[...overlay.querySelectorAll("#offer-checks input:checked")].map(x=>Number(x.value)),
 request:[...overlay.querySelectorAll("#request-checks input:checked")].map(x=>Number(x.value))})}
});
overlay.addEventListener("click",e=>{if(e.target===overlay)closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal)closeModal()});
if(session){screen="table";try{const data=await api("state",session);state=data.state;render();syncModal()}catch{session=null;screen="home";try{sessionStorage.removeItem("board-session")}catch{}render()}}
else render();
setInterval(refresh,1500);

