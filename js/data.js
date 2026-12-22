'use strict';
/* ---------- everything in the game that is just facts ---------- */
const SEASON=['Spring','Summer','Autumn','Winter'],SLEN=14;
const IT={};
const item=(id,n,t,v,i,d,x)=>{IT[id]={id,n,t,v,i,d,...x}};
/* made goods take their name from what went in: "jam:sunleek" */
const MADE={jam:['jam','jar',s=>`${s} Jam`,v=>v*2+40,'Sweet, sticky and worth more than the crop.'],fizz:['drink','bottle',s=>`${s} Fizz`,v=>v*3+20,'Bubbles that took a day and a half to learn.']};
function it(id){if(IT[id])return IT[id];const m=/^(jam|fizz):(.+)$/.exec(id);if(m&&IT[m[2]]){const b=IT[m[2]],q=MADE[m[1]];return IT[id]={id,n:q[2](b.n),t:'good',v:Math.round(q[3](b.v)),i:[q[1],b.i[1],b.i[2]],d:q[4],eat:[Math.round(8+b.v/8),Math.round(14+b.v/6)]}}return null}

/* ---------- crops: id, name, seasons, days to grow, regrow days (0 = once), seed price, sale price, icon, about ---------- */
const CROP={};
for(const[id,n,s,d,r,p,v,i,t,x]of[
['turnip','Glowturnip','0',4,0,20,38,['root','#f2e6ff','#a070e0'],'Hums quietly when it is ready.'],
['leek','Sunleek','0',5,0,30,58,['leaf','#8fd45a','#fff2b0'],'Always leans toward the sun, even at night.'],
['bean','Peep Bean','0',7,3,55,42,['bean','#7ccf6a','#d8f0a0'],'Peeps when you pick it.'],
['moonbell','Moonbell','0',6,0,45,95,['flower','#b8c8ff','#6a78d8'],'Rings if two of them touch.'],
['blush','Blushberry','0',8,3,95,62,['berry','#ff7a9a','#5fae4a'],'Goes redder when complimented.'],
['cabbage','Cloud Cabbage','0',9,0,80,190,['ball','#cdeed0','#7ec88a'],'So light you have to tie it down.'],
['pepper','Fire Pepper','1',5,3,50,40,['pepper','#ff5a3a','#4a9a3a'],'Do not touch your eyes.'],
['grain','Goldgrain','12',4,0,12,30,['grain','#ffd35a','#c8902a'],'Bread, mostly. Bread is enough.'],
['corn','Buzzcorn','12',10,4,110,72,['corn','#ffe05a','#6ab04a'],'Bees think it is one of them.'],
['tomato','Embertomato','1',7,3,65,55,['fruit','#ff6a4a','#4a9a3a'],'Warm right off the vine.'],
['sunbloom','Giddy Sunbloom','1',6,0,60,125,['flower','#ffd23c','#8a5a2a'],'Turns to look at whoever is laughing.'],
['melon','Star Melon','1',11,0,120,310,['gourd','#7ad0a0','#ffe680'],'There is a constellation inside each one.'],
['yam','Whisper Yam','2',6,0,45,98,['root','#c86a4a','#8a3a5a'],'Knows gossip from underground.'],
['rust','Rustroot','2',5,0,32,68,['root','#e08a3a','#a0522a'],'Tastes like a bonfire smells.'],
['grape','Duskgrape','2',8,3,100,78,['berry','#8a5ad0','#6a8a4a'],'Picked at dusk or not at all.'],
['rose','Harvest Rose','2',7,0,70,150,['flower','#e8485a','#ffb0a0'],'The last flower before the cold.'],
['pumpkin','Lantern Pumpkin','2',11,0,125,340,['gourd','#ff9a3a','#5a8a3a'],'Already lit when it grows.'],
['radish','Frost Radish','3',5,0,35,72,['root','#d8f0ff','#5aa8e0'],'Crunches like snow.'],
['snowpea','Snowdrop Pea','3',7,3,75,58,['bean','#c8f0e8','#e8fbff'],'Three to a pod and all of them shy.'],
['icecarrot','Icicle Carrot','3',6,0,55,112,['root','#8fd8ff','#4a9ac0'],'Grows downward from the snow.'],
['lettuce','Crystal Lettuce','3',9,0,100,235,['ball','#b0f0f0','#6ac0d8'],'You can see right through it.'],
['winterheart','Winterheart','3',8,3,120,88,['berry','#ff5a7a','#d8f0ff'],'Warm in the middle of everything.'],
['emberbloom','Emberbloom','0123',9,0,200,420,['flower','#ff9a3a','#ffe680'],'A little piece of the Lantern Tree. Grows in any season.',1],
['worldfruit','Worldfruit','0123',14,5,900,520,['gourd','#6ae0d0','#ff8ad0'],'Every season at once. Nobody has grown one in a hundred years.',2]]){
 CROP[id]={id,n,s,d,r,p,v,x:x||0};item(id,n,'crop',v,i,t,{eat:i[0]==='flower'?null:[Math.round(4+v/10),Math.round(8+v/8)]});
 item('s_'+id,n+' Seeds','seed',Math.round(p/3),['seed',i[1],i[2]],`Plant in ${[...s].map(q=>SEASON[q]).join(' or ').replace('Spring or Summer or Autumn or Winter','any season')}. Ready in ${d} days${r?`, then every ${r} days`:''}.`,{crop:id})}

/* ---------- found in the wild, three or four to a biome ---------- */
const FORAGE={wood:['acorn','fern','cap','feather'],coast:['shell','kelp','star','drift'],gloom:['glowcap','moss','geode','silk'],dune:['cactus','glasspetal','bonebit','date'],frost:['frostmint','snowberry','pinecone','icerose'],cinder:['ashlily','cinderpod','obsid','firemoss'],root:['nightbud','echo','tear','voidcap']};
for(const[id,n,v,i,d,e]of[
['acorn','Whispering Acorn',14,['nut','#b07a40','#7a4a28'],'Hold it to your ear.',1],['fern','Curlfern',18,['leaf','#6ac06a','#3a8a4a'],'Good in soup.',1],['cap','Buttoncap',24,['mush','#e8c090','#fff0d0'],'The polite kind of mushroom.',1],['feather','Lost Feather',30,['feather','#8ad0ff','#4a80c0'],'From something larger than you would like.'],
['shell','Singing Shell',28,['shell','#ffd0c0','#e08a80'],'It only knows one song.'],['kelp','Ribbon Kelp',20,['leaf','#4a9a7a','#2a6a5a'],'Salty and useful.',1],['star','Sleepy Starfish',42,['star','#ff9a6a','#c85a4a'],'Do not wake it.'],['drift','Driftglass',50,['gem','#a0e8d8','#5ab0a8'],'A bottle that forgot what it was.'],
['glowcap','Glowcap',46,['mush','#6af0e0','#d8fff8'],'Bright enough to read by.',1],['moss','Velvet Moss',34,['ball','#7a5ac0','#4a3a8a'],'Unreasonably soft.'],['geode','Hollow Geode',72,['stone','#8a80a8','#d08aff'],'Something rattles.'],['silk','Cave Silk',60,['fiber','#e8e0ff','#a898d0'],'Stronger than rope.'],
['cactus','Barrel Pear',55,['gourd','#5ab07a','#ff8ab0'],'Sweet once you get past the needles.',1],['glasspetal','Glass Petal',78,['flower','#fff0c0','#ffc05a'],'Made by lightning.'],['bonebit','Old Tailbone',66,['bone','#f0e8d0','#b8a880'],'Whose, exactly?'],['date','Honey Date',50,['nut','#a05a30','#5a2a1a'],'Sticks to everything.',1],
['frostmint','Frostmint',62,['leaf','#a0f0e0','#5ac0c8'],'Clears the nose. And the mind.',1],['snowberry','Snowberry',70,['berry','#f0faff','#8ac0e0'],'Bursts cold.',1],['pinecone','Silver Pinecone',58,['nut','#c0c8d8','#7a8098'],'Rings like a bell.'],['icerose','Ice Rose',110,['flower','#c0e8ff','#6aa0e0'],'Melts if you lie near it.'],
['ashlily','Ash Lily',95,['flower','#d8d0d8','#ff6a4a'],'Blooms only after fire.'],['cinderpod','Cinder Pod',88,['pepper','#ff7a2a','#5a2a1a'],'Pops.',1],['obsid','Obsidian Tear',120,['gem','#5a4a78','#2a2038'],'Reflects someone standing behind you.'],['firemoss','Fire Moss',84,['ball','#ff8a4a','#c03a2a'],'Slow, friendly fire.'],
['nightbud','Nightbud',140,['flower','#8a7aff','#2a2060'],'Opens when nobody is looking.'],['echo','Bottled Echo',160,['bottle','#b0a0ff','#5a4ab0'],'It says your name.'],['tear','Old Sorrow',180,['drop','#7ab0ff','#3a50a0'],'Heavy for its size.'],['voidcap','Voidcap',150,['mush','#3a2a60','#b08aff'],'There is no bottom to it.',1]])item(id,n,'forage',v,i,d,e?{eat:[Math.round(6+v/8),Math.round(10+v/5)]}:null);

/* ---------- fish: name, where, seasons, hour window, how hard (1-5), price ---------- */
const FISH={};
for(const[id,n,w,s,h0,h1,k,v,i,d]of[
['minnow','Wishminnow','river','0123',6,26,1,18,['fish','#a8d0e8','#6a98c0'],'One small wish each.'],['trout','Dapple Trout','river','012',6,20,1,34,['fish','#c8a868','#8a6a3a'],'Hides in patches of sunlight.'],['carp','Mayor Carp','river','0123',9,18,2,52,['fish','#ffb04a','#c8703a'],'Very important. Ask it.'],['nighteel','Lullaby Eel','river','12',19,26,3,96,['eel','#6a78c8','#3a4080'],'Sings the river to sleep.'],['kingpike','The Old Oar','river','0123',6,26,5,600,['fish','#5a8a6a','#ffe07a'],'Older than the bridge.'],
['sardine','Silver Sardine','sea','0123',6,26,1,28,['fish','#d0e0f0','#8098b8'],'They come in crowds.'],['puffer','Grump Puffer','sea','012',10,20,2,64,['ball','#ffd86a','#c08a3a'],'Offended by everything.'],['ribbon','Ribbonfish','sea','03',6,14,3,110,['eel','#ff8ab0','#c84a80'],'Tied itself in a bow.'],['jellylamp','Lamp Jelly','sea','12',20,26,3,130,['jelly','#8af0ff','#d0a0ff'],'Nightlight of the sea.'],['moonray','Moonray','sea','0123',6,26,5,900,['ray','#c8c8ff','#6a6ad0'],'It has seen the other side of the moon.'],
['blindfin','Blindfin','cave','0123',6,26,2,75,['fish','#f0d8e0','#c090a8'],'Sees with its feelings.'],['glowsquid','Glow Squid','cave','0123',6,26,3,140,['jelly','#6affd0','#3aa0a0'],'Writes with light.'],['lurk','Lurkfish','cave','0123',18,26,4,220,['fish','#5a4a80','#a0ff8a'],'You heard it first.'],['mirrorcarp','Mirror Carp','cave','0123',6,26,5,1100,['fish','#e0f0ff','#a0a8ff'],'You catch each other.'],
['sandfish','Sandfish','oasis','0123',6,26,2,90,['fish','#e8d090','#b89050'],'Not sure about water.'],['camelfish','Camelfish','oasis','0123',6,18,3,150,['fish','#d8a068','#8a5a38'],'Carries its own lake.'],['suneel','Sun Eel','oasis','0123',10,16,4,260,['eel','#ffd24a','#ff8a2a'],'Pure noon.'],['pharaoh','Pharaoh Koi','oasis','0123',6,26,5,1300,['fish','#4ac0c8','#ffd24a'],'Bow slightly.'],
['icefin','Icefin','ice','0123',6,26,2,100,['fish','#b8e8ff','#6ab0e0'],'Swims through solid ice.'],['snowsquid','Snow Squid','ice','0123',6,26,3,170,['jelly','#ffffff','#a0c8f0'],'Leaves flurries.'],['aurora','Aurora Trout','ice','0123',19,26,4,310,['fish','#8affc0','#c08aff'],'The sky fell in once and had babies.'],['whalelet','Pocket Whale','ice','0123',6,26,5,1500,['fish','#6a90d8','#e0f0ff'],'A whale. A small one. Still a whale.'],
['lavaguppy','Lava Guppy','lava','0123',6,26,3,180,['fish','#ff8a3a','#ffe06a'],'Use a metal bucket.'],['cinderel','Cinder Eel','lava','0123',6,26,4,320,['eel','#ff5a3a','#5a2020'],'Lights candles.'],['obsidray','Obsidian Ray','lava','0123',6,26,4,380,['ray','#4a3a58','#ff7a4a'],'Sharp all over.'],['phoenixfish','Phoenix Fish','lava','0123',6,26,5,2000,['fish','#ffd24a','#ff4a2a'],'Burns up. Comes back. Does not mind.']]){FISH[id]={id,w,s,h0,h1,k};item(id,n,'fish',v,i,d,{eat:[Math.round(6+v/12),Math.round(8+v/9)]})}

/* ---------- materials ---------- */
for(const[id,n,v,i,d,t]of[
['wood','Wood',2,['log','#a0703c','#d8a868'],'Good honest wood.'],['hard','Heartwood',18,['log','#7a3a3a','#e0907a'],'From big old stumps. Needs a better axe.'],['stone','Stone',2,['stone','#a0a0b0','#707088'],'It was here first.'],['fiber','Fiber',1,['fiber','#8ac060','#5a8a3a'],'Twisty grass.'],['clay','Clay',6,['stone','#c8805a','#8a503a'],'Turns up when you dig.'],['coal','Coal',10,['stone','#4a4458','#2a2638'],'Black and grumpy.'],
['copperore','Copper Ore',6,['ore','#e08a4a','#8a7a80'],'Smelt five into a bar.'],['ironore','Iron Ore',12,['ore','#c8d0e0','#7a7080'],'Smelt five into a bar.'],['goldore','Gold Ore',26,['ore','#ffd24a','#7a7080'],'Smelt five into a bar.'],['starore','Starsteel Ore',60,['ore','#b08aff','#4a4468'],'Fell a long time ago. Smelt five into a bar.'],
['copper','Copper Bar',60,['bar','#e08a4a','#a05228'],'Warm orange metal.'],['iron','Iron Bar',110,['bar','#c8d0e0','#7a86a0'],'Strong and plain.'],['gold','Gold Bar',230,['bar','#ffd24a','#c88a1a'],'Heavier than it looks.'],['starsteel','Starsteel Bar',520,['bar','#b8a0ff','#6a50c8'],'Hums in the dark.'],
['wool','Woolimp Wool',85,['ball','#fff4e0','#e0c8a8'],'Still thinks it is on the woolimp.'],['egg','Puffhen Egg',48,['egg','#fff0d8','#e0b890'],'Bounces.'],['milk','Mooncow Milk',95,['milk','#f4f8ff','#a8b8e8'],'Glows a little at night.'],['ember','Emberfox Tuft',150,['fiber','#ff9a4a','#e0502a'],'Never goes cold.'],
['honey','Wild Honey',120,['jar','#ffc03a','#e08a1a'],'The bees asked for a cut.','good'],['cloth','Cloud Cloth',240,['cloth','#e0f0ff','#90b0e0'],'Softer than sleep.','good'],['cheese','Moon Cheese',230,['cheese','#ffe88a','#e0b84a'],'So the stories were right.','good'],['custard','Puff Custard',130,['bowl','#ffe8a0','#d8a050'],'Wobbles with confidence.','good'],
['thorn','Thornclaw',16,['claw','#8ac05a','#4a6a2a'],'From the Whisperwood\'s crosser residents.'],['carapace','Shell Plate',26,['shell','#ff8a6a','#a04a3a'],'Tough and pinchy.'],['spore','Spore Dust',36,['drop','#c08aff','#6a4ab0'],'Do not sneeze.'],['scale','Sunscale',48,['claw','#ffd04a','#c8802a'],'Warm even in shade.'],['fang','Frost Fang',62,['claw','#d0f0ff','#6ab0e0'],'Never melts.'],['core','Magma Core',80,['orb','#ff6a2a','#ffd24a'],'Handle with tongs.'],['gloam','Gloam Thread',100,['fiber','#6a5ab0','#2a2050'],'A bit of the dark, spun thin.'],['gel','Shadow Gel',12,['drop','#5a5a88','#2a2a48'],'Left behind by things that come out at night.'],
['ruby','Ember Ruby',260,['gem','#ff5a6a','#a02040'],'A red that remembers fire.','gem'],['sapph','Deepwater Sapphire',220,['gem','#4a90ff','#2040a0'],'Cold to the touch.','gem'],['emer','Mossheart Emerald',240,['gem','#4ad08a','#1a7a4a'],'Something grew in it once.','gem'],['topaz','Honey Topaz',160,['gem','#ffc04a','#b06a1a'],'Looks good enough to eat. Is not.','gem'],['ameth','Dusk Amethyst',140,['gem','#b07aff','#5a30a0'],'The sky ten minutes after sunset.','gem'],['diamond','Winter Diamond',480,['gem','#e8f8ff','#90c0e8'],'Cuts everything but the mood.','gem'],['prism','Prism Heart',1500,['gem','#ffb0f0','#80f0ff'],'Every colour, taking turns.','gem']])item(id,n,t||'mat',v,i,d);
/* the first lantern-keepers left things everywhere */
const ARTI={wood:['a_flute','a_mask'],coast:['a_compass','a_bottle'],gloom:['a_lamp','a_tooth'],dune:['a_dial','a_crown'],frost:['a_bell','a_mitten'],cinder:['a_gear','a_sword'],root:['a_doll','a_letter'],mine:['a_coin','a_skull']};
for(const[id,n,v,i,d]of[['a_flute','Bird-bone Flute',90,['bone','#e8dcc0','#a08a60'],'Every bird in the wood turns to look.'],['a_mask','Leaf Mask',120,['mask','#7ab05a','#3a6a2a'],'For the first spring dance.'],['a_compass','Stubborn Compass',140,['dial','#e0b04a','#4a8ac0'],'Points home. Only home.'],['a_bottle','Ship in a Bottle',160,['bottle','#c0e8e0','#c86a4a'],'There is a very small light in the cabin.'],['a_lamp','First Lantern',200,['lamp','#ffd06a','#8a5a3a'],'Still warm.'],['a_tooth','Big Tooth',150,['claw','#f0e8d0','#b0a080'],'You put your whole hand on it. It is bigger.'],['a_dial','Pocket Sundial',210,['dial','#f0d090','#b0703a'],'Always says noon.'],['a_crown','Paper-thin Crown',320,['crown','#ffd24a','#4ac0c8'],'For someone with a very small head.'],['a_bell','Goat Bell',230,['bell','#d8c080','#8a6a3a'],'The goat was named Potato.'],['a_mitten','Single Mitten',90,['cloth','#e0607a','#a03a50'],'The other one is somewhere.'],['a_gear','Impossible Gear',300,['dial','#c8a060','#7a5030'],'It has thirteen and a half teeth.'],['a_sword','Toy Sword',260,['claw','#c0c8d8','#a0703c'],'Nana\'s initials are on the handle.'],['a_doll','Lantern Doll',340,['mask','#ffd8b0','#5a5ab0'],'She is holding hands with someone who was torn away.'],['a_letter','Unsent Letter',400,['scroll','#f0e8d8','#8a5a7a'],'"I am sorry. I thought I was saving you."'],['a_coin','Miner\'s Coin',70,['coin','#c88a4a','#8a5228'],'Heads is a potato.'],['a_skull','Mole King Skull',280,['bone','#f4ecd8','#a89a78'],'Long live the king.']])item(id,n,'art',v,i,d);

/* ---------- cooking ---------- eat: [health, energy], buff: [kind, amount, seconds] */
const COOK={};
for(const[id,n,v,i,e,b,need,learn,d]of[
['bread','Hearth Bread',70,['bread','#e8a850','#b06a2a'],[20,50],null,{grain:2},'','Still steaming.'],
['salad','Wild Salad',60,['bowl','#8ad06a','#e0e8d0'],[25,40],null,{fern:1,acorn:1},'','Grandma would approve.'],
['soup','Glow Soup',110,['bowl','#d0a0ff','#f0e0ff'],[45,60],['regen',1,120],{turnip:1,leek:1},'','You can find the spoon in the dark.'],
['omelet','Puffhen Omelet',150,['plate','#ffe07a','#f0b84a'],[50,80],null,{egg:1,milk:1},'','Lifts slightly off the plate.'],
['grill','Grilled Fish',90,['plate','#c8a070','#8a5a38'],[40,60],null,{'*fish':1},'','Simple. Perfect.'],
['jampie','Blush Pie',260,['pie','#ff8aa8','#e0a860'],[60,110],['luck',1,240],{blush:1,grain:1,egg:1},'marigold2','Bram would trade a sword for this.'],
['stew','Mushroom Stew',190,['bowl','#b07a50','#e8d0a0'],[70,90],['def',.15,240],{cap:2,milk:1},'','For cold hands.'],
['chili','Dragon Chili',230,['bowl','#ff5a2a','#8a2a1a'],[50,80],['atk',.2,240],{pepper:2,tomato:1},'rook2','You breathe a small amount of fire.'],
['cornbread','Buzz Bread',210,['bread','#ffe07a','#d8a03a'],[45,120],['spd',.15,300],{corn:1,grain:1,honey:1},'','You can hear it.'],
['sushi','Kelp Rolls',220,['plate','#3a7a5a','#f8f8f0'],[60,80],['fish',1,400],{kelp:1,sardine:1,grain:1},'pike2','Pike\'s one recipe.'],
['chowder','Harbor Chowder',290,['bowl','#f0e0c0','#d08a60'],[90,120],['def',.2,300],{'*fish':2,milk:1,yam:1},'pike6','Sticks to the ribs.'],
['pumpkinpie','Lantern Pie',520,['pie','#ff9a3a','#d8a050'],[100,160],['luck',2,360],{pumpkin:1,grain:1,milk:1},'','The slice lights the table.'],
['tart','Star Tart',480,['pie','#a0e8c0','#ffe680'],[90,150],['magic',.25,360],{melon:1,egg:1,honey:1},'sable2','Tastes like staying up late.'],
['ratat','Farmhouse Bake',300,['plate','#ff7a4a','#7ab04a'],[90,140],null,{tomato:1,yam:1,cheese:1},'','Everyone gets the crispy edge.'],
['curry','Dune Curry',380,['bowl','#ffb03a','#c0502a'],[80,120],['atk',.25,300],{rust:1,cactus:1,pepper:1},'','Sunshine you can chew.'],
['hotpot','Frostmint Hotpot',420,['bowl','#a0f0e0','#e07a5a'],[110,150],['regen',2,240],{frostmint:1,radish:1,'*fish':1},'','Warm outside, cool inside.'],
['icecream','Moon Ice Cream',340,['cone','#f0f0ff','#e0b070'],[60,120],['spd',.2,360],{milk:2,snowberry:1},'nim2','Nim says it is a breakfast food.'],
['skewer','Cinder Skewers',460,['plate','#c04a2a','#ffb04a'],[100,130],['atk',.3,360],{cinderpod:1,'*fish':1,yam:1},'','Cooked on contact.'],
['truffle','Nightcap Truffles',620,['nut','#4a3060','#d0a0ff'],[90,140],['magic',.35,400],{voidcap:1,milk:1,honey:1},'vesper6','For people who like the dark.'],
['feast','Hollowmere Feast',1200,['pie','#ffd06a','#ff8aa8'],[300,400],['all',.2,600],{bread:1,cheese:1,pumpkin:1,melon:1,jampie:1},'marigold6','The whole town in one dish.'],
['tonic','Red Tonic',50,['bottle','#ff5a6a','#ffd0d0'],[60,0],null,{fiber:4,blush:1},'','Heals. Tastes awful.'],
['mtonic','Blue Tonic',60,['bottle','#5aa0ff','#d0e8ff'],[0,0],['mana',1,0],{moonbell:1,fiber:2},'','Fills your magic right up.'],
['coffee','Acorn Coffee',45,['bottle','#8a5a3a','#f0e0c8'],[0,60],['spd',.12,180],{acorn:3},'','Bitter. Fast.']]){COOK[id]={id,need,learn};item(id,n,'food',v,i,d,{eat:e,buff:b})}

/* ---------- things you can put down ---------- pk: how it behaves, w: solid, in: house/farm/both */
const PLACE={};
const place=(id,n,v,d,need,o={})=>{PLACE[id]={id,need,...o};item(id,n,'place',v,['put',id],d,{put:1})};
place('chest','Storage Chest',30,'Every chest opens the same storage. Do not ask how.',{wood:25},{sol:1,in:'b'});
place('sprk1','Drip Sprinkler',60,'Waters the 4 tiles beside it each morning.',{copper:1,iron:1},{sol:1,in:'f',spr:1});
place('sprk2','Fine Sprinkler',180,'Waters the 8 tiles around it each morning.',{iron:1,gold:1,sapph:1},{sol:1,in:'f',spr:2,lv:6});
place('sprk3','Star Sprinkler',500,'Waters 24 tiles around it each morning.',{gold:1,starsteel:1,ember:1},{sol:1,in:'f',spr:3,lv:14});
place('furnace','Furnace',50,'Five ore and a lump of coal become one bar.',{stone:25,copperore:10},{sol:1,in:'b',mach:1,lit:'#ff9a4c'});
place('jar','Jam Pot',80,'Turns a crop into jam. Takes about 18 hours.',{wood:20,stone:20,coal:4},{sol:1,in:'b',mach:1,lv:3});
place('barrel','Fizz Barrel',150,'Turns a crop into fizz. Takes about 36 hours.',{wood:30,copper:1,iron:1},{sol:1,in:'b',mach:1,lv:7});
place('loom','Loom',150,'Weaves wool into cloth.',{wood:50,fiber:30,iron:1},{sol:1,in:'b',mach:1,lv:5});
place('press','Dairy Press',150,'Milk into cheese, eggs into custard.',{wood:35,stone:35,copper:2},{sol:1,in:'b',mach:1,lv:4});
place('hive','Bee House',120,'Makes honey every three days, except in winter.',{wood:35,coal:6,iron:1},{sol:1,in:'f',mach:1,lv:3});
place('seedm','Seed Sorter',150,'Turns one crop into a few of its seeds.',{wood:25,coal:8,gold:1},{sol:1,in:'b',mach:1,lv:8});
place('golem','Harvest Golem',900,'Harvests ripe crops in a 5 by 5 square each morning and puts them in storage.',{iron:5,gold:3,core:2},{sol:1,in:'f',spr:0,side:'guild'});
place('dryad','Dryad Sapling',900,'Crops in a 5 by 5 square around it grow a day faster now and then, and never dry out.',{hard:20,emer:1,spore:8},{sol:1,in:'f',spr:3,side:'grove'});
place('tr_apple','Honeyapple Sapling',300,'A fruit tree. Grows for 10 days, then gives fruit every few days.',null,{sol:1,in:'f',tree:'apple',buy:900});
place('tr_peach','Moonpeach Sapling',400,'A fruit tree. Grows for 10 days, then gives fruit every few days.',null,{sol:1,in:'f',tree:'peach',buy:1500});
place('tr_cherry','Starcherry Sapling',600,'A fruit tree. Grows for 10 days, then gives fruit every few days.',null,{sol:1,in:'f',tree:'cherry',buy:2600});
place('fence','Wood Fence',2,'Keeps things in. Or out.',{wood:2},{sol:1,in:'f'});
place('path1','Stone Path',2,'You walk a little faster on paths.',{stone:2},{in:'f',flat:1});
place('path2','Wood Path',2,'You walk a little faster on paths.',{wood:2},{in:'f',flat:1});
place('lamp','Garden Lantern',30,'Lights up at dusk.',{wood:5,coal:1,copper:1},{sol:1,in:'b',lit:'#ffd76b'});
place('bench','Garden Bench',30,'Room for two.',{wood:15},{sol:1,in:'b'});
place('gnome','Garden Gnome',80,'He moves when you are not looking.',{clay:5,stone:5},{sol:1,in:'b'});
place('fount','Little Fountain',300,'Birds love it.',{stone:60,sapph:1},{sol:1,in:'f'});
place('statue','Lantern Statue',400,'Lucky. A bit smug.',{stone:80,gold:2},{sol:1,in:'b',lit:'#ffe08a'});
place('table','Oak Table',60,'Wobbles on purpose.',{wood:20},{sol:1,in:'h'});
place('chair','Cosy Chair',40,'Has a you-shaped dent.',{wood:10,fiber:5},{in:'h'});
place('rug','Woven Rug',90,'Ties the room together.',{wool:2},{in:'h',flat:1});
place('shelf','Bookshelf',90,'Mostly cookbooks.',{wood:30},{sol:1,in:'h'});
place('pot','Potted Fern',30,'Its name is Gerald.',{clay:3,fern:1},{sol:1,in:'b'});
place('hearth','Stone Hearth',200,'Crackles all night.',{stone:50,coal:10},{sol:1,in:'h',lit:'#ff9a4c'});
place('tank','Fish Tank',260,'One fish. Very judgmental.',{drift:3,iron:1,sapph:1},{sol:1,in:'h',lit:'#7fdcff'});
place('clock','Tall Clock',220,'Ticks slightly ahead.',{hard:8,gold:1},{sol:1,in:'h'});
place('couch','Cloud Couch',300,'Nobody has ever stood up from it on purpose.',{cloth:1,wood:20},{sol:1,in:'h'});
place('paint','Painting of Nana',0,'She is winking.',null,{sol:1,in:'h'});
for(const[b,n]of[['wood','Bramblehorn'],['coast','Captain Carapace'],['gloom','Mother Morel'],['dune','Sirocco'],['frost','The Pale Moth'],['cinder','Grandfather Slag'],['root','The Gloam']])place('tp_'+b,n+' Trophy',0,'You were there.',null,{sol:1,in:'b'});
/* crafting that isn't a thing to put down */
const CRAFT=[...Object.values(PLACE).filter(p=>p.need).map(p=>({id:p.id,need:p.need,lv:p.lv||1,side:p.side})),{id:'bomb',need:{coal:2,gel:2},lv:2,n:2},{id:'tonic',need:{fiber:6,fern:1},lv:1},{id:'veil',need:{silk:4,cloth:1,fiber:20},lv:1,when:'ch4',key:1},{id:'cloak',need:{cloth:2,scale:8,wool:2},lv:1,when:'ch5',key:1},{id:'boots',need:{iron:4,fang:8,frostmint:3},lv:1,when:'ch6',key:1},{id:'s_emberbloom',need:{tear:1,obsid:1,gel:5},lv:12}];
item('bomb','Pop Bomb',25,'use',['orb','#4a4458','#ff7a4a'],'');IT.bomb={...IT.bomb,t:'use',v:12,d:'Throw it. Breaks rocks and cracked walls, upsets monsters.'};
item('veil','Sun Veil','key',0,['cloth','#ffe0a0','#e0a040'],'Lets you cross the Sunglass Dunes without cooking.');item('cloak','Winter Cloak','key',0,['cloth','#c04a5a','#fff0e8'],'Lets you climb the Frostfern Peaks without freezing.');item('boots','Cinderwalk Boots','key',0,['boot','#5a4a60','#ff8a4a'],'Lets you walk the Cinder Crown without sizzling.');item('token','Festival Token','key',0,['coin','#ff8ac0','#c04a80'],'Spend it at a festival stall.');

/* ---------- machines: what goes in, what comes out, hours ---------- */
const ORES={copperore:['copper',1],ironore:['iron',2],goldore:['gold',3],starore:['starsteel',5]};
function machine(k,id){const t=it(id);if(!t)return null;
  if(k==='furnace')return ORES[id]?{n:5,coal:1,o:ORES[id][0],q:1,h:ORES[id][1]}:null;
  if(k==='jar')return t.t==='crop'||id==='cactus'||t.fruit?{n:1,o:'jam:'+id,q:1,h:18}:null;
  if(k==='barrel')return t.t==='crop'||id==='cactus'||t.fruit?{n:1,o:'fizz:'+id,q:1,h:36}:null;
  if(k==='loom')return id==='wool'?{n:1,o:'cloth',q:1,h:4}:null;
  if(k==='press')return id==='milk'?{n:1,o:'cheese',q:1,h:4}:id==='egg'?{n:1,o:'custard',q:1,h:3}:null;
  if(k==='seedm')return t.t==='crop'?{n:1,o:'s_'+id,q:2,h:1}:null;return null}
for(const[id,n,v,i]of[['apple','Honeyapple',110,['fruit','#ffb03a','#6a9a3a']],['peach','Moonpeach',165,['fruit','#ffc8d8','#8ab0e0']],['cherry','Starcherry',240,['berry','#ff4a7a','#ffe06a']]])item(id,n,'crop',v,i,'Grown on your own tree.',{eat:[Math.round(v/6),Math.round(v/4)],fruit:1});

/* ---------- charms: wear two ---------- */
const CHARM={};
for(const[id,n,i,d,e]of[['c_leaf','Leaf Ring',['ring','#6ac06a','#e8d080'],'Crops you harvest sell for 10% more.',{sell:.1}],['c_boot','Quick Laces',['boot','#e0a050','#8a5030'],'Move 10% faster.',{spd:.1}],['c_fang','Fang Pendant',['claw','#f0e8d8','#c04a4a'],'Hit 12% harder.',{atk:.12}],['c_shell','Shell Locket',['shell','#ffc0a8','#c07a68'],'Take 12% less damage.',{def:.12}],['c_star','Falling Star',['star','#ffe680','#d8a030'],'Spells are 15% stronger.',{mag:.15}],['c_clover','Pressed Clover',['leaf','#8ae06a','#3a9a4a'],'Better luck with everything.',{luck:1}],['c_moon','Moonstone',['gem','#d8d8ff','#8a8ad0'],'Magic comes back faster.',{mreg:.8}],['c_heart','Old Heartstone',['gem','#ff8a9a','#c03a5a'],'+25 health.',{hp:25}],['c_miner','Miner\'s Lamp Charm',['lamp','#ffd06a','#6a5040'],'More ore from every rock.',{ore:1}],['c_hook','Lucky Hook',['claw','#c0d0e0','#7080a0'],'Fish are easier to land.',{fish:1}],['c_ember','Ember Bead',['orb','#ff8a3a','#ffe06a'],'Your hits sometimes set foes alight.',{burn:.25}],['c_frost','Frost Bead',['orb','#a0e0ff','#ffffff'],'Your hits sometimes chill foes.',{chill:.2}],['c_thief','Magpie Pin',['feather','#4a4a60','#c0c8ff'],'Foes drop gold.',{gold:1}],['c_root','Root Bracelet',['ring','#a07040','#6ac06a'],'Tools cost less energy.',{tool:.35}],['c_mask','Vesper\'s Pin',['mask','#6a5ab0','#ffd06a'],'After a dash, your next hit is a sure critical.',{dcrit:1}],['c_sun','Sun Medal',['coin','#ffd24a','#e08a2a'],'Level up 15% faster.',{xp:.15}],['c_gloam','Night Lantern',['lamp','#8a7aff','#3a2a60'],'Heal a little with every defeat.',{leech:3}],['c_crown','Miner King\'s Crown',['crown','#ffd24a','#c04a4a'],'+10% to nearly everything.',{atk:.1,def:.1,mag:.1,spd:.05,sell:.05,luck:1}]]){CHARM[id]=e;item(id,n,'charm',300,i,d)}

/* ---------- gear ---------- */
const WEAP={sword:{n:'Sword',r:26,arc:1.25,cd:.36,m:1,kb:120,d:'Quick wide swings.'},spear:{n:'Spear',r:40,arc:.42,cd:.42,m:1.1,kb:90,d:'Long reach, narrow aim.'},hammer:{n:'Hammer',r:27,arc:1.7,cd:.74,m:2.15,kb:230,d:'Slow. Very final.'},dagger:{n:'Twin Daggers',r:20,arc:1.1,cd:.2,m:.56,kb:50,crit:.14,d:'A flurry of little cuts. Extra criticals.'},bow:{n:'Bow',r:0,arc:0,cd:.46,m:.82,kb:70,shot:1,d:'Hits from far away.'}};
const WDMG=[7,11,16,22,29,37,46,57],TIER=['Old','Copper','Iron','Gold','Starsteel','Guardian','Cinder','Dawn'],TCOL=['#b8a890','#e08a4a','#c8d0e0','#ffd24a','#b8a0ff','#7af0c0','#ff7a4a','#fff0a0'];
const WUP=[null,[300,{copper:3,wood:20}],[900,{iron:4,thorn:6}],[2500,{gold:4,carapace:8}],[5500,{starsteel:3,spore:10}],[9000,{starsteel:5,scale:14}],[15000,{starsteel:7,fang:16,ruby:1}],[26000,{starsteel:10,core:18,gloam:10}]];
const AUP=[null,[250,{copper:3,fiber:20}],[800,{iron:4,thorn:4}],[2200,{gold:3,carapace:10}],[5000,{starsteel:3,cloth:2}],[10000,{starsteel:5,fang:12}],[20000,{starsteel:8,core:14}]],ANAME=['Farm clothes','Copper-stitched coat','Iron mail','Gilded mail','Starsteel plate','Frostguard plate','Cinderguard plate'];
const TUP=[null,[400,{copper:4}],[1200,{iron:5}],[3500,{gold:5}],[9000,{starsteel:4}]],TOOLS={axe:['Axe','Fells trees faster. Copper and up can split heartwood stumps.'],pick:['Pickaxe','Breaks rock faster. Better picks break better ore.'],hoe:['Hoe','Tills more soil at once.'],can:['Watering can','Waters more soil at once.'],rod:['Fishing rod','Calmer fish, better odds of rare ones.']};

/* ---------- magic ---------- */
const SPELL={spark:{n:'Lantern Spark',c:'#ffe07a',mp:6,m:1.1,cd:.35,d:'A quick bolt of lantern light.'},vine:{n:'Bramble Snare',c:'#7ad05a',mp:14,m:1.3,cd:.7,d:'Roots burst up in front of you and hold foes still.'},tide:{n:'Tide Burst',c:'#5ac8ff',mp:16,m:1.4,cd:.8,d:'A ring of water throws foes back. Also waters crops around you.'},spore:{n:'Spore Cloud',c:'#c08aff',mp:18,m:.5,cd:.8,d:'A drifting cloud that keeps on hurting.'},sun:{n:'Sunbeam',c:'#ffc03a',mp:22,m:2.4,cd:.9,d:'A line of noon that goes through everything.'},frost:{n:'Frost Nova',c:'#a0e8ff',mp:24,m:1.6,cd:1,d:'Freezes everything close by.'},flame:{n:'Flame Pillars',c:'#ff7a3a',mp:28,m:1.6,cd:1,d:'Fire climbs out of the ground in a line.'},treant:{n:'Call Treant',c:'#8ad06a',mp:40,m:.8,cd:2,d:'A walking tree fights beside you for a while.'},turret:{n:'Spark Turret',c:'#ffb05a',mp:40,m:.55,cd:2,d:'A clockwork turret shoots at foes for a while.'},night:{n:'Nightfall',c:'#8a7aff',mp:45,m:3.2,cd:1.6,d:'Pulls foes into a small, polite piece of the dark.'}};

/* ---------- talents ---------- three routes, one point a level */
const TAL=[['The Green Path','grow',[['g1','Green Thumb',3,'Crops sell for 8% more.'],['g2','Rain Friend',2,'Watering and tilling cover more ground.'],['g3','Quick Roots',3,'Crops have a 7% chance each night to grow twice.'],['g4','Animal Heart',2,'Animals have a 20% chance to give double.'],['g5','Keen Eyes',3,'20% chance to pick double when foraging.'],['g6','Golden Harvest',1,'One harvest in eight gives three.']]],
['The Blade Path','fight',[['b1','Sharp',5,'Hit 6% harder.'],['b2','Sturdy',5,'+10 health.'],['b3','Keen Edge',3,'+6% chance of a critical hit.'],['b4','Second Wind',2,'Heal 2 when you defeat something.'],['b5','Dash Strike',1,'Dashing through foes hurts them.'],['b6','Not Today',1,'Once a day, survive a blow that would have beaten you.']]],
['The Star Path','magic',[['s1','Deep Well',5,'+10 magic.'],['s2','Bright Mind',5,'Spells are 8% stronger.'],['s3','Flow',3,'Magic comes back faster.'],['s4','Echo',2,'15% chance a spell costs nothing.'],['s5','Lucky Star',3,'Foes drop more, and rarer.'],['s6','Starfall',1,'Critical hits call down a star.']]]];

/* ---------- animals ---------- */
const ANIM={hen:{n:'Puffhen',b:'coop',p:600,o:'egg',e:1,lv:1,d:'Lays a bouncy egg every day.'},duck:{n:'Bogduck',b:'coop',p:1400,o:'feather',e:2,lv:2,d:'Leaves lovely feathers every other day.'},fox:{n:'Emberfox',b:'coop',p:4500,o:'ember',e:2,lv:3,d:'Sheds warm tufts every other day.'},woolimp:{n:'Woolimp',b:'barn',p:1600,o:'wool',e:2,lv:1,d:'Gives wool every other day.'},cow:{n:'Mooncow',b:'barn',p:2400,o:'milk',e:1,lv:1,d:'Gives glowing milk every day.'},snout:{n:'Trufflesnout',b:'barn',p:5200,o:'glowcap',e:1,lv:3,d:'Finds something glowing every day.'}};

/* ---------- town projects ---------- each level: [gold, things, what you get] */
const PROJ={bridge:{n:'Whisperwood Bridge',w:'farm',L:[[0,{wood:30,stone:20},'Opens the way into the Whisperwood.']],when:'bridge'},
house:{n:'Your farmhouse',w:'farm',L:[[1500,{wood:120,stone:40},'A bigger room, and a kitchen to cook in.'],[6000,{wood:200,hard:15,iron:4},'A second room, and you wake with a full heart every day.'],[20000,{hard:50,gold:6,cloth:3},'A grand house. Resting fills more energy than you have.']]},
coop:{n:'Coop',w:'farm',L:[[800,{wood:80,stone:30},'Room for 4 small animals.'],[3500,{wood:150,stone:80,copper:4},'Room for 8, and bogducks.'],[9000,{hard:25,gold:3},'Room for 12, and emberfoxes.']],when:'ch2'},
barn:{n:'Barn',w:'farm',L:[[1200,{wood:120,stone:60},'Room for 4 big animals.'],[5000,{wood:200,stone:120,iron:4},'Room for 8.'],[12000,{hard:35,gold:4},'Room for 12, and trufflesnouts.']],when:'ch2'},
green:{n:'Greenhouse',w:'farm',L:[[12000,{wood:200,drift:10,iron:8,gold:2},'Grow anything in any season.']],when:'ch3'},
stable:{n:'Stable',w:'farm',L:[[4000,{wood:150,hard:10,iron:3},'A gladestag of your own to ride.']],when:'ch3'},
docks:{n:'Silverfin Docks',w:'farm',L:[[600,{wood:80,copper:2,fiber:20},'Opens the way to the Silverfin Coast.']],when:'docks'},
store:{n:'Juniper\'s Store',w:'town',L:[[1000,{wood:100,stone:50},'More seeds, saplings and supplies.'],[7000,{hard:20,iron:5,cloth:1},'Rare seeds, and everything is 10% cheaper.']],when:'ch2'},
forge:{n:'Bram\'s Forge',w:'town',L:[[2000,{stone:150,copper:5,coal:15},'Forge up to Guardian grade.'],[9000,{stone:250,gold:5,coal:40},'Forge anything there is.']],when:'ch2'},
inn:{n:'The Snug Lantern Inn',w:'town',L:[[1800,{wood:120,stone:60,copper:3},'Hot meals every day, and a free supper once a day.'],[8000,{hard:20,cloth:2,gold:2},'Everyone gathers at night. Friendships grow faster.']],when:'ch2'},
archive:{n:'The Lantern Archive',w:'town',L:[[3000,{wood:150,stone:120,iron:4},'Sable can read the old books. Bring her finds for better rewards.'],[10000,{hard:30,gold:4,drift:6},'Star charts: temples show their treasure rooms, and digging finds more.']],when:'ch3'},
plaza:{n:'Lantern Plaza',w:'town',L:[[1500,{stone:120,moonbell:3},'Flowers around the tree. Luck is a little better, always.'],[6000,{stone:200,sunbloom:3,copper:6},'A fountain. Everyone in town walks with a spring in their step.'],[18000,{gold:6,rose:3,emberbloom:1},'The plaza as Nana remembered it. Experience comes 15% faster.']],when:'ch2'},
hall:{n:'The Hall',w:'town',L:[[3500,{stone:150,hard:10,iron:4},'A home for the friends you chose.'],[11000,{hard:30,gold:5,spore:10},'Their best secrets.']],when:'side'},
obser:{n:'Star Tower',w:'town',L:[[14000,{stone:300,gold:5,diamond:1},'Wish on a star each evening for a blessing tomorrow.']],when:'ch5'},
wall:{n:'Lantern Wall',w:'town',L:[[5000,{stone:300,iron:8,coal:20},'Ready for the Long Night.'],[12000,{stone:400,gold:6,ember:4},'Lanterns that shoot back.']],when:'ch7'}};
const RANKS=['A Fading Town','A Stirring Town','A Mending Town','A Bright Town','A Shining Town','The Lantern of the World'];

/* ---------- places ---------- */
const BIO={wood:{n:'Whisperwood',lv:1,s:'The trees are talking about you',foes:['sprout','hog','moth'],boss:'bramble',mus:1,col:'#5fae5a'},coast:{n:'Silverfin Coast',lv:2,s:'Salt, silver and something in the wreck',foes:['crab','jelly','gull'],boss:'capt',mus:5,col:'#f0dca0'},gloom:{n:'Gloomcap Hollow',lv:3,s:'Mind the glowing ones',foes:['capling','bat','snail'],boss:'morel',mus:3,col:'#6a58a8'},dune:{n:'Sunglass Dunes',lv:4,s:'Lightning made this sand sing',foes:['skip','mage','scarab'],boss:'sirocco',mus:4,col:'#f0c070'},frost:{n:'Frostfern Peaks',lv:5,s:'Even the echoes shiver',foes:['icicle','snowl','rime'],boss:'pale',mus:6,col:'#e8f4ff'},cinder:{n:'Cinder Crown',lv:6,s:'The mountain is awake',foes:['pup','magmite','ash'],boss:'slag',mus:9,col:'#6a4048'},root:{n:'The Night Root',lv:7,s:'Where the tree keeps what it took',foes:['shade','eye','knight'],boss:'gloam',mus:8,col:'#3a3068'}};
const BOSSN={bramble:'Bramblehorn',capt:'Captain Carapace',morel:'Mother Morel',sirocco:'Sirocco',pale:'The Pale Moth',slag:'Grandfather Slag',gloam:'The Gloam',rumble:'Rumblegut',queen:'The Clockwork Queen',first:'The First Night'};

/* ---------- foes ---------- [behaviour, health x, damage x, speed, size, colour, drop, name] */
const FOE={sprout:['hop',.9,.9,60,6,'#7ac05a','thorn','Sproutling'],hog:['charge',1.5,1.2,46,7,'#8a6a4a','thorn','Thornhog'],moth:['shoot',.7,.8,44,6,'#b0a0d8','thorn','Hexmoth'],
crab:['chase',1.3,1,52,7,'#ff7a5a','carapace','Snapcrab'],jelly:['shoot',.9,.9,30,6,'#8ad8ff','carapace','Bubblejelly'],gull:['swoop',.8,1.1,80,6,'#f0f0f8','carapace','Gull Rogue'],
capling:['boom',.8,1.6,64,6,'#d070c0','spore','Capling'],bat:['swoop',.7,.9,90,6,'#6a5a98','spore','Sporebat'],snail:['shoot',1.7,1,18,7,'#6ae0c8','spore','Glowsnail'],
skip:['hop',1.1,1,76,6,'#f0c860','scale','Sandskipper'],mage:['cast',.9,1.1,36,6,'#c08a5a','scale','Dust Mage'],scarab:['charge',1.6,1.3,52,7,'#3aa0a8','scale','Glass Scarab'],
icicle:['chase',1.1,1.1,66,6,'#a8e0ff','fang','Icicling'],snowl:['swoop',1,1.2,86,7,'#ffffff','fang','Snowl'],rime:['cast',1,1.1,34,6,'#7ab0e8','fang','Rime Witch'],
pup:['charge',1,1.2,64,6,'#ff7a3a','core','Emberpup'],magmite:['hop',1.6,1.2,56,7,'#e04a2a','core','Magmite'],ash:['shoot',.9,1.1,54,6,'#8a7a88','core','Ashwing'],
shade:['chase',1.1,1.2,74,6,'#5a4a98','gloam','Shade'],eye:['cast',1,1.2,40,7,'#a08aff','gloam','Gloom Eye'],knight:['slam',2.2,1.5,42,8,'#3a3468','gloam','Night Knight'],
mite:['chase',1,.9,58,6,'#a09080','gel','Rockmite'],bug:['charge',1.4,1.1,50,7,'#c88a4a','gel','Orebug'],lbat:['swoop',.7,.9,88,6,'#ffc86a','gel','Lantern Bat'],gling:['chase',.7,.8,56,5,'#4a4478','gel','Gloamling']};
const FHP=[0,16,30,50,78,112,155,210,260],FDM=[0,6,9,12,16,20,25,31,36],FXP=[0,7,13,22,34,50,70,95,115];
const BHP=[0,460,1000,1700,2700,4100,5900,9400,12000];

/* ---------- the townsfolk ---------- look: skin, hair colour, hair style, coat, extra */
const NPC={thistle:{n:'Mayor Thistle',look:['#d8a47c','#e8e4ee','bun','#7a4a98','glasses'],love:['rose','jampie','honey'],like:['flower','good'],at:[['town',27,20],['town',24,15],['town',37,30]]},
bram:{n:'Bram',look:['#b87a50','#5a3a28','beard','#8a4a38',''],love:['jampie','pumpkinpie','ruby'],like:['mat','food'],at:[['town',42,18],['town',42,18],['town',36,32]]},
juniper:{n:'Juniper',look:['#8a5a3c','#2c2030','curly','#4a9a6a',''],love:['moonbell','cloth','tart'],like:['flower','crop'],at:[['town',15,18],['town',15,18],['town',23,31]]},
pike:{n:'Old Pike',look:['#e0b088','#c8c8d0','beard','#3a6a98','cap'],love:['nighteel','coffee','moonray'],like:['fish'],at:[['town',34,38],['coast',20,16],['town',38,32]]},
marigold:{n:'Marigold',look:['#f0c8a0','#e08a3a','long','#e0b04a','apron'],love:['pepper','cheese','sunbloom'],like:['crop','good'],at:[['town',35,30],['town',35,30],['town',35,30]]},
fern:{n:'Fern',look:['#b87a50','#5a9a5a','long','#4a7a4a','leaf'],love:['fern','emer','glowcap'],like:['forage','flower'],at:[['town',10,30],['wood',24,30],['town',12,33]]},
tock:{n:'Professor Tock',look:['#f6d3b0','#d8583f','spiky','#6a6a8a','goggles'],love:['a_gear','topaz','coffee'],like:['mat','gem'],at:[['town',48,31],['town',46,26],['town',48,31]]},
nim:{n:'Nim',look:['#8a5a3c','#3a2a28','short','#e0705a','kid'],love:['icecream','geode','star'],like:['forage','art'],at:[['town',22,24],['town',30,34],['town',20,14]]},
sable:{n:'Sable',look:['#5f3b2a','#d8d0e8','bob','#3a4a78','glasses'],love:['tart','a_letter','ameth'],like:['art','gem'],at:[['town',22,10],['town',22,10],['town',34,31]]},
rook:{n:'Rook',look:['#d8a47c','#2c2030','mohawk','#8a3a3a','armor'],love:['chili','fang','scale'],like:['food','mat'],at:[['town',47,20],['town',28,37],['town',37,33]]},
dot:{n:'Dot',look:['#f6d3b0','#f0d080','pony','#5a8ac8','overalls'],love:['wool','cornbread','peach'],like:['crop','good'],at:[['town',9,20],['town',9,22],['town',33,33]]},
vesper:{n:'Vesper',look:['#c8c0e0','#3a3060','hood','#3a3468','mask'],love:['truffle','nightbud','moonbell'],like:['forage','gem'],at:[['town',50,40],['town',50,40],['town',26,22]],when:'vesper'}};
const NIDS=Object.keys(NPC);
const XPL=l=>Math.round(36*l**1.55);
