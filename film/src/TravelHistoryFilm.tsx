import React from "react";
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from "remotion";

type Scene = {duration:number;kicker:string;title:string;subtitle:string;caption:string;kind:string;accent:string};
const scenes:Scene[]=[
 {duration:180,kicker:"A HUMAN STORY · 01",title:"Before there were holidays,\nthere were journeys.",subtitle:"The story of travel begins with us.",caption:"THE FIRST JOURNEYS",kind:"dawn",accent:"#e6a879"},
 {duration:210,kicker:"THE FIRST JOURNEYS · 02",title:"Across changing lands,\nwe searched for a place to belong.",subtitle:"Movement shaped the human story.",caption:"MIGRATION · BELONGING · DISCOVERY",kind:"migration",accent:"#e6a879"},
 {duration:210,kicker:"ANCIENT CONNECTIONS · 03",title:"Rivers, roads and cities\nbrought distant worlds closer.",subtitle:"Trade carried ideas as well as goods.",caption:"ANCIENT CITIES & TRADE",kind:"ancient",accent:"#d9b36c"},
 {duration:210,kicker:"JOURNEYS OF FAITH · 04",title:"Some journeys followed faith.\nOthers carried traditions.",subtitle:"Paths of meaning crossed generations.",caption:"PILGRIMAGE & CULTURE",kind:"pilgrimage",accent:"#e6a879"},
 {duration:210,kicker:"ROADS OF EXCHANGE · 05",title:"Across deserts and seas,\nnetworks connected worlds.",subtitle:"Caravans, ports and shared knowledge.",caption:"THE SILK ROADS & INDIAN OCEAN",kind:"silk",accent:"#d9b36c"},
 {duration:210,kicker:"ACROSS THE OCEANS · 06",title:"The sea became a highway.\nIts legacy was complex.",subtitle:"Connection, exchange, empire and change.",caption:"OCEAN CROSSINGS",kind:"ocean",accent:"#8db8c5"},
 {duration:210,kicker:"THE AGE OF RAIL · 07",title:"Steam and steel\nchanged the rhythm of travel.",subtitle:"New networks reshaped distance.",caption:"RAILWAYS & THE MODERN JOURNEY",kind:"rail",accent:"#d9b36c"},
 {duration:210,kicker:"A WORLD TAKING FLIGHT · 08",title:"Then the sky opened\nnew ways to see the world.",subtitle:"Flight brought faraway places within reach.",caption:"THE AGE OF AVIATION",kind:"flight",accent:"#8db8c5"},
 {duration:240,kicker:"TRAVEL TODAY · 09",title:"We travel to feel, to learn,\nand to reconnect.",subtitle:"Every encounter changes the way we see.",caption:"PEOPLE · PLACES · PERSPECTIVES",kind:"today",accent:"#e6a879"},
 {duration:360,kicker:"HAPPY HOLIDAYS ASIA · 10",title:"The journey continues.\nWhere will your story take you?",subtitle:"Find a place. Meet a story. Make it yours.",caption:"EXPLORE JOURNEYS · HAPPY HOLIDAYS ASIA",kind:"final",accent:"#f0b28f"}
];
const palette={bg:"#11151b",cream:"#f3eee5",muted:"#b9b5ad",line:"#ffffff24"};
const MapLines:React.FC<{frame:number;accent:string}> = ({frame,accent}) => <svg viewBox="0 0 1200 650" style={{position:"absolute",width:"100%",height:"100%",opacity:.75}}><defs><linearGradient id="route" x1="0" x2="1"><stop stopColor={accent} stopOpacity="0"/><stop offset=".5" stopColor={accent}/><stop offset="1" stopColor={accent} stopOpacity="0"/></linearGradient></defs>{Array.from({length:8},(_,i)=><path key={i} d={`M ${80+i*100} ${120+(i%3)*90} Q ${350+i*35} ${30+((i+1)%4)*110} ${560+i*65} ${240+(i%4)*60} T ${1120-i*35} ${120+(i%5)*75}`} fill="none" stroke="url(#route)" strokeWidth={i===0?3:1} strokeDasharray={i===0?"10 12":"3 13"} strokeDashoffset={-frame*(i+1)*.7}/>)}</svg>;
const Art:React.FC<{kind:string;frame:number;accent:string}> = ({kind,frame,accent}) => {
 const drift=(frame%240)/240;
 if(kind==="dawn"||kind==="migration"||kind==="final") return <svg viewBox="0 0 1920 1080" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}><defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#222b38"/><stop offset=".62" stopColor="#a46d60"/><stop offset="1" stopColor="#e0ad7f"/></linearGradient><linearGradient id="land" x2="0" y2="1"><stop stopColor="#6c5752"/><stop offset="1" stopColor="#171c24"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#sky)"/><circle cx={1420-drift*140} cy="390" r="150" fill={accent} opacity=".78"/><path d="M0 710 Q260 560 520 710 T1050 680 T1920 690 V1080 H0Z" fill="#3e4147"/><path d="M0 850 Q300 680 650 860 T1300 820 T1920 850 V1080 H0Z" fill="url(#land)"/><path d="M0 930 Q360 800 780 930 T1500 900 T1920 930 V1080 H0Z" fill="#11151b"/>{[0,1,2,3,4].map((n)=><g key={n} transform={`translate(${450+n*145+Math.sin(frame/30+n)*8},${690+n%2*40})`} fill="#171a20"><circle cy="-45" r="14"/><path d="M-13 -25 L13 -25 L20 55 L-20 55Z"/></g>)}</svg>;
 return <AbsoluteFill style={{background:kind==="ocean"?"linear-gradient(180deg,#182b3c,#456c78 58%,#111b27)":kind==="today"?"linear-gradient(130deg,#202c31,#775f53 55%,#17232b)":"linear-gradient(145deg,#202936,#38404a 55%,#131a22)"}}>
  <MapLines frame={frame} accent={accent}/>
  {kind==="ancient"&&<svg viewBox="0 0 1920 1080" style={{position:"absolute",width:"100%",height:"100%"}}><g fill="none" stroke={accent} strokeWidth="9" opacity=".72"><path d="M500 800V420L960 180L1420 420V800M620 800V480H1300V800M760 800V500M960 800V500M1160 800V500"/><path d="M450 820H1470"/></g><path d="M250 880H1660" stroke="#f3eee5" strokeOpacity=".2" strokeWidth="2"/></svg>}
  {kind==="pilgrimage"&&<svg viewBox="0 0 1920 1080" style={{position:"absolute",width:"100%",height:"100%"}}><path d="M960 920V300M960 300L820 470M960 300L1100 470M960 400L800 610M960 400L1120 610" stroke={accent} strokeWidth="5" fill="none"/>{[0,1,2,3,4].map(i=><path key={i} d={`M${600+i*150} 950 Q960 ${500-i*24} ${1320-i*150} 950`} fill="none" stroke="#f3eee5" strokeOpacity=".3" strokeWidth="2"/>)}</svg>}
  {kind==="silk"&&<><MapLines frame={frame*1.5} accent={accent}/><div style={{position:"absolute",left:"18%",top:"45%",fontSize:150,opacity:.2}}>✦</div><div style={{position:"absolute",right:"20%",top:"25%",fontSize:110,opacity:.18}}>✧</div></>}
  {kind==="ocean"&&<svg viewBox="0 0 1920 1080" style={{position:"absolute",width:"100%",height:"100%"}}>{[0,1,2,3,4,5,6].map(i=><path key={i} d={`M0 ${580+i*65} Q480 ${500+i*65+Math.sin(frame/20+i)*22} 960 ${580+i*65} T1920 ${580+i*65}`} stroke="#c6e0df" strokeOpacity=".4" strokeWidth="3" fill="none"/>) }<path d="M760 550L1160 550L1080 650H840Z" fill="#1a202a"/><path d="M950 250V545L730 545Z" fill="#ead9bd" opacity=".8"/><path d="M970 300V545L1160 545Z" fill="#d0b28b" opacity=".7"/></svg>}
  {kind==="rail"&&<svg viewBox="0 0 1920 1080" style={{position:"absolute",width:"100%",height:"100%"}}><path d="M-100 900L2020 500M-100 1000L2020 600" stroke={accent} strokeWidth="9"/>{Array.from({length:22},(_,i)=><path key={i} d={`M${i*100-100} ${900-i*19}l40 100`} stroke="#f3eee5" strokeOpacity=".45" strokeWidth="5"/>)}<rect x={700+drift*300} y="490" width="440" height="230" rx="24" fill="#171e28" stroke={accent} strokeWidth="8"/><rect x={760+drift*300} y="535" width="110" height="70" fill="#b6c6c4"/><rect x={900+drift*300} y="535" width="110" height="70" fill="#b6c6c4"/></svg>}
  {kind==="flight"&&<svg viewBox="0 0 1920 1080" style={{position:"absolute",width:"100%",height:"100%"}}><path d={`M${300+drift*850} 450l300 -30 240 -190 80 5 -120 190 300 75 -25 45 -350 -30 -150 190 -55 -5 70 -200 -270 -10Z`} fill="#e7e0d5" opacity=".85"/><MapLines frame={frame} accent={accent}/></svg>}
  {kind==="today"&&<><MapLines frame={frame} accent={accent}/>{["✦","✧","◌","✦","◇"].map((v,i)=><div key={i} style={{position:"absolute",left:`${18+i*16}%`,top:`${25+(i%3)*19}%`,fontSize:100+i%2*35,color:accent,opacity:.5}}>{v}</div>)}</>}
 </AbsoluteFill>;
};
const Scene:React.FC<{scene:Scene;index:number;start:number}> = ({scene,index,start})=>{
 const frame=useCurrentFrame()-start; const {fps}=useVideoConfig();
 const progress=interpolate(frame,[0,24,scene.duration-24,scene.duration],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const lift=interpolate(frame,[0,scene.duration],[38,-20]);
 const title=scene.title.split("\\n");
 return <AbsoluteFill style={{background:palette.bg,color:palette.cream,opacity:progress}}>
  <Art kind={scene.kind} frame={frame} accent={scene.accent}/>
  <AbsoluteFill style={{background:"linear-gradient(90deg,rgba(9,13,19,.88) 0%,rgba(9,13,19,.56) 48%,rgba(9,13,19,.04) 100%),linear-gradient(0deg,rgba(9,13,19,.72),transparent 42%)"}}/>
  <div style={{position:"absolute",left:150,top:145,maxWidth:1160,transform:`translateY(${lift}px)`}}>
   <div style={{fontFamily:"Arial,sans-serif",fontSize:19,letterSpacing:7,fontWeight:700,color:scene.accent,marginBottom:34}}>{scene.kicker}</div>
   <div style={{fontFamily:"Georgia,serif",fontSize:index===9?92:88,lineHeight:1.12,letterSpacing:-2,fontWeight:400,whiteSpace:"pre-line",textShadow:"0 8px 50px #0008"}}>{scene.title}</div>
   <div style={{fontFamily:"Arial,sans-serif",fontSize:27,color:"#eee9e1",marginTop:35,letterSpacing:1}}>{scene.subtitle}</div>
  </div>
  <div style={{position:"absolute",left:150,bottom:92,fontFamily:"Arial,sans-serif",fontSize:15,letterSpacing:5,color:"#e9dfd0"}}>{scene.caption}</div>
  <div style={{position:"absolute",right:145,bottom:88,fontFamily:"Arial,sans-serif",fontSize:15,letterSpacing:4,color:"#e9dfd0"}}>{String(index+1).padStart(2,"0")} / 10</div>
  <div style={{position:"absolute",left:0,bottom:0,height:5,width:`${Math.min(100,((start+frame)/2250)*100)}%`,background:scene.accent}}/>
 </AbsoluteFill>;
};
export const TravelHistoryFilm:React.FC=()=>{
 let start=0; const sequences=scenes.map((scene,index)=>{const current={scene,index,start};start+=scene.duration;return current;});
 return <AbsoluteFill style={{background:palette.bg}}>{sequences.map(({scene,index,start})=><Sequence key={index} from={start} durationInFrames={scene.duration}><Scene scene={scene} index={index} start={start}/></Sequence>)}</AbsoluteFill>;
};