const groups = {
 brown: ["#89502f",50], lightblue:["#70c9e8",50], pink:["#d559a5",100],
 orange:["#ef8c32",100], red:["#d93f43",150], yellow:["#f1cc42",150],
 green:["#3a9b65",200], blue:["#3464b9",200]
};
// Order and purchase prices follow the desktop board.
const street=(name,group,price,rents)=>({name,group,type:"street",price,rents,build:groups[group][1],color:groups[group][0]});
const special=(name,type,price=0)=>({name,type,price});
export const board=[
 special("GO","go"),
 street("Mediterranean Avenue","brown",60,[2,10,30,90,160,250]),
 special("Community Chest","chest"),
 street("Baltic Avenue","brown",60,[4,20,60,180,320,450]),
 special("Income Tax","tax",200),
 special("Reading Railroad","rail",200),
 street("Oriental Avenue","lightblue",100,[6,30,90,270,400,550]),
 special("Chance","chance"),
 street("Vermont Avenue","lightblue",100,[6,30,90,270,400,550]),
 street("Connecticut Avenue","lightblue",120,[8,40,100,300,450,600]),
 special("Jail / Just Visiting","jail"),
 street("St. Charles Place","pink",140,[10,50,150,450,625,750]),
 special("Electric Company","utility",150),
 street("States Avenue","pink",140,[10,50,150,450,625,750]),
 street("Virginia Avenue","pink",160,[12,60,180,500,700,900]),
 special("Pennsylvania Railroad","rail",200),
 street("St. James Place","orange",180,[14,70,200,550,750,950]),
 special("Community Chest","chest"),
 street("Tennessee Avenue","orange",180,[14,70,200,550,750,950]),
 street("New York Avenue","orange",200,[16,80,220,600,800,1000]),
 special("Free Parking","parking"),
 street("Kentucky Avenue","red",220,[18,90,250,700,875,1050]),
 special("Chance","chance"),
 street("Indiana Avenue","red",220,[18,90,250,700,875,1050]),
 street("Illinois Avenue","red",240,[20,100,300,750,925,1100]),
 special("B&O Railroad","rail",200),
 street("Atlantic Avenue","yellow",260,[22,110,330,800,975,1150]),
 street("Ventnor Avenue","yellow",260,[22,110,330,800,975,1150]),
 special("Water Works","utility",150),
 street("Marvin Gardens","yellow",280,[24,120,360,850,1025,1200]),
 special("Go To Jail","gotojail"),
 street("Pacific Avenue","green",300,[26,130,390,900,1100,1275]),
 street("North Carolina Avenue","green",300,[26,130,390,900,1100,1275]),
 special("Community Chest","chest"),
 street("Pennsylvania Avenue","green",320,[28,150,450,1000,1200,1400]),
 special("Short Line Railroad","rail",200),
 special("Chance","chance"),
 street("Park Place","blue",350,[35,175,500,1100,1300,1500]),
 special("Luxury Tax","tax",100),
 street("Boardwalk","blue",400,[50,200,600,1400,1700,2000])
].map((t,id)=>({...t,id,mortgage:Math.floor(t.price/2)}));
export const cards={
 chance:[
  {text:"Go directly to Jail. Do not pass GO.",jail:true},
  {text:"Pay poor tax of $15.",cash:-15},
  {text:"Pay a fine of $20.",cash:-20},
  {text:"Pay school tax of $150.",cash:-150},
  {text:"Your holiday fund matures. Collect $100.",cash:100}
 ],
 chest:[
  {text:"Advance to GO. Collect $200.",go:true},
  {text:"Bank error in your favor. Collect $200.",cash:200},
  {text:"Doctor's fees. Pay $50.",cash:-50},
  {text:"From sale of stock, collect $50.",cash:50},
  {text:"Life insurance matures. Collect $100.",cash:100}
 ]
};
