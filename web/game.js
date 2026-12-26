import {randomInt,randomUUID} from "node:crypto";
import {board,cards} from "./board.js";
const fail=m=>{throw new Error(m)};
const money=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000;
const colors=["#d35242","#3978bc","#dfad3c","#46966a"];
const tokens=["hat","ship","car","cat"];
const log=(g,text,type="info")=>{g.events.unshift({id:++g.seq,text,type});g.events=g.events.slice(0,60)};
export function createRoom(name,token){
 const g={code:randomInt(100000,1000000).toString(),status:"lobby",players:[],assets:{},events:[],seq:0,turn:0,round:1,phase:"roll",dice:null,pending:null,trade:null,winner:null,doubles:0};
 for(const t of board) if(t.price) g.assets[t.id]={owner:null,level:0,mortgaged:false};
 const session=joinRoom(g,name,token);return {g,...session};
}
export function joinRoom(g,name,token){
 if(g.status!=="lobby") fail("This game has already started.");
 name=String(name||"").trim();
 if(!name||name.length>24) fail("Enter a name of 1–24 characters.");
 if(g.players.length>=4) fail("The room is full.");
 if(!tokens.includes(token)) fail("Choose a token.");
 if(g.players.some(p=>p.token===token)) fail("That token is already taken.");
 const p={id:randomUUID(),name,token,color:colors[tokens.indexOf(token)],cash:1500,pos:0,jail:0,bankrupt:false};
 const key=randomUUID();p.key=key;g.players.push(p);log(g,name+" joined the table.");
 return {key,playerId:p.id};
}
export function view(g,key){
 const p=g.players.find(x=>x.key===key);if(!p) fail("This session is not in the room.");
 return {...g,players:g.players.map(({key,...rest})=>rest),viewer:p.id,board};
}
function owned(g,id){return board.filter(t=>g.assets[t.id]?.owner===id)}
function group(g,t){return board.filter(x=>x.group===t.group)}
function rent(g,t,dice){
 const a=g.assets[t.id];if(!a||a.mortgaged||!a.owner)return 0;
 const count=owned(g,a.owner).filter(x=>x.type===t.type).length;
 if(t.type==="rail")return 25*2**(count-1);
 if(t.type==="utility")return (count===2?10:4)*(dice[0]+dice[1]);
 if(t.type==="street"){
  const full=group(g,t).every(x=>g.assets[x.id].owner===a.owner&&!g.assets[x.id].mortgaged);
  return t.rents[a.level]*(a.level===0&&full?2:1);
 }
 return 0;
}
function bankrupt(g,p,creditor=null){
 p.bankrupt=true;p.cash=0;p.jail=0;
 for(const t of owned(g,p.id)){const a=g.assets[t.id];a.owner=creditor;a.level=0;if(!creditor)a.mortgaged=false}
 log(g,p.name+" is bankrupt.","bankrupt");
 const alive=g.players.filter(x=>!x.bankrupt);
 if(alive.length===1){g.status="finished";g.winner=alive[0].id;g.trade=null;log(g,alive[0].name+" wins the game!","win")}
}
function charge(g,p,amount,creditor=null){
 if(p.cash<amount){if(creditor){const c=g.players.find(x=>x.id===creditor);if(c)c.cash+=p.cash}bankrupt(g,p,creditor);return}
 p.cash-=amount;if(creditor){const c=g.players.find(x=>x.id===creditor);if(c)c.cash+=amount}
}
function jail(g,p){p.pos=10;p.jail=1;g.doubles=0;log(g,p.name+" went to jail.","jail")}
function land(g,p,rand){
 const t=board[p.pos],a=g.assets[t.id];g.pending=null;g.phase="end";
 if(a){
  if(!a.owner){g.phase="purchase";g.pending={type:"purchase",tile:t.id};return}
  if(a.owner!==p.id&&!a.mortgaged){const amount=rent(g,t,g.dice);g.phase="rent";g.pending={type:"rent",tile:t.id,amount,owner:a.owner};return}
 }else if(t.type==="tax"){charge(g,p,t.price|| (t.id===4?200:100));log(g,p.name+" paid "+(t.id===4?"income":"luxury")+" tax.","money")}
 else if(t.type==="gotojail")jail(g,p);
 else if(t.type==="chance"||t.type==="chest"){
  const deck=cards[t.type],c=deck[rand(0,deck.length)];g.pending={type:"card",deck:t.type,text:c.text};
  if(c.jail)jail(g,p);
  if(c.go){p.pos=0;p.cash+=200}
  if(c.cash>0)p.cash+=c.cash;
  if(c.cash<0)charge(g,p,-c.cash);
  log(g,p.name+": "+c.text,"card");
  if(g.status==="playing")g.phase="card";
 }
}
function advance(g,p){
 g.pending=null;
 if(g.status!=="playing")return;
 if(g.doubles>0&&!p.bankrupt&&!p.jail&&g.dice?.[0]===g.dice?.[1]&&g.doubles<3){g.phase="roll";log(g,p.name+" rolls again.");return}
 g.doubles=0;
 do{g.turn=(g.turn+1)%g.players.length;if(g.turn===0)g.round++}while(g.players[g.turn].bankrupt);
 g.phase="roll";log(g,g.players[g.turn].name+"'s turn.");
}
function canBuild(g,p,t){
 if(t?.type!=="street")return false;
 const a=g.assets[t.id],set=group(g,t);
 return a.owner===p.id&&!a.mortgaged&&a.level<5&&set.every(x=>g.assets[x.id].owner===p.id&&!g.assets[x.id].mortgaged)&&set.every(x=>g.assets[x.id].level>=a.level);
}
export function applyAction(g,key,action,rand=randomInt){
 const p=g.players.find(x=>x.key===key);if(!p)fail("Unknown session.");
 const kind=action?.type;
 if(kind==="start"){
  if(g.status!=="lobby"||p!==g.players[0]||g.players.length<2)fail("Only the host can start with at least two players.");
  g.status="playing";log(g,"Game started. "+g.players[0].name+" goes first.");return;
 }
 if(g.status!=="playing")fail("The game is not active.");
 if(kind==="respondTrade"){
  const tr=g.trade;if(!tr||tr.to!==p.id)fail("No trade to respond to.");
  if(action.accept){
   const from=g.players.find(x=>x.id===tr.from),to=p;
   if(!from||from.bankrupt||to.bankrupt||from.cash<tr.offerCash||to.cash<tr.requestCash||
    !tr.offer.every(id=>g.assets[id]?.owner===from.id&&!g.assets[id].level)||
    !tr.request.every(id=>g.assets[id]?.owner===to.id&&!g.assets[id].level))fail("Trade is no longer available.");
   from.cash+=tr.requestCash-tr.offerCash;to.cash+=tr.offerCash-tr.requestCash;
   for(const id of tr.offer)g.assets[id].owner=to.id;
   for(const id of tr.request)g.assets[id].owner=from.id;
  }
  log(g,p.name+(action.accept?" accepted":" rejected")+" the trade.","trade");g.trade=null;return;
 }
 if(g.players[g.turn]!==p||p.bankrupt)fail("It is another player's turn.");
 if(g.trade&&kind==="cancelTrade"&&g.trade.from===p.id){g.trade=null;return} if(g.trade)fail("Resolve the pending trade first.");
 if(kind==="roll"){
  if(g.phase!=="roll")fail("Finish the current action first.");
  g.dice=[rand(1,7),rand(1,7)];const [a,b]=g.dice;
  log(g,p.name+" rolled "+a+" + "+b+".","roll");
  if(p.jail){
   if(a===b){p.jail=0;g.doubles=0}
   else if(p.jail<3){p.jail++;g.phase="end";log(g,p.name+" remains in jail.","jail");return}
   else{p.jail=0;charge(g,p,50);if(g.status!=="playing")return}
  }else{
   g.doubles=a===b?g.doubles+1:0;
   if(g.doubles===3){jail(g,p);g.phase="end";return}
  }
  const dest=p.pos+a+b;if(dest>=40){p.cash+=200;log(g,p.name+" passed GO and collected $200.","money")}
  p.pos=dest%40;land(g,p,rand);if(p.bankrupt&&g.status==="playing")advance(g,p);return;
 }
 if(kind==="buy"){
  if(g.phase!=="purchase")fail("No property to buy.");
  const t=board[g.pending.tile];if(p.cash<t.price)fail("Insufficient cash.");
  p.cash-=t.price;g.assets[t.id].owner=p.id;g.pending=null;g.phase="end";log(g,p.name+" bought "+t.name+".","purchase");return;
 }
 if(kind==="pass"){
  if(g.phase!=="purchase")fail("No purchase decision.");g.phase="end";g.pending=null;log(g,p.name+" passed on the property.");return;
 }
 if(kind==="pay"){
  if(g.phase!=="rent")fail("No rent due.");
  const {amount,owner}=g.pending;charge(g,p,amount,owner);log(g,p.name+" paid $"+amount+" rent.","money");
  if(g.status==="playing"){g.phase="end";g.pending=null;if(p.bankrupt)advance(g,p)}return;
 }
 if(kind==="ack"){
  if(g.phase!=="card")fail("No card to dismiss.");g.pending=null;g.phase="end";if(p.bankrupt)advance(g,p);return;
 }
 if(kind==="end"){
  if(g.phase!=="end")fail("Finish the current action first.");advance(g,p);return;
 }
 if(kind==="bankrupt"){
  bankrupt(g,p);if(g.status==="playing")advance(g,p);return;
 }
 if(["build","sell","mortgage","unmortgage"].includes(kind)){
  if(!["roll","end"].includes(g.phase))fail("Finish the current action first.");
  const t=board[action.tile],a=g.assets[action.tile];if(!a||a.owner!==p.id)fail("Choose a property you own.");
  if(kind==="build"){
   if(!canBuild(g,p,t)||p.cash<t.build)fail("Building is unavailable.");
   p.cash-=t.build;a.level++;log(g,p.name+" built on "+t.name+".","purchase");
  }else if(kind==="sell"){
   if(t.type!=="street"||!a.level||!group(g,t).every(x=>g.assets[x.id].level<=a.level))fail("Sell buildings evenly.");
   a.level--;p.cash+=Math.floor(t.build/2);log(g,p.name+" sold a building on "+t.name+".","money");
  }else if(kind==="mortgage"){
   if(a.mortgaged||t.group&&group(g,t).some(x=>g.assets[x.id].level))fail("Remove buildings before mortgaging.");
   a.mortgaged=true;p.cash+=t.mortgage;log(g,p.name+" mortgaged "+t.name+".","money");
  }else{
   const cost=Math.ceil(t.mortgage*1.1);if(!a.mortgaged||p.cash<cost)fail("Cannot unmortgage.");
   a.mortgaged=false;p.cash-=cost;log(g,p.name+" unmortgaged "+t.name+".","money");
  }return;
 }
 if(kind==="trade"){
  if(!["roll","end"].includes(g.phase))fail("Finish the current action first.");
  const to=g.players.find(x=>x.id===action.to&&!x.bankrupt&&x.id!==p.id);
  const {offerCash=0,requestCash=0,offer=[],request=[]}=action;
  if(!to||!money(offerCash)||!money(requestCash)||offerCash>p.cash||requestCash>to.cash||!Array.isArray(offer)||!Array.isArray(request)||
   new Set(offer).size!==offer.length||new Set(request).size!==request.length||
   !offer.every(id=>g.assets[id]?.owner===p.id&&!g.assets[id].level)||!request.every(id=>g.assets[id]?.owner===to.id&&!g.assets[id].level)||
   !(offerCash||requestCash||offer.length||request.length))fail("Invalid trade.");
  g.trade={from:p.id,to:to.id,offerCash,requestCash,offer,request};log(g,p.name+" proposed a trade.","trade");return;
 }
 if(kind==="cancelTrade"){if(!g.trade||g.trade.from!==p.id)fail("No trade to cancel.");g.trade=null;return}
 fail("Unknown action.");
}


