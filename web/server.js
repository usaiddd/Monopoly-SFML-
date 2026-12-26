import http from "node:http";
import {pathToFileURL} from "node:url";
import {readFile} from "node:fs/promises";
import {createRoom,joinRoom,view,applyAction} from "./game.js";
const files={"/":["index.html","text/html"],"/board.js":["../board.js","text/javascript"],"/app.js":["app.js","text/javascript"],"/style.css":["style.css","text/css"]};
export function createServer(){
 const rooms=new Map();
 return http.createServer(async(req,res)=>{
  const send=(status,obj)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(obj))};
  try{
   const path=new URL(req.url,"http://localhost").pathname;
   if(req.method==="GET"&&files[path]){
    const [file,type]=files[path];const data=await readFile(new URL("./public/"+file,import.meta.url));
    res.writeHead(200,{"Content-Type":type+"; charset=utf-8"});res.end(data);return;
   }
   if(req.method!=="POST"||!path.startsWith("/api/")){send(404,{error:"Not found"});return}
   let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>16384){send(413,{error:"Request too large"});return}}
   const b=JSON.parse(raw||"{}");
   if(path==="/api/create"){
    const {g,key}=createRoom(b.name,b.token);
    while(rooms.has(g.code))g.code=String(Math.floor(100000+Math.random()*900000));
    rooms.set(g.code,g);send(200,{key,state:view(g,key)});return;
   }
   const g=rooms.get(String(b.code));if(!g){send(404,{error:"Room not found."});return}
   if(path==="/api/join"){
    const {key}=joinRoom(g,b.name,b.token);send(200,{key,state:view(g,key)});return;
   }
   if(path==="/api/state"){send(200,{state:view(g,b.key)});return}
   if(path==="/api/action"){applyAction(g,b.key,b.action);send(200,{state:view(g,b.key)});return}
   send(404,{error:"Not found"});
  }catch(e){send(400,{error:e.message||"Request failed."})}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
 const port=Number(process.env.PORT||3000);
 createServer().listen(port,"0.0.0.0",()=>console.log("Monopoly web listening on http://localhost:"+port));
}

