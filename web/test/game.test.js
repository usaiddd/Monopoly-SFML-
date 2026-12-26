import test from "node:test";
import assert from "node:assert/strict";
import {board} from "../board.js";
import {createRoom,joinRoom,view,applyAction} from "../game.js";
import {createServer} from "../server.js";
function table(){
 const {g,key}=createRoom("Alice","hat"),b=joinRoom(g,"Bob","ship");
 applyAction(g,key,{type:"start"});return {g,a:key,b:b.key};
}
const dice=(...values)=>()=>values.shift();
test("traditional board and lobby",()=>{
 assert.equal(board.length,40);
 assert.deepEqual(board.filter(x=>x.type==="rail").map(x=>x.id),[5,15,25,35]);
 const {g,key}=createRoom("Alice","hat");
 assert.throws(()=>applyAction(g,key,{type:"start"}));
 const b=joinRoom(g,"Bob","ship");
 assert.throws(()=>applyAction(g,b.key,{type:"start"}));
 assert.equal(view(g,key).players.length,2);
 assert.equal(view(g,b.key).players[0].key,undefined);
});
test("roll, buy, rent and synchronized ownership",()=>{
 const {g,a,b}=table();
 applyAction(g,a,{type:"roll"},dice(1,2));
 assert.equal(g.players[0].pos,3);assert.equal(g.phase,"purchase");
 applyAction(g,a,{type:"buy"});assert.equal(g.players[0].cash,1440);
 applyAction(g,a,{type:"end"});
 applyAction(g,b,{type:"roll"},dice(1,2));
 assert.equal(g.pending.amount,4);
 applyAction(g,b,{type:"pay"});
 assert.equal(g.players[0].cash,1444);assert.equal(g.players[1].cash,1496);
 assert.equal(view(g,b).assets[3].owner,g.players[0].id);
});
test("chance, chest and jail",()=>{
 const {g,a,b}=table();
 applyAction(g,a,{type:"roll"},dice(1,1,1));
 assert.equal(g.phase,"card");assert.equal(g.pending.deck,"chest");
 applyAction(g,a,{type:"ack"});applyAction(g,a,{type:"end"});
 assert.equal(g.turn,0);
 g.players[0].pos=5;g.doubles=0;
 applyAction(g,a,{type:"roll"},dice(1,1,0));
 assert.equal(g.pending.deck,"chance");assert.equal(g.players[0].pos,10);assert.equal(g.players[0].jail,1);
 applyAction(g,a,{type:"ack"});applyAction(g,a,{type:"end"});
 assert.equal(g.turn,1);
 g.turn=0;g.players[0].jail=3;
 applyAction(g,a,{type:"roll"},dice(1,2));
 assert.equal(g.players[0].jail,0);assert.equal(g.players[0].pos,13);
});
test("building, selling, mortgage and trade",()=>{
 const {g,a,b}=table(),p=g.players[0],q=g.players[1];
 g.assets[1].owner=p.id;g.assets[3].owner=p.id;
 applyAction(g,a,{type:"build",tile:1});
 assert.throws(()=>applyAction(g,a,{type:"build",tile:1}));
 applyAction(g,a,{type:"sell",tile:1});
 applyAction(g,a,{type:"mortgage",tile:1});
 assert.equal(g.assets[1].mortgaged,true);
 applyAction(g,a,{type:"unmortgage",tile:1});
 applyAction(g,a,{type:"trade",to:q.id,offerCash:20,requestCash:0,offer:[1],request:[]});
 applyAction(g,b,{type:"respondTrade",accept:true});
 assert.equal(g.assets[1].owner,q.id);
});
test("bankruptcy completes game",()=>{
 const {g,a}=table();applyAction(g,a,{type:"bankrupt"});
 assert.equal(g.status,"finished");assert.equal(g.winner,g.players[1].id);
});
test("HTTP room flow and static assets",async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const base="http://127.0.0.1:"+server.address().port;
 const post=async(path,body)=>{const res=await fetch(base+"/api/"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});assert.equal(res.status,200);return res.json()};
 try{
  for(const path of ["/","/app.js","/style.css","/board.js"])assert.equal((await fetch(base+path)).status,200);
  const a=await post("create",{name:"Alice",token:"hat"}),code=a.state.code;
  const b=await post("join",{code,name:"Bob",token:"ship"});
  const sync=await post("state",{code,key:a.key});assert.equal(sync.state.players.length,2);
  await post("action",{code,key:a.key,action:{type:"start"}});
  const other=await post("state",{code,key:b.key});assert.equal(other.state.status,"playing");
  await post("action",{code,key:a.key,action:{type:"roll"}});
 }finally{await new Promise(r=>server.close(r))}
});
