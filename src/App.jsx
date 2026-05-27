import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

/* ─── DESIGN TOKENS ─── */
const C = {
  bg:"#E8ECF8", bg2:"#F1F4FB",
  primary:"#6C63FF", primarySoft:"#EFEDFF", primaryDeep:"#5048E5",
  card:"#FFFFFF", border:"#E4E7F1", borderSoft:"#EEF0F7",
  ink:"#0E1330", ink2:"#2A2F4A", muted:"#6B7088", muted2:"#9094A8",
  green:"#2BB573", greenSoft:"#E2F5EC",
  amber:"#E89B2B", amberSoft:"#FCEFD8",
  blue:"#4A8FE7", blueSoft:"#E1EDFB",
  red:"#E14B4B", redSoft:"#FBE3E3",
};

const STAGE_META = {
  Saved:     { color:"#8A8FA8", bgSoft:"#F1F1F6", text:"#5C6079" },
  Applied:   { color:"#4A8FE7", bgSoft:"#E1EDFB", text:"#4A8FE7" },
  Interview: { color:"#6C63FF", bgSoft:"#EFEDFF", text:"#6C63FF" },
  Offer:     { color:"#2BB573", bgSoft:"#E2F5EC", text:"#2BB573" },
  Rejected:  { color:"#E14B4B", bgSoft:"#FBE3E3", text:"#E14B4B" },
};
const STATUS_ORDER = ["Saved","Applied","Interview","Offer","Rejected"];
const WEEK_BARS = [{l:"W18",v:1},{l:"W19",v:2},{l:"W20",v:3},{l:"W21",v:1},{l:"W22",v:2},{l:"W23",v:1}];

/* ─── SEED DATA ─── */
const SEED_APPS = [
  {id:1,company:"Adobe",  role:"UX Design Intern",      status:"Saved",    appliedOn:null,     followBy:"May 18", interviewDate:null,    source:"Company Site",appLink:"",jobDesc:"",notes:"",deadline:"May 18",lastUpdated:"May 1, 2025"},
  {id:2,company:"Notion", role:"Product Design Intern", status:"Applied",  appliedOn:"Apr 20", followBy:"May 5",  interviewDate:null,    source:"Company Site",appLink:"",jobDesc:"",notes:"Applied with portfolio link.",deadline:null,lastUpdated:"Apr 20, 2025"},
  {id:3,company:"Google", role:"UX Research Intern",    status:"Interview",appliedOn:null,     followBy:null,     interviewDate:"May 12",source:"LinkedIn",    appLink:"",jobDesc:"",notes:"Prepare case study.",deadline:null,lastUpdated:"May 2, 2025"},
  {id:4,company:"Spotify",role:"Product Design Intern", status:"Applied",  appliedOn:"Apr 28", followBy:"May 10", interviewDate:"May 12",source:"Company Site",appLink:"https://spotify.com/careers",jobDesc:"As a Product Design Intern, you'll collaborate with cross-functional teams to create intuitive and engaging experiences for millions of Spotify users worldwide.",notes:"Really excited about Spotify's mission and design culture.\n\nHighlighted relevant coursework and portfolio case study.",deadline:null,lastUpdated:"Apr 28, 2025"},
  {id:5,company:"Airbnb", role:"Product Design Intern", status:"Offer",    appliedOn:"Apr 25", followBy:null,     interviewDate:null,    source:"LinkedIn",    appLink:"",jobDesc:"",notes:"Offer received! Reviewing terms.",deadline:null,lastUpdated:"Apr 25, 2025"},
  {id:6,company:"Meta",   role:"UX Design Intern",      status:"Rejected", appliedOn:"Apr 15", followBy:null,     interviewDate:null,    source:"LinkedIn",    appLink:"",jobDesc:"",notes:"",deadline:null,lastUpdated:"Apr 15, 2025"},
];
const SEED_TASKS = [
  {id:1,title:"Follow up with Spotify by Friday",company:"Spotify",role:"Product Design Intern",due:"May 10, 2025",notes:"Send a quick check-in email to recruiter and reiterate interest in the role.",done:false,type:"calendar"},
  {id:2,title:"Prepare for Google Interview",    company:"Google", role:"UX Research Intern",   due:"May 12, 2025",notes:"Review common UX interview questions and prepare case study presentation.",done:false,type:"person"},
  {id:3,title:"Submit Apple Application",        company:"Apple",  role:"UX Design Intern",     due:"May 18, 2025",notes:"Complete the application form and upload portfolio PDF.",done:false,type:"calendar"},
  {id:4,title:"Notion Follow Up",                company:"Notion", role:"Product Design Intern",due:"Apr 25, 2025",notes:"Send follow-up email after application submission.",done:true, type:"person"},
  {id:5,title:"Research Company Culture of Airbnb",company:"Airbnb",role:"Product Design Intern",due:"Apr 20, 2025",notes:"Research Airbnb's design team culture and recent projects.",done:true,type:"person"},
];
const SEED_RESUMES = [
  {id:1,name:"UX Design Focus",    version:"v3",date:"May 10, 2025",tags:["UX","Figma","Research"],active:true},
  {id:2,name:"Product Manager Mix",version:"v2",date:"Apr 20, 2025",tags:["PM","Strategy","Roadmap"],active:false},
  {id:3,name:"General Internship", version:"v1",date:"Apr 1, 2025", tags:["General","Versatile"],active:false},
];

/* ─── localStorage ─── */
function load(key,fb){try{const v=localStorage.getItem(key);return v?JSON.parse(v):fb;}catch{return fb;}}
function save(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch{}}

/* ─── GLOBAL CSS ─── */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{font-family:'DM Sans',-apple-system,BlinkMacSystemFont,sans-serif;background:#E8ECF8;color:#0E1330;font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased}
button{font-family:inherit}
input,textarea,select{font-family:inherit}
::-webkit-scrollbar{width:6px;height:6px}
::-webkit-scrollbar-thumb{background:#D6DAE8;border-radius:8px}
::-webkit-scrollbar-track{background:transparent}
.app{display:grid;grid-template-columns:240px 1fr;height:100vh;overflow:hidden}
.main{display:flex;flex-direction:column;min-width:0;overflow:hidden}
.content{flex:1;overflow-y:auto;padding:24px 32px 40px}
.sidebar{background:#E8ECF8;padding:22px 16px;display:flex;flex-direction:column;gap:4px;border-right:1px solid #E4E7F1;height:100vh;overflow-y:auto}
.brand{display:flex;align-items:center;gap:10px;padding:4px 10px 22px}
.brand-mark{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#8A7BFF 0%,#5048E5 100%);display:grid;place-items:center;color:white;font-weight:700;font-size:18px;box-shadow:0 6px 14px rgba(108,99,255,0.32);flex-shrink:0}
.brand-name{font-weight:700;font-size:18px;letter-spacing:-0.01em;color:#0E1330}
.nav-label{font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#9094A8;padding:14px 12px 6px;font-weight:500}
.nav-item{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;color:#2A2F4A;font-weight:500;font-size:14px;text-align:left;width:100%;cursor:pointer;transition:background .15s,color .15s;border:none;background:none}
.nav-item:hover{background:rgba(255,255,255,0.6)}
.nav-item.active{background:#6C63FF;color:#fff;box-shadow:0 6px 14px rgba(108,99,255,0.28)}
.nav-badge{margin-left:auto;font-size:11px;padding:2px 8px;border-radius:999px;font-weight:600}
.nav-item.active .nav-badge{background:rgba(255,255,255,0.25);color:#fff}
.nav-item:not(.active) .nav-badge{background:#fff;color:#6B7088;border:1px solid #E4E7F1}
.sidebar-foot{margin-top:auto;padding:12px 0 0}
.upgrade-card{background:linear-gradient(160deg,#6C63FF 0%,#5048E5 100%);border-radius:14px;padding:16px;color:#fff;position:relative;overflow:hidden}
.upgrade-card::after{content:"";position:absolute;right:-20px;top:-20px;width:80px;height:80px;background:rgba(255,255,255,0.12);border-radius:50%}
.upgrade-card h4{margin:0 0 4px;font-size:14px;font-weight:600}
.upgrade-card p{margin:0 0 12px;font-size:12px;opacity:0.85;line-height:1.4}
.up-btn{background:#fff;color:#6C63FF;font-weight:600;padding:7px 14px;border-radius:8px;font-size:12px;border:none;cursor:pointer;font-family:inherit}
.topbar{height:64px;padding:0 32px;display:flex;align-items:center;gap:20px;background:#E8ECF8;border-bottom:1px solid #E4E7F1;flex-shrink:0}
.page-title{font-size:20px;font-weight:700;letter-spacing:-0.01em;margin:0;white-space:nowrap;color:#0E1330}
.topbar-search{flex:1;max-width:380px;margin-left:12px;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #E4E7F1;border-radius:10px;padding:8px 12px}
.topbar-search input{border:none;outline:none;font:inherit;flex:1;background:transparent;color:#0E1330;font-size:13px}
.topbar-search input::placeholder{color:#9094A8}
.topbar-right{display:flex;align-items:center;gap:10px;margin-left:auto}
.icon-btn{width:38px;height:38px;border-radius:10px;background:#fff;border:1px solid #E4E7F1;display:grid;place-items:center;color:#2A2F4A;position:relative;cursor:pointer;transition:color .15s;flex-shrink:0}
.icon-btn:hover{color:#6C63FF}
.notif-dot{position:absolute;top:8px;right:9px;width:7px;height:7px;background:#6C63FF;border-radius:50%;border:2px solid #E8ECF8}
.avatar-btn{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#FFD580 0%,#FF8A65 100%);display:grid;place-items:center;color:#fff;font-weight:600;font-size:13px;border:none;cursor:pointer;flex-shrink:0}
.btn{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:10px;font-weight:600;font-size:13px;transition:all .15s;border:1px solid transparent;white-space:nowrap;font-family:inherit;cursor:pointer}
.btn-primary{background:#6C63FF;color:#fff;border-color:#6C63FF}
.btn-primary:hover{background:#5048E5}
.btn-ghost{background:#fff;color:#2A2F4A;border-color:#E4E7F1}
.btn-ghost:hover{border-color:#6C63FF;color:#6C63FF}
.btn-danger{background:#FBE3E3;color:#E14B4B;border:1px solid #f5baba;border-radius:10px;padding:7px 13px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px;transition:all .15s}
.btn-danger:hover{background:#fdd0d0}
.card{background:#fff;border:1px solid #E4E7F1;border-radius:14px;padding:20px}
.card-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.card-h h3{margin:0;font-size:15px;font-weight:600}
.card-sub{color:#6B7088;font-size:12px;margin-top:2px}
.clink{color:#6C63FF;font-weight:500;font-size:12px;text-decoration:none;cursor:pointer;background:none;border:none;font-family:inherit}
.pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap}
.pill .dot-sm{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.pill-saved{background:#F1F1F6;color:#5C6079}.pill-saved .dot-sm{background:#8A8FA8}
.pill-applied{background:#E1EDFB;color:#4A8FE7}.pill-applied .dot-sm{background:#4A8FE7}
.pill-interview{background:#EFEDFF;color:#6C63FF}.pill-interview .dot-sm{background:#6C63FF}
.pill-offer{background:#E2F5EC;color:#2BB573}.pill-offer .dot-sm{background:#2BB573}
.pill-rejected{background:#FBE3E3;color:#E14B4B}.pill-rejected .dot-sm{background:#E14B4B}
.logo{display:grid;place-items:center;color:#fff;font-weight:700;flex-shrink:0;font-family:system-ui,sans-serif}
.logo-sm{width:28px;height:28px;font-size:11px;border-radius:8px}
.logo-md{width:36px;height:36px;font-size:14px;border-radius:10px}
.logo-lg{width:48px;height:48px;font-size:18px;border-radius:12px}
.stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.stat-card{background:#fff;border:1px solid #E4E7F1;border-radius:14px;padding:18px 20px}
.stat-ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;margin-bottom:14px}
.stat-label{color:#6B7088;font-size:12px;font-weight:500}
.stat-val{font-size:28px;font-weight:700;margin:2px 0 4px;letter-spacing:-0.02em}
.stat-delta{font-size:11px;font-weight:600;display:inline-flex;align-items:center;gap:4px}
.delta-up{color:#2BB573}.delta-down{color:#E14B4B}.delta-neutral{color:#6B7088}
.grid-2-1{display:grid;grid-template-columns:2fr 1fr;gap:16px;margin-top:16px}
.grid-1-1{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
.timeline{display:flex;flex-direction:column}
.tl-row{display:grid;grid-template-columns:72px 18px 1fr;gap:14px;padding:10px 0;align-items:start}
.tl-date{font-size:12px;color:#6B7088;font-weight:500;padding-top:3px}
.tl-marker{position:relative}
.tl-marker::before{content:"";position:absolute;left:7px;top:18px;bottom:-10px;width:2px;background:#E4E7F1}
.tl-row:last-child .tl-marker::before{display:none}
.tl-dot{width:16px;height:16px;border-radius:50%;background:#fff;border:3px solid #6C63FF;position:relative;top:3px}
.tl-dot-green{border-color:#2BB573}
.tl-dot-amber{border-color:#E89B2B}
.tl-card{background:#F1F4FB;border:1px solid #EEF0F7;border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:12px}
.tl-title{font-weight:600;font-size:13px;color:#0E1330}
.tl-sub{font-size:12px;color:#6B7088}
.progress{height:6px;background:#F1F4FB;border-radius:999px;overflow:hidden}
.progress>span{display:block;height:100%;background:#6C63FF;border-radius:999px}
.bars{display:flex;gap:6px;align-items:flex-end;height:90px;padding-top:10px}
.bar-col{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px}
.bar-outer{width:100%;background:#EFEDFF;border-radius:4px 4px 2px 2px;position:relative;display:flex;flex-direction:column;justify-content:flex-end}
.bar-inner{display:block;background:#6C63FF;border-radius:4px 4px 2px 2px;width:100%}
.bar-lbl{font-size:11px;color:#9094A8}
.kanban{display:grid;grid-template-columns:repeat(5,minmax(185px,1fr));gap:12px;align-items:start}
.kanban-col{background:rgba(255,255,255,0.55);border:1px solid #E4E7F1;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}
.kanban-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
.kanban-title{font-weight:600;font-size:13px;display:flex;align-items:center;gap:8px}
.kanban-count{font-size:11px;color:#6B7088;background:#fff;border:1px solid #E4E7F1;padding:2px 8px;border-radius:999px;font-weight:600}
.col-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.kb-card{background:#fff;border:1px solid #E4E7F1;border-radius:12px;padding:14px;cursor:pointer;transition:all .15s}
.kb-card:hover{box-shadow:0 4px 18px rgba(28,32,80,0.09);border-color:#D6DAE8}
.kb-top{display:flex;align-items:flex-start;gap:10px;margin-bottom:10px}
.kb-info{flex:1;min-width:0}
.kb-company{font-size:12px;color:#6B7088;font-weight:500}
.kb-role{font-weight:600;font-size:13px;color:#0E1330;margin-top:1px;line-height:1.3}
.kb-foot{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#6B7088;gap:6px;margin-top:10px}
.add-card{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:10px;border:1px dashed #C9CDDB;color:#9094A8;font-size:12px;font-weight:500;background:transparent;width:100%;cursor:pointer;transition:all .15s;font-family:inherit}
.add-card:hover{border-color:#6C63FF;color:#6C63FF}
.tabs{display:flex;gap:4px;background:#fff;border:1px solid #E4E7F1;padding:4px;border-radius:10px}
.tab{padding:7px 14px;border-radius:7px;font-size:13px;font-weight:500;color:#6B7088;display:flex;align-items:center;gap:6px;white-space:nowrap;cursor:pointer;transition:all .15s;border:none;background:none;font-family:inherit}
.tab.active{background:#6C63FF;color:#fff}
.fc{background:#fff;color:#2A2F4A;border:1px solid #E4E7F1;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:all .15s;font-family:inherit}
.fc.fc-on{background:#6C63FF;color:#fff;border-color:#6C63FF}
.chip-n{padding:1px 7px;border-radius:999px;font-size:11px}
.fc.fc-on .chip-n{background:rgba(255,255,255,0.25)}
.fc:not(.fc-on) .chip-n{background:#F1F4FB;color:#6B7088}
.data-table{width:100%;border-collapse:collapse}
.data-table thead th{text-align:left;font-size:11px;font-weight:600;color:#6B7088;text-transform:uppercase;letter-spacing:0.06em;padding:10px 12px;border-bottom:1px solid #E4E7F1;background:#fff}
.data-table tbody td{padding:14px 12px;border-bottom:1px solid #EEF0F7;font-size:13px}
.data-table tbody tr:hover td{background:#F1F4FB;cursor:pointer}
.data-table tbody tr:last-child td{border-bottom:none}
.menu-btn{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:#6B7088;cursor:pointer;transition:all .15s;border:none;background:none;font-family:inherit}
.menu-btn:hover{background:#F1F4FB;color:#0E1330}
.scrim{position:fixed;inset:0;background:rgba(14,19,48,0.32);z-index:40;opacity:0;pointer-events:none;transition:opacity .2s}
.scrim.open{opacity:1;pointer-events:auto}
.panel{position:fixed;top:0;right:0;height:100vh;width:480px;background:#E8ECF8;z-index:50;border-left:1px solid #E4E7F1;transform:translateX(100%);transition:transform .25s ease;display:flex;flex-direction:column}
.panel.open{transform:translateX(0)}
.panel-h{padding:20px 24px;border-bottom:1px solid #E4E7F1;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.panel-body{flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:16px}
.panel-foot{padding:16px 24px;border-top:1px solid #E4E7F1;display:flex;gap:10px;flex-shrink:0}
.detail-row{display:grid;grid-template-columns:100px 1fr;gap:12px;padding:10px 0;border-bottom:1px solid #EEF0F7;font-size:13px}
.detail-row:last-child{border-bottom:none}
.detail-k{color:#6B7088}
.detail-v{color:#2A2F4A;font-weight:500;display:flex;align-items:center;gap:6px}
.task-group{margin-bottom:18px}
.tg-h{font-size:12px;font-weight:600;color:#6B7088;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;padding-left:4px}
.task-card{background:#fff;border:1px solid #E4E7F1;border-radius:12px;padding:14px 16px;display:flex;align-items:center;gap:14px;margin-bottom:8px;transition:border-color .15s}
.task-card:hover{border-color:#D6DAE8}
.task-card.done-card .t-title{text-decoration:line-through;color:#9094A8}
.t-title{font-weight:600;font-size:14px;color:#0E1330}
.t-sub{font-size:12px;color:#6B7088;margin-top:2px;display:flex;gap:10px;align-items:center}
.chk{border-radius:6px;border:1.5px solid #C9CDDB;display:grid;place-items:center;cursor:pointer;transition:all .15s;flex-shrink:0;background:transparent}
.chk.chk-done{background:#6C63FF;border-color:#6C63FF;color:#fff}
.priority{font-size:11px;padding:3px 8px;border-radius:6px;font-weight:600;white-space:nowrap}
.p-high{background:#FBE3E3;color:#E14B4B}
.p-med{background:#FCEFD8;color:#E89B2B}
.p-low{background:#E1EDFB;color:#4A8FE7}
.input-field{width:100%;padding:10px 14px;border-radius:10px;border:1.5px solid #E4E7F1;font-size:14px;color:#0E1330;background:#fff;outline:none;transition:border-color .15s;font-family:inherit}
.input-field:focus{border-color:#6C63FF}
.input-field::placeholder{color:#9094A8}
.modal-wrap{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(14,19,48,0.36);backdrop-filter:blur(3px)}
.modal-box{background:#fff;border-radius:20px;padding:28px;width:520px;max-width:92vw;box-shadow:0 20px 60px rgba(0,0,0,.14);max-height:90vh;overflow-y:auto}
.confirm-box{background:#fff;border-radius:16px;padding:28px;width:380px;max-width:92vw;box-shadow:0 20px 60px rgba(0,0,0,.14);text-align:center}
.toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:#1a2240;color:#fff;border-radius:14px;padding:13px 18px;display:flex;align-items:center;gap:10px;z-index:999;min-width:280px;max-width:420px;box-shadow:0 8px 28px rgba(0,0,0,.22);font-size:13.5px;font-weight:500}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.fade-up{animation:fadeUp .22s ease both}
`;

/* ─── BRAND COLORS ─── */
const BRANDS = {
  Spotify:{bg:"#1DB954",fg:"#fff"},Google:{bg:"#fff",fg:"#4285F4",border:"1px solid #E4E7F1"},
  Apple:{bg:"#000",fg:"#fff"},Notion:{bg:"#000",fg:"#fff"},
  Airbnb:{bg:"#FF5A5F",fg:"#fff"},Meta:{bg:"#0668E1",fg:"#fff"},
  Adobe:{bg:"#FA0F00",fg:"#fff"},Slack:{bg:"#4A154B",fg:"#fff"},
};

function Logo({company,size="md"}){
  const b=BRANDS[company]||{bg:C.primary,fg:"#fff"};
  return(
    <div className={`logo logo-${size}`} style={{background:b.bg,border:b.border||"none",color:b.fg}}>
      {company?.[0]||"?"}
    </div>
  );
}

function StagePill({status}){
  const s=(status||"saved").toLowerCase();
  return(
    <span className={`pill pill-${s}`}>
      <span className="dot-sm"/>
      {status}
    </span>
  );
}

/* ─── ICONS ─── */
function Icon({name,size=18,color="currentColor"}){
  const p={width:size,height:size,viewBox:"0 0 24 24",fill:"none",stroke:color,strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round"};
  switch(name){
    case "dashboard": return <svg {...p}><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>;
    case "apps":      return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 4v16"/></svg>;
    case "tasks":     return <svg {...p}><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/></svg>;
    case "user":      return <svg {...p}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
    case "settings":  return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.94 1.7 1.7 0 0 0 4.26 7.07L4.2 7a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09c0 .69.39 1.3 1.03 1.56a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c0 .69.39 1.3 1.03 1.56H21a2 2 0 1 1 0 4h-.09c-.69 0-1.3.39-1.56 1.03Z"/></svg>;
    case "search":    return <svg {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
    case "bell":      return <svg {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>;
    case "plus":      return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
    case "filter":    return <svg {...p}><path d="M3 5h18M6 12h12M10 19h4"/></svg>;
    case "close":     return <svg {...p}><path d="M6 6l12 12M18 6 6 18"/></svg>;
    case "more":      return <svg {...p}><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>;
    case "clock":     return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
    case "external":  return <svg {...p}><path d="M14 3h7v7"/><path d="M21 3 11 13"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>;
    case "edit":      return <svg {...p}><path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m14 5 4 4"/></svg>;
    case "check":     return <svg {...p}><path d="m5 12 5 5 9-11"/></svg>;
    case "trash":     return <svg {...p}><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/></svg>;
    case "link":      return <svg {...p}><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>;
    case "briefcase": return <svg {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/></svg>;
    case "arrow-up":  return <svg {...p}><path d="m6 14 6-6 6 6"/></svg>;
    case "arrow-down":return <svg {...p}><path d="m6 10 6 6 6-6"/></svg>;
    case "calendar":  return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>;
    case "mail":      return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>;
    case "upload":    return <svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/></svg>;
    case "file":      return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>;
    default: return null;
  }
}

/* ─── TOAST ─── */
function Toast({message,onClose}){
  useEffect(()=>{const t=setTimeout(onClose,3400);return()=>clearTimeout(t);},[]);
  return(
    <div className="toast">
      <div style={{width:24,height:24,borderRadius:"50%",background:C.green,display:"grid",placeItems:"center",flexShrink:0}}>
        <Icon name="check" size={12} color="#fff"/>
      </div>
      <span style={{flex:1}}>{message}</span>
      <button onClick={onClose} style={{background:"none",border:"none",color:"rgba(255,255,255,.5)",fontSize:18,lineHeight:1,cursor:"pointer"}}>×</button>
    </div>
  );
}

/* ─── CONFIRM ─── */
function Confirm({message,onConfirm,onCancel}){
  return(
    <div className="modal-wrap">
      <div className="confirm-box">
        <div style={{width:48,height:48,borderRadius:"50%",background:C.redSoft,display:"grid",placeItems:"center",margin:"0 auto 14px"}}>
          <Icon name="trash" size={22} color={C.red}/>
        </div>
        <p style={{fontSize:15,fontWeight:600,color:C.ink,marginBottom:8}}>Delete this?</p>
        <p style={{fontSize:13,color:C.muted,marginBottom:20}}>{message}</p>
        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── APP FORM ─── */
const EMPTY_APP={company:"",role:"",status:"Applied",appliedOn:"",followBy:"",interviewDate:"",deadline:"",source:"Company Site",appLink:"",jobDesc:"",notes:""};
function AppForm({initial,onSave,onClose,title}){
  const [f,setF]=useState(initial||EMPTY_APP);
  const set=k=>e=>setF(p=>({...p,[k]:e.target.value}));
  const ok=f.company.trim()&&f.role.trim();
  return(
    <div className="modal-wrap">
      <div className="modal-box">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h3 style={{fontSize:18,fontWeight:700,color:C.ink}}>{title}</h3>
          <button onClick={onClose} className="icon-btn" style={{width:30,height:30,borderRadius:"50%"}}><Icon name="close" size={15}/></button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {[["Company *","company"],["Position *","role"],["Applied on","appliedOn"],["Follow up by","followBy"],["Interview date","interviewDate"],["Deadline","deadline"],["Application link","appLink"],["Source","source"]].map(([lbl,key])=>(
            <div key={key}>
              <label style={{fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:5}}>{lbl}</label>
              <input className="input-field" placeholder={lbl.replace(" *","")} value={f[key]} onChange={set(key)}/>
            </div>
          ))}
          <div>
            <label style={{fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:5}}>Status *</label>
            <select className="input-field" value={f.status} onChange={set("status")}>
              {STATUS_ORDER.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div style={{marginTop:12}}>
          <label style={{fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:5}}>Job Description</label>
          <textarea className="input-field" rows={3} placeholder="Paste job description…" value={f.jobDesc} onChange={set("jobDesc")} style={{resize:"vertical"}}/>
        </div>
        <div style={{marginTop:12}}>
          <label style={{fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:5}}>Notes</label>
          <textarea className="input-field" rows={3} placeholder="Any notes about this application…" value={f.notes} onChange={set("notes")} style={{resize:"vertical"}}/>
        </div>
        <div style={{display:"flex",gap:10,marginTop:20}}>
          <button className="btn btn-ghost" style={{flex:1,justifyContent:"center"}} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{flex:1,justifyContent:"center",opacity:ok?1:.5}} onClick={()=>ok&&onSave(f)}>Save</button>
        </div>
      </div>
    </div>
  );
}

/* ─── TASK FORM ─── */
const EMPTY_TASK={title:"",company:"",role:"",due:"",notes:"",type:"calendar"};
function TaskForm({initial,onSave,onClose,title}){
  const [f,setF]=useState(initial||EMPTY_TASK);
  const set=k=>e=>setF(p=>({...p,[k]:e.target.value}));
  const ok=f.title.trim()&&f.company.trim();
  return(
    <div className="modal-wrap">
      <div className="modal-box" style={{width:440}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h3 style={{fontSize:18,fontWeight:700,color:C.ink}}>{title}</h3>
          <button onClick={onClose} className="icon-btn" style={{width:30,height:30,borderRadius:"50%"}}><Icon name="close" size={15}/></button>
        </div>
        {[["Task title *","title"],["Company *","company"],["Role","role"],["Due date","due"]].map(([lbl,key])=>(
          <div key={key} style={{marginBottom:12}}>
            <label style={{fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:5}}>{lbl}</label>
            <input className="input-field" placeholder={lbl.replace(" *","")} value={f[key]} onChange={set(key)}/>
          </div>
        ))}
        <div style={{marginBottom:12}}>
          <label style={{fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:5}}>Type</label>
          <select className="input-field" value={f.type} onChange={set("type")}>
            <option value="calendar">Deadline / Follow-up</option>
            <option value="person">Interview / Meeting</option>
          </select>
        </div>
        <div style={{marginBottom:20}}>
          <label style={{fontSize:12,fontWeight:600,color:C.muted,display:"block",marginBottom:5}}>Notes</label>
          <textarea className="input-field" rows={3} placeholder="Any notes…" value={f.notes} onChange={set("notes")} style={{resize:"vertical"}}/>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button className="btn btn-ghost" style={{flex:1,justifyContent:"center"}} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{flex:1,justifyContent:"center",opacity:ok?1:.5}} onClick={()=>ok&&onSave(f)}>Save</button>
        </div>
      </div>
    </div>
  );
}

/* ─── helpers ─── */
function getNextStep(app){
  switch(app.status){
    case "Saved": return app.deadline?`Apply by ${app.deadline}`:"Apply when ready";
    case "Applied": return app.followBy?`Follow up by ${app.followBy}`:"Awaiting reply";
    case "Interview": return app.interviewDate?`Interview on ${app.interviewDate}`:"Prep for interview";
    case "Offer": return "Review and respond to offer";
    case "Rejected": return "Application closed";
    default: return "—";
  }
}

/* ─── APP DETAIL PANEL ─── */
function AppDetail({app,allApps,onClose,onUpdateStatus,onEdit,onDelete,showToast}){
  const [showStatusModal,setShowStatusModal]=useState(false);
  const [selStatus,setSelStatus]=useState(app.status);
  const [editingNotes,setEditingNotes]=useState(false);
  const [notesVal,setNotesVal]=useState(app.notes||"");
  const current=allApps.find(a=>a.id===app.id)||app;
  const currentIdx=STATUS_ORDER.indexOf(current.status);
  const isRejected=current.status==="Rejected";

  const handleUpdateStatus=()=>{
    onUpdateStatus(current.id,selStatus);
    setShowStatusModal(false);
    showToast(`${current.company} moved to ${selStatus}!`);
  };
  const handleSaveNotes=()=>{
    const now=new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
    onEdit({...current,notes:notesVal,lastUpdated:now});
    setEditingNotes(false);
    showToast("Notes saved!");
  };

  return(
    <>
      <div className="scrim open" onClick={onClose}/>
      <aside className="panel open">
        {/* header */}
        <div className="panel-h">
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <Logo company={current.company} size="lg"/>
            <div>
              <div style={{fontSize:11,color:C.muted,fontWeight:500,textTransform:"uppercase",letterSpacing:"0.06em"}}>{current.company}</div>
              <div style={{fontWeight:700,fontSize:17,marginTop:2,letterSpacing:"-0.01em",color:C.ink}}>{current.role}</div>
              <div style={{marginTop:6}}><StagePill status={current.status}/></div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><Icon name="close" size={16}/></button>
        </div>

        {/* body */}
        <div className="panel-body">
          {/* stage tracker */}
          <div>
            <div style={{fontSize:12,fontWeight:600,color:C.muted,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10}}>Pipeline stage</div>
            <div style={{display:"flex",gap:4}}>
              {STATUS_ORDER.map((s,i)=>{
                const reached=isRejected?(s==="Rejected"):(i<=currentIdx);
                return(
                  <div key={s} style={{flex:1}}>
                    <div style={{height:6,borderRadius:999,background:reached?STAGE_META[s].color:"#F1F4FB",marginBottom:6}}/>
                    <div style={{fontSize:11,fontWeight:600,color:reached?C.ink:C.muted2}}>{s}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* quick info */}
          <div className="card" style={{padding:"4px 16px"}}>
            {[
              ["Applied",  current.appliedOn||"—"],
              ["Follow up",current.followBy||"—"],
              ["Interview",current.interviewDate||"—"],
              ["Deadline", current.deadline||"—"],
              ["Source",   current.source||"—"],
            ].map(([k,v])=>(
              <div className="detail-row" key={k}>
                <div className="detail-k">{k}</div>
                <div className="detail-v">{v}</div>
              </div>
            ))}
            {current.appLink&&(
              <div className="detail-row">
                <div className="detail-k">Link</div>
                <div className="detail-v">
                  <a href={current.appLink} target="_blank" rel="noreferrer" style={{color:C.blue,fontWeight:600,fontSize:12,display:"inline-flex",alignItems:"center",gap:4,textDecoration:"none"}}>
                    Open <Icon name="external" size={12} color={C.blue}/>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* next step */}
          <div className="card" style={{background:C.primarySoft,borderColor:"#D9D5FF",padding:"14px 16px"}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:40,height:40,borderRadius:10,background:C.primary,color:"#fff",display:"grid",placeItems:"center",flexShrink:0}}>
                <Icon name="calendar" size={18} color="#fff"/>
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:11,fontWeight:600,color:C.primary,textTransform:"uppercase",letterSpacing:"0.06em"}}>Next step</div>
                <div style={{fontWeight:600,fontSize:14,marginTop:2,color:C.ink}}>{getNextStep(current)}</div>
              </div>
            </div>
          </div>

          {/* job desc */}
          {current.jobDesc&&(
            <div className="card" style={{padding:"14px 16px"}}>
              <div style={{fontSize:12,fontWeight:600,color:C.muted,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10}}>Job Description</div>
              <p style={{fontSize:13,color:C.ink2,lineHeight:1.7}}>{current.jobDesc}</p>
            </div>
          )}

          {/* notes */}
          <div className="card" style={{background:"#FFFBE9",borderColor:"#F4E9BD",padding:"14px 16px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div style={{fontSize:12,fontWeight:600,color:"#8B7A2A",textTransform:"uppercase",letterSpacing:"0.06em"}}>Notes</div>
              {!editingNotes
                ?<button className="clink" onClick={()=>setEditingNotes(true)} style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="edit" size={12} color={C.primary}/> Edit</button>
                :<div style={{display:"flex",gap:6}}>
                  <button className="btn btn-ghost" style={{padding:"4px 10px",fontSize:12}} onClick={()=>setEditingNotes(false)}>Cancel</button>
                  <button className="btn btn-primary" style={{padding:"4px 10px",fontSize:12}} onClick={handleSaveNotes}>Save</button>
                </div>
              }
            </div>
            {editingNotes
              ?<textarea className="input-field" rows={5} value={notesVal} onChange={e=>setNotesVal(e.target.value)} style={{resize:"vertical",background:"#FFFDF0"}} autoFocus/>
              :<p style={{fontSize:13,color:C.ink2,lineHeight:1.7,whiteSpace:"pre-line"}}>
                  {current.notes||<span style={{color:C.muted2}}>No notes yet. Click Edit to add.</span>}
                </p>
            }
            {current.lastUpdated&&!editingNotes&&<p style={{fontSize:11,color:"#9E8A48",marginTop:8}}>Updated {current.lastUpdated}</p>}
          </div>
        </div>

        {/* footer */}
        <div className="panel-foot">
          <button className="btn-danger" onClick={()=>onDelete(current.id)} style={{flex:1,justifyContent:"center"}}>
            <Icon name="trash" size={14} color={C.red}/>Delete
          </button>
          <button className="btn btn-ghost" onClick={()=>onEdit(current)} style={{flex:1,justifyContent:"center"}}>
            <Icon name="edit" size={14}/>Edit
          </button>
          <button className="btn btn-primary" onClick={()=>setShowStatusModal(true)} style={{flex:1,justifyContent:"center"}}>
            Update Status
          </button>
        </div>

        {/* status modal */}
        {showStatusModal&&(
          <div className="modal-wrap">
            <div className="modal-box" style={{width:380}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                <h3 style={{fontSize:18,fontWeight:700,color:C.ink}}>Update Status</h3>
                <button onClick={()=>setShowStatusModal(false)} className="icon-btn" style={{width:30,height:30,borderRadius:"50%"}}><Icon name="close" size={15}/></button>
              </div>
              <p style={{fontSize:12,color:C.muted,marginBottom:12}}>Select new status</p>
              {STATUS_ORDER.map(s=>{
                const chosen=selStatus===s;
                return(
                  <div key={s} onClick={()=>setSelStatus(s)}
                    style={{display:"flex",alignItems:"center",gap:12,padding:"11px 13px",border:`${chosen?"2px":"1px"} solid ${chosen?C.primary:C.border}`,borderRadius:11,marginBottom:8,cursor:"pointer",background:chosen?C.primarySoft:C.card,transition:"all .12s"}}>
                    <div style={{width:9,height:9,borderRadius:"50%",background:STAGE_META[s].color}}/>
                    <span style={{flex:1,fontSize:14,fontWeight:chosen?600:400,color:C.ink}}>{s}</span>
                    <div style={{width:18,height:18,borderRadius:"50%",border:`2px solid ${chosen?C.primary:C.border}`,display:"grid",placeItems:"center"}}>
                      {chosen&&<div style={{width:9,height:9,borderRadius:"50%",background:C.primary}}/>}
                    </div>
                  </div>
                );
              })}
              <button className="btn btn-primary" style={{width:"100%",justifyContent:"center",marginTop:10,padding:"13px"}} onClick={handleUpdateStatus}>Update</button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}

/* ─── DASHBOARD ─── */
function Dashboard({apps,tasks}){
  const counts=STATUS_ORDER.reduce((a,s)=>{a[s]=apps.filter(x=>x.status===s).length;return a},{});
  const total=apps.length;
  const interviews=counts.Interview||0;
  const offers=counts.Offer||0;
  const openTasks=tasks.filter(t=>!t.done).length;
  const pieData=STATUS_ORDER.filter(s=>counts[s]>0).map(s=>({name:s,value:counts[s]}));
  const maxBar=Math.max(...WEEK_BARS.map(w=>w.v),1);

  const timelineItems=apps
    .filter(a=>a.interviewDate||a.followBy||(a.deadline&&a.status==="Saved"))
    .flatMap(a=>{
      const r=[];
      if(a.interviewDate) r.push({date:a.interviewDate,title:`Interview — ${a.company}`,sub:a.role,company:a.company,kind:"interview"});
      if(a.followBy&&a.status==="Applied") r.push({date:a.followBy,title:`Follow up — ${a.company}`,sub:a.role,company:a.company,kind:"deadline"});
      if(a.deadline&&a.status==="Saved") r.push({date:a.deadline,title:`Application due — ${a.company}`,sub:a.role,company:a.company,kind:"deadline"});
      return r;
    })
    .slice(0,5);

  const upcomingTasks=tasks.filter(t=>!t.done).slice(0,4);

  return(
    <div className="fade-up">
      {/* greeting */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div>
          <h2 style={{margin:0,fontSize:22,fontWeight:700,letterSpacing:"-0.01em",color:C.ink}}>Hi, here's your week 👋</h2>
          <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>You have {interviews} interview{interviews!==1?"s":""} and {openTasks} task{openTasks!==1?"s":""} coming up.</p>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button className="btn btn-ghost"><Icon name="filter" size={15}/>This week</button>
        </div>
      </div>

      {/* stat cards */}
      <div className="stat-grid">
        {[
          {icon:"briefcase",label:"Total Applications",val:total,      delta:"+4 this week",  tone:"primary",up:true},
          {icon:"briefcase",label:"Interviews",         val:interviews, delta:"+2 this week",  tone:"blue",   up:true},
          {icon:"check",    label:"Offers",              val:offers,     delta:"Same as last",  tone:"green",  neutral:true},
          {icon:"clock",    label:"Tasks open",           val:openTasks,  delta:"-3 vs last wk", tone:"amber",  down:true},
        ].map(s=><StatCard key={s.label} {...s}/>)}
      </div>

      {/* timeline + donut */}
      <div className="grid-2-1">
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Upcoming timeline</h3>
              <div className="card-sub">Next 14 days</div>
            </div>
          </div>
          {timelineItems.length===0&&<p style={{color:C.muted2,fontSize:13}}>No upcoming deadlines or interviews.</p>}
          <div className="timeline">
            {timelineItems.map((t,i)=>{
              const dotCls=t.kind==="interview"?"":"tl-dot-"+(t.kind==="offer"?"green":"amber");
              return(
                <div className="tl-row" key={i}>
                  <div className="tl-date">{t.date}</div>
                  <div className="tl-marker">
                    <div className={`tl-dot ${dotCls}`}/>
                  </div>
                  <div className="tl-card">
                    <Logo company={t.company} size="sm"/>
                    <div style={{flex:1,minWidth:0}}>
                      <div className="tl-title">{t.title}</div>
                      <div className="tl-sub">{t.sub}</div>
                    </div>
                    <span className={`pill pill-${t.kind==="interview"?"interview":t.kind==="offer"?"offer":"applied"}`}>
                      <span className="dot-sm"/>
                      {t.kind==="interview"?"Interview":t.kind==="offer"?"Decision":"Deadline"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* pipeline donut (recharts) */}
        <div className="card">
          <div className="card-h">
            <h3>Pipeline breakdown</h3>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:20}}>
            <div style={{position:"relative",width:160,height:160,flexShrink:0}}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={2} dataKey="value" startAngle={90} endAngle={-270}>
                    {pieData.map(e=><Cell key={e.name} fill={STAGE_META[e.name].color}/>)}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.border}`,fontSize:12,fontFamily:"DM Sans,sans-serif"}}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",pointerEvents:"none"}}>
                <div style={{textAlign:"center"}}>
                  <div style={{fontSize:26,fontWeight:700,letterSpacing:"-0.02em",color:C.ink}}>{total}</div>
                  <div style={{fontSize:11,color:C.muted,fontWeight:500}}>Total</div>
                </div>
              </div>
            </div>
            <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
              {pieData.map(d=>(
                <div key={d.name} style={{display:"flex",alignItems:"center",gap:8,fontSize:13}}>
                  <span style={{width:10,height:10,borderRadius:3,background:STAGE_META[d.name].color,flexShrink:0}}/>
                  <span style={{flex:1,color:C.ink2}}>{d.name}</span>
                  <span style={{fontWeight:600,color:C.ink}}>{d.value}</span>
                  <span style={{color:C.muted,fontSize:11,width:32,textAlign:"right"}}>{total?Math.round(d.value/total*100):0}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* tasks + activity */}
      <div className="grid-2-1">
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Today's tasks</h3>
              <div className="card-sub">{openTasks} remaining</div>
            </div>
          </div>
          {upcomingTasks.length===0&&<p style={{color:C.muted2,fontSize:13}}>No upcoming tasks — you're all caught up!</p>}
          {upcomingTasks.map(t=>(
            <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:`1px solid ${C.borderSoft}`}}>
              <div style={{width:18,height:18,borderRadius:6,border:`1.5px solid #C9CDDB`,display:"grid",placeItems:"center",flexShrink:0}}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:500,fontSize:13,color:C.ink2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.title}</div>
                <div style={{fontSize:12,color:C.muted,marginTop:2,display:"flex",alignItems:"center",gap:6}}>
                  <Icon name="clock" size={11} color={C.muted}/> {t.due}
                  {t.company&&<><span style={{width:3,height:3,background:C.muted2,borderRadius:"50%"}}/><Logo company={t.company} size="sm"/>{t.company}</>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <h3>Apply activity</h3>
              <div className="card-sub">Last 6 weeks</div>
            </div>
          </div>
          <div className="bars">
            {WEEK_BARS.map((w,i)=>(
              <div className="bar-col" key={i}>
                <div className="bar-outer" style={{height:80}}>
                  <span className="bar-inner" style={{height:(w.v/maxBar)*80}}/>
                </div>
                <div className="bar-lbl">{w.l}</div>
              </div>
            ))}
          </div>
          <div style={{marginTop:14,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <div style={{fontSize:11,color:C.muted,fontWeight:500}}>Average / week</div>
              <div style={{fontSize:22,fontWeight:700,letterSpacing:"-0.02em",color:C.ink}}>{(WEEK_BARS.reduce((a,b)=>a+b.v,0)/WEEK_BARS.length).toFixed(1)}</div>
            </div>
            <span className="stat-delta delta-up"><Icon name="arrow-up" size={12} color={C.green}/> 18% vs last period</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({icon,tone,label,val,delta,up,down,neutral}){
  const tones={
    primary:[C.primary,C.primarySoft],
    blue:   [C.blue,   C.blueSoft],
    green:  [C.green,  C.greenSoft],
    amber:  [C.amber,  C.amberSoft],
  };
  const [fg,bg]=tones[tone]||tones.primary;
  return(
    <div className="stat-card">
      <div className="stat-ic" style={{background:bg,color:fg}}><Icon name={icon} size={18} color={fg}/></div>
      <div className="stat-label">{label}</div>
      <div className="stat-val" style={{color:fg}}>{val}</div>
      <span className={`stat-delta ${up?"delta-up":down?"delta-down":"delta-neutral"}`}>
        {up&&<Icon name="arrow-up" size={11} color={C.green}/>}
        {down&&<Icon name="arrow-down" size={11} color={C.red}/>}
        {delta}
      </span>
    </div>
  );
}

/* ─── KANBAN VIEW ─── */
function KanbanView({apps,onCardClick,onAdd}){
  return(
    <div className="kanban">
      {STATUS_ORDER.map(status=>{
        const col=apps.filter(a=>a.status===status);
        const meta=STAGE_META[status];
        return(
          <div className="kanban-col" key={status}>
            <div className="kanban-h">
              <div className="kanban-title">
                <span className="col-dot" style={{background:meta.color}}/>
                {status}
              </div>
              <span className="kanban-count">{col.length}</span>
            </div>
            {col.map(app=>(
              <div className="kb-card" key={app.id} onClick={()=>onCardClick(app)}>
                <div className="kb-top">
                  <Logo company={app.company} size="sm"/>
                  <div className="kb-info">
                    <div className="kb-company">{app.company}</div>
                    <div className="kb-role">{app.role}</div>
                  </div>
                </div>
                <div className="kb-foot">
                  {app.appliedOn&&<span style={{display:"flex",alignItems:"center",gap:4}}><Icon name="calendar" size={11} color={C.muted}/>Applied {app.appliedOn}</span>}
                  {app.followBy&&!app.appliedOn&&<span style={{display:"flex",alignItems:"center",gap:4}}><Icon name="clock" size={11} color={C.amber}/>Due {app.followBy}</span>}
                  {app.interviewDate&&<span style={{display:"flex",alignItems:"center",gap:4}}><Icon name="briefcase" size={11} color={C.primary}/>{app.interviewDate}</span>}
                </div>
              </div>
            ))}
            <button className="add-card" onClick={onAdd}>
              <Icon name="plus" size={13} color="currentColor"/> Add
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ─── TABLE VIEW ─── */
function TableView({apps,onRowClick,filterStatus,setFilterStatus}){
  const filtered=filterStatus==="All"?apps:apps.filter(a=>a.status===filterStatus);
  return(
    <div>
      <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap"}}>
        {["All",...STATUS_ORDER].map(s=>{
          const cnt=s==="All"?apps.length:apps.filter(a=>a.status===s).length;
          return(
            <button key={s} className={`fc ${filterStatus===s?"fc-on":""}`} onClick={()=>setFilterStatus(s)}>
              {s} <span className="chip-n">{cnt}</span>
            </button>
          );
        })}
      </div>
      <div className="card" style={{padding:0,overflow:"hidden"}}>
        <div style={{overflowX:"auto"}}>
          <table className="data-table">
            <thead><tr>
              <th style={{paddingLeft:20,width:36}}><input type="checkbox"/></th>
              <th>Company / Role</th><th>Stage</th><th>Applied</th>
              <th>Follow up</th><th>Interview</th><th>Source</th><th style={{width:50}}/>
            </tr></thead>
            <tbody>
              {filtered.map(app=>(
                <tr key={app.id} onClick={()=>onRowClick(app)}>
                  <td style={{paddingLeft:20}} onClick={e=>e.stopPropagation()}><input type="checkbox"/></td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <Logo company={app.company} size="sm"/>
                      <div>
                        <div style={{fontWeight:600,color:C.ink,fontSize:13}}>{app.company}</div>
                        <div style={{fontSize:12,color:C.muted}}>{app.role}</div>
                      </div>
                    </div>
                  </td>
                  <td><StagePill status={app.status}/></td>
                  <td style={{color:C.muted}}>{app.appliedOn||"—"}</td>
                  <td style={{color:app.followBy?C.amber:C.muted2}}>{app.followBy||"—"}</td>
                  <td style={{color:app.interviewDate?C.primary:C.muted2}}>{app.interviewDate||"—"}</td>
                  <td style={{color:C.muted}}>{app.source}</td>
                  <td onClick={e=>e.stopPropagation()}><button className="menu-btn"><Icon name="more" size={16}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:14,color:C.muted,fontSize:12}}>
        <span>Showing {filtered.length} of {apps.length}</span>
      </div>
    </div>
  );
}

/* ─── APPLICATIONS PAGE ─── */
function ApplicationsPage({apps,setApps,showToast}){
  const [search,setSearch]=useState("");
  const [view,setView]=useState("kanban");
  const [filterStatus,setFilterStatus]=useState("All");
  const [selApp,setSelApp]=useState(null);
  const [showAdd,setShowAdd]=useState(false);
  const [editApp,setEditApp]=useState(null);
  const [deleteId,setDeleteId]=useState(null);

  const filtered=apps.filter(a=>
    a.company.toLowerCase().includes(search.toLowerCase())||
    a.role.toLowerCase().includes(search.toLowerCase())
  );

  const addApp=form=>{
    const now=new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
    setApps(p=>[{id:Date.now(),...form,lastUpdated:now},...p]);
    showToast(`${form.company} added to ${form.status}!`);
    setShowAdd(false);
  };
  const saveEdit=form=>{
    const now=new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
    setApps(p=>p.map(a=>a.id===form.id?{...form,lastUpdated:now}:a));
    if(selApp?.id===form.id) setSelApp({...form,lastUpdated:now});
    showToast(`${form.company} updated!`);
    setEditApp(null);
  };
  const updateStatus=(id,status)=>{
    setApps(p=>p.map(a=>a.id===id?{...a,status}:a));
  };
  const confirmDelete=()=>{
    const app=apps.find(a=>a.id===deleteId);
    setApps(p=>p.filter(a=>a.id!==deleteId));
    if(selApp?.id===deleteId) setSelApp(null);
    showToast(`${app?.company} deleted.`);
    setDeleteId(null);
  };

  return(
    <div className="fade-up">
      {/* toolbar */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18,gap:12,flexWrap:"wrap"}}>
        <div>
          <h2 style={{margin:0,fontSize:22,fontWeight:700,letterSpacing:"-0.01em",color:C.ink}}>Applications</h2>
          <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>{apps.length} total · manage your pipeline</p>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{position:"relative"}}>
            <div style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}>
              <Icon name="search" size={14} color={C.muted2}/>
            </div>
            <input className="input-field" style={{paddingLeft:32,width:220,fontSize:13}} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search…"/>
          </div>
          <div className="tabs">
            <button className={`tab ${view==="kanban"?"active":""}`} onClick={()=>setView("kanban")}>
              <Icon name="dashboard" size={14}/>Kanban
            </button>
            <button className={`tab ${view==="table"?"active":""}`} onClick={()=>setView("table")}>
              <Icon name="apps" size={14}/>Table
            </button>
          </div>
          <button className="btn btn-ghost"><Icon name="filter" size={15}/>Filter</button>
          <button className="btn btn-primary" onClick={()=>setShowAdd(true)}><Icon name="plus" size={15}/>New application</button>
        </div>
      </div>

      {view==="kanban"&&<KanbanView apps={filtered} onCardClick={setSelApp} onAdd={()=>setShowAdd(true)}/>}
      {view==="table"&&<TableView apps={filtered} onRowClick={setSelApp} filterStatus={filterStatus} setFilterStatus={setFilterStatus}/>}

      {showAdd&&<AppForm title="Add Application" onSave={addApp} onClose={()=>setShowAdd(false)}/>}
      {editApp&&<AppForm title="Edit Application" initial={editApp} onSave={saveEdit} onClose={()=>setEditApp(null)}/>}
      {deleteId&&<Confirm message="This will permanently remove the application." onConfirm={confirmDelete} onCancel={()=>setDeleteId(null)}/>}
      {selApp&&(
        <AppDetail
          app={selApp} allApps={apps} onClose={()=>setSelApp(null)}
          onUpdateStatus={updateStatus}
          onEdit={app=>{setSelApp(null);setEditApp(app);}}
          onDelete={id=>{setSelApp(null);setDeleteId(id);}}
          showToast={showToast}
        />
      )}
    </div>
  );
}

/* ─── TASKS PAGE ─── */
function TasksPage({tasks,setTasks,showToast}){
  const [search,setSearch]=useState("");
  const [showAdd,setShowAdd]=useState(false);
  const [editTask,setEditTask]=useState(null);
  const [deleteId,setDeleteId]=useState(null);

  const flt=t=>t.title.toLowerCase().includes(search.toLowerCase())||t.company.toLowerCase().includes(search.toLowerCase());
  const filtered=tasks.filter(flt);
  const pending=filtered.filter(t=>!t.done);
  const done=filtered.filter(t=>t.done);
  const pct=tasks.length?Math.round(tasks.filter(t=>t.done).length/tasks.length*100):0;

  const toggle=id=>{
    const task=tasks.find(t=>t.id===id);
    setTasks(p=>p.map(t=>t.id===id?{...t,done:!t.done}:t));
    if(!task.done) showToast(`"${task.title}" marked complete!`);
  };
  const addTask=form=>{
    setTasks(p=>[{id:Date.now(),...form,done:false},...p]);
    showToast("Task added!");
    setShowAdd(false);
  };
  const saveEdit=form=>{
    setTasks(p=>p.map(t=>t.id===form.id?{...form}:t));
    showToast("Task updated!");
    setEditTask(null);
  };
  const confirmDelete=()=>{
    const task=tasks.find(t=>t.id===deleteId);
    setTasks(p=>p.filter(t=>t.id!==deleteId));
    showToast(`"${task?.title}" deleted.`);
    setDeleteId(null);
  };

  const TaskCard=({task})=>(
    <div className={`task-card ${task.done?"done-card":""}`}>
      <div className={`chk ${task.done?"chk-done":""}`} style={{width:20,height:20}} onClick={()=>toggle(task.id)}>
        {task.done&&<Icon name="check" size={12} color="#fff"/>}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div className="t-title">{task.title}</div>
        <div className="t-sub">
          <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="clock" size={12} color={C.muted}/>{task.due}</span>
          {task.company&&<><span style={{width:3,height:3,background:C.muted2,borderRadius:"50%"}}/><Logo company={task.company} size="sm"/>{task.company}</>}
        </div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:6}}>
        <button className="menu-btn" onClick={()=>setEditTask(task)} title="Edit"><Icon name="edit" size={14}/></button>
        <button className="menu-btn" onClick={()=>setDeleteId(task.id)} title="Delete" style={{color:C.red}}><Icon name="trash" size={14}/></button>
      </div>
    </div>
  );

  const Group=({label,items,dotColor})=>(
    <div className="task-group">
      <div className="tg-h" style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{width:8,height:8,borderRadius:"50%",background:dotColor}}/>
        {label} · {items.length}
      </div>
      {items.length===0&&<p style={{fontSize:13,color:C.muted2,paddingLeft:4}}>None here.</p>}
      {items.map(t=><TaskCard key={t.id} task={t}/>)}
    </div>
  );

  return(
    <div className="fade-up">
      <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:20,gap:16,flexWrap:"wrap"}}>
        <div>
          <h2 style={{margin:0,fontSize:22,fontWeight:700,letterSpacing:"-0.01em",color:C.ink}}>Tasks</h2>
          <p style={{margin:"4px 0 0",color:C.muted,fontSize:13}}>Stay on top of follow-ups, prep work and deadlines.</p>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{position:"relative"}}>
            <div style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}>
              <Icon name="search" size={14} color={C.muted2}/>
            </div>
            <input className="input-field" style={{paddingLeft:32,width:200,fontSize:13}} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks…"/>
          </div>
          <button className="btn btn-primary" onClick={()=>setShowAdd(true)}><Icon name="plus" size={15}/>New task</button>
        </div>
      </div>

      <div className="grid-2-1" style={{marginTop:0}}>
        <div>
          <Group label="Pending" items={pending} dotColor={C.primary}/>
          <Group label="Completed" items={done} dotColor={C.green}/>
        </div>

        {/* side rail */}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div className="card">
            <div className="card-h"><h3>This week</h3></div>
            <div style={{display:"flex",alignItems:"baseline",gap:8}}>
              <span style={{fontSize:32,fontWeight:700,letterSpacing:"-0.02em",color:C.ink}}>{tasks.filter(t=>t.done).length}</span>
              <span style={{color:C.muted,fontSize:14}}>/ {tasks.length} tasks done</span>
            </div>
            <div className="progress" style={{marginTop:10}}>
              <span style={{width:pct+"%"}}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:16}}>
              {[
                ["Pending",  tasks.filter(t=>!t.done).length],
                ["Due today",tasks.filter(t=>!t.done&&t.type==="calendar").length],
                ["Interviews",tasks.filter(t=>!t.done&&t.type==="person").length],
                ["Completed",tasks.filter(t=>t.done).length],
              ].map(([lbl,v])=>(
                <div key={lbl} style={{background:C.bg2,border:`1px solid ${C.borderSoft}`,borderRadius:10,padding:"10px 12px"}}>
                  <div style={{fontSize:11,color:C.muted,fontWeight:500,whiteSpace:"nowrap"}}>{lbl}</div>
                  <div style={{fontSize:20,fontWeight:700,letterSpacing:"-0.02em",marginTop:2,color:C.ink}}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-h"><h3>Quick add</h3></div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <input type="text" placeholder="Task title…" className="input-field" style={{background:C.bg2}}
                onKeyDown={e=>{
                  if(e.key==="Enter"&&e.target.value.trim()){
                    setTasks(p=>[{id:Date.now(),title:e.target.value.trim(),company:"",role:"",due:"",notes:"",type:"calendar",done:false},...p]);
                    showToast("Task added!");
                    e.target.value="";
                  }
                }}
              />
              <button className="btn btn-primary" style={{justifyContent:"center"}} onClick={()=>setShowAdd(true)}>
                <Icon name="plus" size={14}/>Add task
              </button>
            </div>
          </div>
        </div>
      </div>

      {showAdd&&<TaskForm title="Add Task" onSave={addTask} onClose={()=>setShowAdd(false)}/>}
      {editTask&&<TaskForm title="Edit Task" initial={editTask} onSave={saveEdit} onClose={()=>setEditTask(null)}/>}
      {deleteId&&<Confirm message="This will permanently remove the task." onConfirm={confirmDelete} onCancel={()=>setDeleteId(null)}/>}
    </div>
  );
}

/* ─── PROFILE PAGE ─── */
function ProfilePage(){
  const [resumes,setResumes]=useState(()=>load("af_resumes",SEED_RESUMES));
  useEffect(()=>save("af_resumes",resumes),[resumes]);
  const setActive=id=>setResumes(p=>p.map(r=>({...r,active:r.id===id})));

  return(
    <div className="fade-up" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,alignItems:"start"}}>
      <div className="card" style={{gridColumn:"span 2",display:"flex",alignItems:"center",gap:20}}>
        <div style={{width:72,height:72,borderRadius:"50%",background:`linear-gradient(135deg,${C.primary},${C.blue})`,display:"grid",placeItems:"center",fontSize:24,fontWeight:800,color:"#fff",flexShrink:0}}>MS</div>
        <div style={{flex:1}}>
          <div style={{fontSize:22,fontWeight:700,color:C.ink,letterSpacing:"-0.4px",marginBottom:3}}>Morgan Smith</div>
          <div style={{fontSize:14,color:C.muted}}>morgan@email.com · UCLA · Class of 2025</div>
        </div>
        <button className="btn btn-ghost"><Icon name="edit" size={14}/>Edit Profile</button>
      </div>

      <div className="card">
        <div className="card-h">
          <h3>Resume Versions</h3>
          <label className="btn btn-primary" style={{padding:"6px 13px",fontSize:12,cursor:"pointer"}}>
            <Icon name="upload" size={13} color="#fff"/>Upload
            <input type="file" accept=".pdf,.doc,.docx" style={{display:"none"}} onChange={e=>{
              const file=e.target.files?.[0];if(!file)return;
              setResumes(p=>[...p,{id:Date.now(),name:file.name.replace(/\.[^.]+$/,""),version:`v${p.length+1}`,date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}),tags:["New"],active:false}]);
            }}/>
          </label>
        </div>
        {resumes.map(r=>(
          <div key={r.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:11,marginBottom:8,background:r.active?C.primarySoft:C.bg2,border:`1px solid ${r.active?C.primary+"44":C.border}`}}>
            <div style={{width:36,height:44,borderRadius:7,background:r.active?C.primary:C.border,display:"grid",placeItems:"center",flexShrink:0}}>
              <Icon name="file" size={16} color={r.active?"#fff":C.muted}/>
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:600,color:C.ink}}>{r.name}</div>
              <div style={{fontSize:12,color:C.muted,marginTop:1}}>{r.version} · {r.date}</div>
              <div style={{display:"flex",gap:4,marginTop:5,flexWrap:"wrap"}}>
                {r.tags.map(tag=><span key={tag} style={{fontSize:10,background:r.active?C.primary+"22":C.border,color:r.active?C.primaryDeep:C.muted,borderRadius:6,padding:"2px 7px",fontWeight:500}}>{tag}</span>)}
              </div>
            </div>
            {r.active
              ?<span style={{fontSize:11,background:C.primary,color:"#fff",borderRadius:6,padding:"3px 8px",fontWeight:600,flexShrink:0}}>Active</span>
              :<button className="btn btn-ghost" style={{padding:"4px 10px",fontSize:12}} onClick={()=>setActive(r.id)}>Set active</button>
            }
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-h"><h3>Account Settings</h3></div>
        {["Notification Preferences","Import Data from Spreadsheet","Export All Data","Connected Accounts","Privacy Settings","Sign Out"].map(item=>(
          <div key={item} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 4px",borderBottom:`1px solid ${C.borderSoft}`,cursor:"pointer"}}>
            <span style={{fontSize:14,color:item==="Sign Out"?C.red:C.ink,fontWeight:item==="Sign Out"?600:400}}>{item}</span>
            {item!=="Sign Out"&&<Icon name="arrow-down" size={14} color={C.muted}/>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── SIDEBAR ─── */
function Sidebar({active,onChange,apps,tasks}){
  const nav=[
    {id:"dashboard",   label:"Dashboard",   icon:"dashboard"},
    {id:"applications",label:"Applications",icon:"apps",     badge:apps.length},
    {id:"tasks",       label:"Tasks",       icon:"tasks",    badge:tasks.filter(t=>!t.done).length},
    {id:"profile",     label:"Profile",     icon:"user"},
    {id:"settings",    label:"Settings",    icon:"settings"},
  ];
  const activeNav=active==="table"?"applications":active;
  return(
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">A</div>
        <div className="brand-name">ApplyFlow</div>
      </div>
      <div className="nav-label">Workspace</div>
      {nav.slice(0,3).map(item=>(
        <button key={item.id} className={`nav-item ${activeNav===item.id?"active":""}`} onClick={()=>onChange(item.id)}>
          <Icon name={item.icon} size={18} color={activeNav===item.id?"#fff":"currentColor"}/>
          <span>{item.label}</span>
          {item.badge!=null&&<span className="nav-badge">{item.badge}</span>}
        </button>
      ))}
      <div className="nav-label">Account</div>
      {nav.slice(3).map(item=>(
        <button key={item.id} className={`nav-item ${activeNav===item.id?"active":""}`} onClick={()=>onChange(item.id)}>
          <Icon name={item.icon} size={18} color={activeNav===item.id?"#fff":"currentColor"}/>
          <span>{item.label}</span>
        </button>
      ))}
      <div className="sidebar-foot">
        <div className="upgrade-card">
          <h4>Go Pro</h4>
          <p>Unlimited apps, AI follow-ups &amp; cover letter helper.</p>
          <button className="up-btn">Upgrade →</button>
        </div>
      </div>
    </aside>
  );
}

/* ─── TOPBAR ─── */
const PAGE_TITLES={dashboard:"Dashboard",applications:"Applications",tasks:"Tasks",profile:"Profile & Resume",settings:"Settings"};
function Topbar({current}){
  const title=PAGE_TITLES[current==="table"?"applications":current]||"ApplyFlow";
  return(
    <div className="topbar">
      <h1 className="page-title">{title}</h1>
      <div className="topbar-search">
        <Icon name="search" size={16} color={C.muted2}/>
        <input type="text" placeholder="Search applications, tasks…"/>
        <span style={{color:C.muted2,fontSize:11,border:`1px solid ${C.border}`,padding:"1px 6px",borderRadius:5}}>⌘K</span>
      </div>
      <div className="topbar-right">
        <button className="icon-btn"><Icon name="plus" size={16}/></button>
        <button className="icon-btn"><Icon name="bell" size={16}/><span className="notif-dot"/></button>
        <button className="avatar-btn">MS</button>
      </div>
    </div>
  );
}

/* ─── ROOT ─── */
export default function App(){
  const [page,setPage]  =useState("dashboard");
  const [apps,setApps]  =useState(()=>load("af_apps",SEED_APPS));
  const [tasks,setTasks]=useState(()=>load("af_tasks",SEED_TASKS));
  const [toast,setToast]=useState(null);

  useEffect(()=>save("af_apps",apps),[apps]);
  useEffect(()=>save("af_tasks",tasks),[tasks]);

  useEffect(()=>{
    if(!document.getElementById("__af_css__")){
      const s=document.createElement("style");
      s.id="__af_css__";
      s.textContent=GLOBAL_CSS;
      document.head.appendChild(s);
    }
  },[]);

  const showToast=msg=>setToast(msg);

  return(
    <div className="app">
      <Sidebar active={page} onChange={setPage} apps={apps} tasks={tasks}/>
      <div className="main">
        <Topbar current={page}/>
        <div className="content">
          {page==="dashboard"   &&<Dashboard    apps={apps} tasks={tasks}/>}
          {page==="applications"&&<ApplicationsPage apps={apps} setApps={setApps} showToast={showToast}/>}
          {page==="tasks"       &&<TasksPage tasks={tasks} setTasks={setTasks} showToast={showToast}/>}
          {page==="profile"     &&<ProfilePage/>}
          {page==="settings"    &&(
            <div className="card fade-up" style={{maxWidth:480}}>
              <div style={{width:64,height:64,margin:"0 0 16px",borderRadius:16,background:C.primarySoft,color:C.primary,display:"grid",placeItems:"center"}}>
                <Icon name="settings" size={28} color={C.primary}/>
              </div>
              <h2 style={{margin:"0 0 6px",fontSize:20,fontWeight:700,color:C.ink}}>Settings</h2>
              <p style={{color:C.muted,fontSize:13,margin:"0 0 16px"}}>Preferences and account settings coming soon.</p>
              <button className="btn btn-primary">Notify me</button>
            </div>
          )}
        </div>
      </div>
      {toast&&<Toast message={toast} onClose={()=>setToast(null)}/>}
    </div>
  );
}
