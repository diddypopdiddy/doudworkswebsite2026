(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const svg = (d, box, cls) => '<svg aria-hidden="true" focusable="false" class="'+cls+'" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+d+'</svg>';
  const group = (x,y,d) => '<g transform="translate('+x+' '+y+')">'+d+'</g>';
  const many = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join("");
  const rect = (x,y,w,h,c,r=1) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  const circle = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const path = (d,c,w=1) => '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
  const accent = "var(--accent)", coal="#101314", iron="#343938", white="#e4e2d8";
  function frame(x,y,w,h,c=coal){
    return rect(x,y+1,w,h,"#ffffff42",4) + rect(x,y,w,h,"#060909",4) + rect(x+2,y+2,w-4,h-4,c,2);
  }
  function rubber(x,y,w,h,fill,drop=3){
    return rect(x,y+1,w,h,"#0009",3)+rect(x,y,w,h,fill,3)+rect(x,y+h-drop,w,drop,"#0003",2)+rect(x+1,y+1,w-2,1.3,"#fff4");
  }
  function knob(x,y,r,angle,tip=white){
    return group(x,y,circle(0,1,r+1,"#080a0a")+circle(0,-1,r,"#7b817f")+circle(0,0,r,"#252829")+
      circle(0,-.35,r*.8,"#404544")+'<g transform="rotate('+angle+')">'+path("M0 -"+r+" V-"+r*.39,tip,2)+'</g>');
  }
  function wave(x,y,width,h,c,phase=0){
    return many(Math.floor(width/2.5),i=>{
      const t = i+phase;
      const amp = (0.48 + 0.48*Math.sin(t*.34) + 0.04*Math.cos(t*.88)) * (0.60+0.35*Math.sin(13*t)+0.05*Math.sin(3*t));
      const a = Math.max(1.2,h*amp);
      return rect(x+2.5*i,Math.round((y-a)*10)/10,1.7,Math.round(a*19)/10,c,.5);
    });
  }
  function pads(){
    return frame(0,0,110,102)+many(16,i=>{
      const x=5+i%4*25.6,y=4+Math.floor(i/4)*23.6;
      return rubber(x,y,23,21,[0,5,8,11,14].includes(i)?accent:["#cecac0","#aaa9a3","#b8b7b0","#dfdcd2"][i%4]);
    });
  }
  function chop(small){
    if(small) return group(9,4,pads())+group(141,26,knob(0,0,14,35,accent)+knob(0,35,14,-45)+rubber(-12,56,24,19,accent));
    return frame(5,6,229,63,"#192321")+wave(13,39,216,25,"#cfebcb")+
      many(8,i=>path("M"+(12+i*27)+" 10 v53",i===4?accent:"#65706b",i===4?2:1))+
      rect(120,10,26,53,"#ff794c33",0)+rect(118,9,6,5,accent)+
      many(8,i=>rubber(6+i*24,79,19,20,i===4?accent:"#515654"))+knob(218,89,14,23,accent)+group(261,4,pads());
  }
  function platter(x,y,r,pointer,light){
    return group(x,y,'<g transform="scale('+r/48+')">'+circle(0,1,49,"#060909")+circle(0,0,47,"#92938e")+circle(0,0,45,"#15191a")+
      many(64,i=>'<g transform="rotate('+i*5.625+')">'+rect(-.8,-43,1.6,i%4===0?6:3,i%4===0?white:"#8d9692",.5)+'</g>')+
      circle(0,0,35,"#363b3b")+circle(0,0,34,"#181c1e")+circle(0,0,31,"#343839")+circle(0,0,30,"#151819")+
      '<g transform="rotate('+pointer+')">'+rect(-1.7,-34,3.4,15,light,1.5)+'</g>'+circle(0,0,19,light)+circle(0,0,16,iron)+
      circle(0,0,13,"#1a2020")+circle(0,0,4,"#686e6c")+circle(0,0,2,coal)+'</g>');
  }
  function fader(x,y,h,v){
    return group(x,y,many(7,i=>path("M-9 "+(i*(h-4)/6+2)+" h18","#848c89",.9))+
      rect(-3,0,6,h,"#121616",3)+rubber(-10,v-6,20,12,"#b9bab4")+rect(-9,v-1,18,1.6,coal));
  }
  function mixer(small){
    if(small) return platter(38,51,36,27,accent)+platter(132,51,36,-17,white)+
      fader(85,18,62,32)+rect(20,98,130,4,coal,2)+rubber(73,91,22,16,accent);
    return platter(57,55,48,38,accent)+platter(323,55,48,-18,white)+
      group(133,0,many(4,i=>knob(15+i*28,16,10,[26,-22,-41,48][i],i<2?accent:white)+fader(15+i*28,33,47,[18,32,40,23][i]))+
      rect(7,94,100,5,coal,2)+rubber(45,87,20,18,white)+rect(54,88,2,15,iron))+
      [113,258].map((x,j)=>many(11,i=>rect(x,90-i*7,9,4,i>9-j*3?"#505652":i>=8?"#ffc867":accent))).join("");
  }
  function keys(small){
    const x=small?3:72, w=small?163:302, count=small?8:15, step=(w-8)/count;
    let d = frame(x,18,w,81)+many(count,i=>rubber(x+4+i*step,21,step-1.45,72,[0,2,4,9,11].includes(i)?accent:white,6))+
      many(count-1,i=> [2,6].includes(i%7)?"":rubber(x-2+(i+1)*step,20,step*.66,44,"#282c2c",5));
    if(!small) d+=knob(33,32,21,-32,accent)+frame(8,64,51,34)+many(6,i=>rect(13+i*7,68,5,26,i===2?accent:"#474e4a"));
    return d;
  }
  function mic(x,y,c){
    return group(x,y,rect(-14,-27,28,43,c,14)+many(5,i=>path("M-14 "+(i*6-15)+" h9 m10 0 h9","#212827",2.6))+
      path("M-21 -3 V3 A21 21 0 0 0 21 3 V-3 M0 24 V33 M-12 33 H12",c,4));
  }
  function pianoRoll(x,w){
    return group(x,0,frame(0,7,w,96,"#1a2020")+many(6,i=>rect(4,14+i*14,w-8,1,"#414645"))+
      many(4,i=>rect(3+i*(w-6)/4,10,1,90,"#454b49"))+
      many(8,i=>rect(Math.round((w-10)/8*i+5),[72,58,30,44,44,58,72,16][i],Math.round((w-10)/8)-1,11,i===4?white:accent,1.5)));
  }
  function voice(small){
    if(small) return frame(3,10,164,90,"#172021")+mic(36,51,accent)+wave(65,56,98,36,white,11);
    return frame(5,7,185,96,"#182120")+mic(41,51,accent)+wave(75,56,112,39,white,16)+
      path("M199 55 h21 m-9 -9 9 9-9 9",white,3)+pianoRoll(230,144);
  }
  function art(id){
    let draw = new Map([["chop-deck",chop],["stem-deck",mixer],["band-practice",keys],["voice-takes",voice]]).get(id);
    if(!draw) draw = small => pianoRoll(5,small?160:370);
    return svg(draw(false),"0 0 380 110","full")+svg(draw(true),"0 0 170 110","compact");
  }
  function target(value,localOnly=false){
    if(typeof value!=="string" || !value.trim() || /^\s*#/.test(value))return null;
    try {
      const u = new URL(value,document.baseURI);
      if (u.username || u.password || u.href===location.href) return null;
      if (u.origin!==location.origin && (localOnly || u.protocol!=="https:")) return null;
      if (u.protocol!=="http:" && u.protocol!=="https:" && !(u.protocol==="file:" && location.protocol==="file:"))return null;
      return u.href;
    } catch {return null;}
  }
  function node(tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text)el.textContent=text;
    return el;
  }
  const rack = $("rack");
  const config = Array.isArray(window.BATTER_TOOLS)?window.BATTER_TOOLS:[];
  const seen=new Set();
  for (const item of config){
    if(!item || typeof item.name!=="string" || !item.name.trim() || typeof item.id!=="string" || !/^[a-z0-9-]+$/.test(item.id) || seen.has(item.id))continue;
    seen.add(item.id);
    const url = target(item.url);
    const row = node(url?"a":"div","module");
    row.dataset.module=item.id;
    if (url) row.href=url;
    else {row.setAttribute("role","link"); row.setAttribute("aria-disabled","true");}
    const label=node("span","module-label");
    label.append(node("span","module-name",item.name));
    if(item.action)label.append(node("span","module-role",item.action));
    const preview=node("span","preview");
    preview.setAttribute("aria-hidden","true");
    preview.innerHTML=art(item.id);
    const status=typeof item.availability==="string"?item.availability.trim():"";
    const launch=node("span",url&&!status?"key":"status");
    if(!url || status) launch.textContent=status||"Offline";
    else {
      launch.setAttribute("aria-hidden","true");
      launch.innerHTML=svg(path("M3 13h24M17 3l10 10-10 10","currentColor",3),"0 0 30 26","arrow");
    }
    row.append(node("span","ear"),label,preview,launch,node("span","ear"));
    rack.append(row);
  }
  if(!rack.children.length) rack.append(node("span","status","Rack unavailable"));
  const back=target(window.BATTER_BACK,true);
  if(back){$("back").href=back;$("back").hidden=false;}
  rack.addEventListener("keydown",e=>{
    if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const links = [...rack.querySelectorAll("a[href]")];
    const current=links.indexOf(e.target);
    if(current===-1) return;
    const next={ArrowUp:current-1,ArrowDown:current+1,Home:0,End:links.length-1}[e.key];
    if(Number.isInteger(next) && links[next]){e.preventDefault();links[next].focus();}
  });
})();
