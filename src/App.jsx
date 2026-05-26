import { useState, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

/* ─────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────── */
const C = {
  pageBg:"#E8ECF8", sidebarBg:"#F2F4FC", cardBg:"#FFFFFF",
  primary:"#6C63FF", primarySoft:"#EEEEFF", primaryDark:"#5A52E0",
  blue:"#3B7FFF", blueSoft:"#EFF6FF", blueText:"#1D4ED8",
  textH:"#0D0D1A", textB:"#3D3D50", textSub:"#7C7C96", textHint:"#ABABC0",
  border:"#E8E8F0",
  green:"#16A34A", greenSoft:"#DCFCE7", greenText:"#15803D",
  orange:"#EA580C", orangeSoft:"#FFF7ED", orangeText:"#C2410C",
  red:"#DC2626", redSoft:"#FEF2F2", redText:"#B91C1C",
  purple:"#7C3AED", purpleSoft:"#F5F3FF", purpleText:"#6D28D9",
};

const STATUS_CFG = {
  Saved:     { dot:C.blue,   badge:{bg:C.blueSoft,   color:C.blueText}   },
  Applied:   { dot:C.green,  badge:{bg:C.greenSoft,  color:C.greenText}  },
  Interview: { dot:C.purple, badge:{bg:C.purpleSoft, color:C.purpleText} },
  Offer:     { dot:C.orange, badge:{bg:C.orangeSoft, color:C.orangeText} },
  Rejected:  { dot:C.red,    badge:{bg:C.redSoft,    color:C.redText}    },
};
const PIE_COLORS = {Saved:C.blue,Applied:C.green,Interview:C.purple,Offer:C.orange,Rejected:C.red};
const STATUS_ORDER = ["Saved","Applied","Interview","Offer","Rejected"];

/* ─────────────────────────────────────────
   GLOBAL CSS
───────────────────────────────────────── */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',system-ui,sans-serif;background:#E8ECF8;color:#3D3D50}
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-thumb{background:#E8E8F0;border-radius:99px}
input,textarea,select,button{font-family:inherit}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideRight{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
@keyframes toastIn{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
.fade-up{animation:fadeUp .25s ease both}
.slide-right{animation:slideRight .22s ease both}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;font-size:13.5px;font-weight:500;color:#7C7C96;cursor:pointer;transition:all .15s;border:none;background:none;width:100%;text-align:left}
.nav-item:hover{background:#EEEEFF;color:#6C63FF}
.nav-item.active{background:#EEEEFF;color:#6C63FF;font-weight:600}
.card{background:#fff;border-radius:16px;border:1px solid #E8E8F0;padding:18px 20px}
.btn-primary{background:#6C63FF;color:#fff;border:none;border-radius:12px;padding:10px 20px;font-size:13.5px;font-weight:600;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:7px}
.btn-primary:hover{background:#5A52E0;transform:translateY(-1px)}
.btn-outline{background:#fff;color:#6C63FF;border:1.5px solid #6C63FF;border-radius:12px;padding:9px 18px;font-size:13.5px;font-weight:600;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:7px}
.btn-outline:hover{background:#EEEEFF}
.btn-ghost{background:none;border:1px solid #E8E8F0;border-radius:10px;padding:7px 14px;font-size:13px;font-weight:500;color:#7C7C96;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:6px}
.btn-ghost:hover{border-color:#6C63FF;color:#6C63FF}
.btn-danger{background:#FEF2F2;color:#DC2626;border:1px solid #fecaca;border-radius:10px;padding:7px 14px;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}
.btn-danger:hover{background:#fee2e2}
.input-field{width:100%;padding:10px 14px;border-radius:10px;border:1.5px solid #E8E8F0;font-size:14px;color:#0D0D1A;background:#fff;outline:none;transition:border-color .15s}
.input-field:focus{border-color:#6C63FF}
.input-field::placeholder{color:#ABABC0}
.status-badge{display:inline-flex;align-items:center;border-radius:20px;padding:3px 10px;font-size:11.5px;font-weight:600;white-space:nowrap}
.app-card{background:#fff;border:1px solid #E8E8F0;border-radius:14px;padding:13px 15px;display:flex;align-items:center;gap:12px;cursor:pointer;transition:all .15s}
.app-card:hover{border-color:#6C63FF;transform:translateY(-1px);box-shadow:0 4px 16px rgba(108,99,255,.08)}
.kanban-card{background:#fff;border:1px solid #E8E8F0;border-radius:12px;padding:12px 13px;cursor:pointer;transition:all .15s;margin-bottom:8px}
.kanban-card:hover{border-color:#6C63FF;box-shadow:0 2px 12px rgba(108,99,255,.1)}
.task-row{background:#fff;border:1px solid #E8E8F0;border-radius:14px;padding:12px 16px;display:flex;align-items:center;gap:12px;transition:all .15s;margin-bottom:8px}
.task-row:hover{border-color:#c4c0f8}
.view-btn{padding:6px 14px;border-radius:8px;font-size:13px;font-weight:500;border:none;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:6px}
.detail-panel{position:fixed;top:0;right:0;bottom:0;width:440px;background:#fff;border-left:1px solid #E8E8F0;z-index:50;display:flex;flex-direction:column;animation:slideRight .22s ease;overflow-y:auto}
.overlay{position:fixed;inset:0;background:rgba(13,13,26,.22);z-index:40;backdrop-filter:blur(2px);animation:fadeUp .2s ease}
.modal-wrap{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(13,13,26,.3);backdrop-filter:blur(3px);animation:fadeUp .18s ease}
.modal-box{background:#fff;border-radius:20px;padding:28px;width:520px;max-width:92vw;box-shadow:0 20px 60px rgba(0,0,0,.14);animation:fadeUp .2s ease}
.toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:#1a2b1a;color:#fff;border-radius:14px;padding:13px 18px;display:flex;align-items:center;gap:10px;z-index:999;min-width:280px;max-width:420px;box-shadow:0 8px 28px rgba(0,0,0,.22);animation:toastIn .22s ease;font-size:13.5px;font-weight:500}
table.dt{width:100%;border-collapse:collapse}
table.dt th{text-align:left;font-size:12px;font-weight:600;color:#7C7C96;padding:10px 14px;border-bottom:1px solid #E8E8F0;white-space:nowrap;background:#F8F8FC}
table.dt td{padding:11px 14px;font-size:13.5px;color:#3D3D50;border-bottom:1px solid #E8E8F0;vertical-align:middle}
table.dt tr:last-child td{border-bottom:none}
table.dt tbody tr:hover td{background:#fafafe;cursor:pointer}
.confirm-box{background:#fff;border-radius:16px;padding:24px;width:380px;max-width:92vw;box-shadow:0 20px 60px rgba(0,0,0,.14);animation:fadeUp .2s ease;text-align:center}
`;

/* ─────────────────────────────────────────
   SEED DATA
───────────────────────────────────────── */
const SEED_APPS = [
  {id:1,company:"Adobe",  role:"UX Design Intern",      status:"Saved",    appliedOn:null,     followBy:"May 18", interviewDate:null,    source:"Company Site",appLink:"",jobDesc:"",notes:"",deadline:"May 18",lastUpdated:"May 1, 2025"},
  {id:2,company:"Notion", role:"Product Design Intern", status:"Applied",  appliedOn:"Apr 20", followBy:"May 5",  interviewDate:null,    source:"Company Site",appLink:"",jobDesc:"",notes:"Applied with portfolio link.",deadline:null,lastUpdated:"Apr 20, 2025"},
  {id:3,company:"Google", role:"UX Research Intern",    status:"Interview",appliedOn:null,     followBy:null,     interviewDate:"May 12",source:"LinkedIn",    appLink:"",jobDesc:"",notes:"Prepare case study.",deadline:null,lastUpdated:"May 2, 2025"},
  {id:4,company:"Spotify",role:"Product Design Intern", status:"Applied",  appliedOn:"Apr 28", followBy:"May 10", interviewDate:"May 12",source:"Company Site",appLink:"https://spotify.com/careers",jobDesc:"As a Product Design Intern, you'll collaborate with cross-functional teams to create intuitive and engaging experiences for millions of Spotify users worldwide. You'll contribute to real projects, conduct user research, iterate on designs, and help shape the future of how the world listens.",notes:"Really excited about Spotify's mission and design culture.\n\nHighlighted relevant coursework and portfolio case study.\n\nMentioned interest in audio & personalization in my cover letter.",deadline:null,lastUpdated:"Apr 28, 2025"},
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
  {id:1,name:"UX Design Focus",    version:"v3",date:"May 10, 2025", tags:["UX","Figma","Research"],active:true},
  {id:2,name:"Product Manager Mix",version:"v2",date:"Apr 20, 2025", tags:["PM","Strategy","Roadmap"],active:false},
  {id:3,name:"General Internship", version:"v1",date:"Apr 1, 2025",  tags:["General","Versatile"],active:false},
];
const ACTIVITY = [
  {id:1,text:"Airbnb sent an offer",        sub:"Product Design Intern",date:"Apr 25",color:C.orange},
  {id:2,text:"Spotify moved to Interview",  sub:"Product Design Intern",date:"May 2", color:C.purple},
  {id:3,text:"Google moved to Interview",   sub:"UX Research Intern",   date:"May 2", color:C.purple},
  {id:4,text:"Adobe saved",                 sub:"UX Design Intern",     date:"May 1", color:C.blue},
  {id:5,text:"Meta application rejected",  sub:"UX Design Intern",     date:"Apr 15",color:C.red},
];

/* ─────────────────────────────────────────
   localStorage HELPERS
───────────────────────────────────────── */
function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

/* ─────────────────────────────────────────
   ICONS
───────────────────────────────────────── */
const Ic = ({d,s=18,c="currentColor",sw=1.75,fill="none"}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d)?d.map((p,i)=><path key={i} d={p}/>):<path d={d}/>}
  </svg>
);
const HomeIc    =({c=C.textSub,s=18})=><Ic s={s} c={c} d={["M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z","M9 21V12h6v9"]}/>;
const FolderIc  =({c=C.textSub,s=18})=><Ic s={s} c={c} d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/>;
const ListIc    =({c=C.textSub,s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.75} strokeLinecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;
const UserIc    =({c=C.textSub,s=18})=><Ic s={s} c={c} d={["M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2","M12 3a4 4 0 100 8 4 4 0 000-8z"]}/>;
const SearchIc  =({c=C.textHint,s=16})=><Ic s={s} c={c} d={["M11 19a8 8 0 100-16 8 8 0 000 16z","M21 21l-4.35-4.35"]}/>;
const PlusIc    =({c="#fff",s=18})=><Ic s={s} c={c} sw={2.5} d="M12 5v14M5 12h14"/>;
const XIc       =({c=C.textSub,s=16})=><Ic s={s} c={c} sw={2} d="M18 6L6 18M6 6l12 12"/>;
const CheckIc   =({c="#fff",s=13})=><Ic s={s} c={c} sw={2.5} d="M20 6L9 17l-5-5"/>;
const ChevDn    =({c=C.textSub,s=16})=><Ic s={s} c={c} d="M6 9l6 6 6-6"/>;
const ChevRt    =({c=C.textHint,s=15})=><Ic s={s} c={c} d="M9 18l6-6-6-6"/>;
const ArrowLt   =({c=C.textH,s=18})=><Ic s={s} c={c} d="M19 12H5M12 5l-7 7 7 7"/>;
const CalIc     =({c=C.primary,s=16})=><Ic s={s} c={c} d={["M8 2v3M16 2v3","M3 8h18","M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z"]}/>;
const CalChk    =({c=C.green,s=16})=><Ic s={s} c={c} d={["M8 2v3M16 2v3","M3 8h18","M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z","M9 14l2 2 4-4"]}/>;
const BellIc    =({c=C.primary,s=16})=><Ic s={s} c={c} d={["M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9","M13.73 21a2 2 0 01-3.46 0"]}/>;
const EditIc    =({c=C.primary,s=15})=><Ic s={s} c={c} d={["M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7","M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"]}/>;
const LinkIc    =({c=C.primary,s=16})=><Ic s={s} c={c} d={["M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71","M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"]}/>;
const FileIc    =({c=C.purple,s=16})=><Ic s={s} c={c} d={["M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z","M14 2v6h6","M16 13H8","M16 17H8","M10 9H8"]}/>;
const UsersIc   =({c=C.purple,s=16})=><Ic s={s} c={c} d={["M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2","M9 3a4 4 0 100 8 4 4 0 000-8z","M23 21v-2a4 4 0 00-3-3.87","M16 3.13a4 4 0 010 7.75"]}/>;
const TrashIc   =({c=C.red,s=16})=><Ic s={s} c={c} d={["M3 6h18","M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"]}/>;
const KanbanIc  =({c=C.textSub,s=16})=><Ic s={s} c={c} d={["M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"]}/>;
const TableIc   =({c=C.textSub,s=16})=><Ic s={s} c={c} d={["M3 3h18v18H3z","M3 9h18","M3 15h18","M9 3v18","M15 3v18"]}/>;
const SettingsIc=({c=C.textSub,s=18})=><Ic s={s} c={c} d={["M12 15a3 3 0 100-6 3 3 0 000 6z","M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"]}/>;
const UploadIc  =({c=C.primary,s=16})=><Ic s={s} c={c} d={["M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4","M17 8l-5-5-5 5","M12 3v12"]}/>;
const ExternalIc=({c=C.blue,s=14})=><Ic s={s} c={c} d={["M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6","M15 3h6v6","M10 14L21 3"]}/>;

/* ─────────────────────────────────────────
   BRAND LOGOS
───────────────────────────────────────── */
const BRANDS = {
  Spotify:{bg:"#1DB954",fg:"#fff",l:"S"},Google:{bg:"#fff",fg:"#4285F4",l:"G",border:`1px solid ${C.border}`},
  Apple:{bg:"#000",fg:"#fff",l:""},Notion:{bg:"#000",fg:"#fff",l:"N"},
  Airbnb:{bg:"#FF5A5F",fg:"#fff",l:"✦"},Meta:{bg:"#0668E1",fg:"#fff",l:"M"},
  Adobe:{bg:"#FA0F00",fg:"#fff",l:"A"},Slack:{bg:"#4A154B",fg:"#fff",l:"#"},
  Microsoft:{bg:"#F25022",fg:"#fff",l:"⊞"},
};
function Logo({company,size=40}){
  const b=BRANDS[company]||{bg:C.primary,fg:"#fff",l:company[0]};
  return <div style={{width:size,height:size,borderRadius:Math.round(size*.27),background:b.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.38,fontWeight:700,color:b.fg,flexShrink:0,border:b.border||"none",fontFamily:"system-ui,sans-serif"}}>{b.l||company[0]}</div>;
}
function Badge({status}){
  const cfg=STATUS_CFG[status]||STATUS_CFG.Applied;
  return <span className="status-badge" style={{background:cfg.badge.bg,color:cfg.badge.color}}>{status}</span>;
}

/* ─────────────────────────────────────────
   SHARED UI
───────────────────────────────────────── */
function Toast({message,onClose}){
  useEffect(()=>{const t=setTimeout(onClose,3400);return()=>clearTimeout(t);},[]);
  return(
    <div className="toast">
      <div style={{width:26,height:26,borderRadius:"50%",background:C.green,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><CheckIc/></div>
      <span style={{flex:1}}>{message}</span>
      <button onClick={onClose} style={{background:"none",border:"none",color:"rgba(255,255,255,.5)",fontSize:18,lineHeight:1,cursor:"pointer"}}>×</button>
    </div>
  );
}
function SearchBar({value,onChange,placeholder="Search company or role…"}){
  return(
    <div style={{position:"relative"}}>
      <div style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}><SearchIc/></div>
      <input className="input-field" style={{paddingLeft:36}} value={value} onChange={onChange} placeholder={placeholder}/>
    </div>
  );
}
function SectionHdr({title,action}){
  return(
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
      <h3 style={{fontSize:15,fontWeight:700,color:C.textH,margin:0}}>{title}</h3>
      {action}
    </div>
  );
}
function IBox({icon,bg,size=34}){
  return <div style={{width:size,height:size,borderRadius:9,background:bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{icon}</div>;
}
function Confirm({message,onConfirm,onCancel}){
  return(
    <div className="modal-wrap">
      <div className="confirm-box">
        <div style={{width:48,height:48,borderRadius:"50%",background:C.redSoft,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}><TrashIc c={C.red} s={22}/></div>
        <p style={{fontSize:15,fontWeight:600,color:C.textH,marginBottom:8}}>Delete this?</p>
        <p style={{fontSize:13.5,color:C.textSub,marginBottom:20}}>{message}</p>
        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          <button className="btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   APP FORM  (Add & Edit)
───────────────────────────────────────── */
const EMPTY_APP_FORM = {company:"",role:"",status:"Applied",appliedOn:"",followBy:"",interviewDate:"",deadline:"",source:"Company Site",appLink:"",jobDesc:"",notes:""};
function AppForm({initial,onSave,onClose,title}){
  const [f,setF]=useState(initial||EMPTY_APP_FORM);
  const set=k=>e=>setF(p=>({...p,[k]:e.target.value}));
  const valid=f.company.trim()&&f.role.trim();
  return(
    <div className="modal-wrap">
      <div className="modal-box" style={{maxHeight:"88vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h3 style={{fontSize:18,fontWeight:800,color:C.textH}}>{title}</h3>
          <button onClick={onClose} style={{background:C.pageBg,border:"none",borderRadius:"50%",width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><XIc/></button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {[["Company *","company"],["Position *","role"],["Applied on","appliedOn"],["Follow up by","followBy"],["Interview date","interviewDate"],["Deadline","deadline"],["Application link","appLink"],["Source","source"]].map(([label,key])=>(
            <div key={key}>
              <label style={{fontSize:12.5,fontWeight:600,color:C.textSub,display:"block",marginBottom:5}}>{label}</label>
              <input className="input-field" placeholder={label.replace(" *","")} value={f[key]} onChange={set(key)}/>
            </div>
          ))}
          <div>
            <label style={{fontSize:12.5,fontWeight:600,color:C.textSub,display:"block",marginBottom:5}}>Status *</label>
            <select className="input-field" value={f.status} onChange={set("status")}>
              {STATUS_ORDER.map(s=><option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div style={{marginTop:12}}>
          <label style={{fontSize:12.5,fontWeight:600,color:C.textSub,display:"block",marginBottom:5}}>Job Description</label>
          <textarea className="input-field" rows={3} placeholder="Paste job description…" value={f.jobDesc} onChange={set("jobDesc")} style={{resize:"vertical"}}/>
        </div>
        <div style={{marginTop:12}}>
          <label style={{fontSize:12.5,fontWeight:600,color:C.textSub,display:"block",marginBottom:5}}>Notes</label>
          <textarea className="input-field" rows={3} placeholder="Any notes about this application…" value={f.notes} onChange={set("notes")} style={{resize:"vertical"}}/>
        </div>
        <div style={{display:"flex",gap:10,marginTop:20}}>
          <button className="btn-outline" style={{flex:1,justifyContent:"center"}} onClick={onClose}>Cancel</button>
          <button className="btn-primary" style={{flex:1,justifyContent:"center",opacity:valid?1:.5}} onClick={()=>valid&&onSave(f)}>Save</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   TASK FORM  (Add & Edit)
───────────────────────────────────────── */
const EMPTY_TASK_FORM={title:"",company:"",role:"",due:"",notes:"",type:"calendar"};
function TaskForm({initial,onSave,onClose,title}){
  const [f,setF]=useState(initial||EMPTY_TASK_FORM);
  const set=k=>e=>setF(p=>({...p,[k]:e.target.value}));
  const valid=f.title.trim()&&f.company.trim();
  return(
    <div className="modal-wrap">
      <div className="modal-box" style={{width:440}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h3 style={{fontSize:18,fontWeight:800,color:C.textH}}>{title}</h3>
          <button onClick={onClose} style={{background:C.pageBg,border:"none",borderRadius:"50%",width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><XIc/></button>
        </div>
        {[["Task title *","title"],["Company *","company"],["Role","role"],["Due date","due"]].map(([label,key])=>(
          <div key={key} style={{marginBottom:12}}>
            <label style={{fontSize:12.5,fontWeight:600,color:C.textSub,display:"block",marginBottom:5}}>{label}</label>
            <input className="input-field" placeholder={label.replace(" *","")} value={f[key]} onChange={set(key)}/>
          </div>
        ))}
        <div style={{marginBottom:12}}>
          <label style={{fontSize:12.5,fontWeight:600,color:C.textSub,display:"block",marginBottom:5}}>Type</label>
          <select className="input-field" value={f.type} onChange={set("type")}>
            <option value="calendar">Deadline / Follow-up</option>
            <option value="person">Interview / Meeting</option>
          </select>
        </div>
        <div style={{marginBottom:20}}>
          <label style={{fontSize:12.5,fontWeight:600,color:C.textSub,display:"block",marginBottom:5}}>Notes</label>
          <textarea className="input-field" rows={3} placeholder="Any notes…" value={f.notes} onChange={set("notes")} style={{resize:"vertical"}}/>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button className="btn-outline" style={{flex:1,justifyContent:"center"}} onClick={onClose}>Cancel</button>
          <button className="btn-primary" style={{flex:1,justifyContent:"center",opacity:valid?1:.5}} onClick={()=>valid&&onSave(f)}>Save</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   APPLICATION DETAIL PANEL
───────────────────────────────────────── */
function AppDetail({app,allApps,onClose,onUpdateStatus,onEdit,onDelete,showToast}){
  const [showStatus,setShowStatus]=useState(false);
  const [selStatus,setSelStatus]=useState(app.status);
  const [editingNotes,setEditingNotes]=useState(false);
  const [notesVal,setNotesVal]=useState(app.notes||"");
  const [expanded,setExpanded]=useState(false);
  const current=allApps.find(a=>a.id===app.id)||app;

  const handleUpdate=()=>{
    onUpdateStatus(current.id,selStatus);
    setShowStatus(false);
    showToast(`${current.company} moved to ${selStatus}!`);
  };
  const handleSaveNotes=()=>{
    onEdit({...current,notes:notesVal,lastUpdated:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})});
    setEditingNotes(false);
    showToast("Notes saved!");
  };

  const infoItems=[
    {icon:<CalChk c={C.green} s={18}/>,bg:"#F0FDF4",label:"Applied on",  value:current.appliedOn||"—",     color:C.green},
    {icon:<CalIc  c={C.orange} s={18}/>,bg:C.orangeSoft,label:"Follow up", value:current.followBy||"—",      color:C.orange},
    {icon:<UsersIc c={C.purple} s={18}/>,bg:C.purpleSoft,label:"Interview",value:current.interviewDate||"—", color:C.purple},
    {icon:<LinkIc  c={C.blue} s={18}/>,bg:C.blueSoft,label:"Source",     value:current.source||"—",         color:C.blue},
  ];

  return(
    <>
      <div className="overlay" onClick={onClose}/>
      <div className="detail-panel">
        {/* header */}
        <div style={{padding:"22px 24px 18px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
            <button onClick={onClose} style={{background:C.pageBg,border:"none",borderRadius:"50%",width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
              <ArrowLt s={17}/>
            </button>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <button className="btn-ghost" style={{padding:"6px 11px",fontSize:12}} onClick={()=>onEdit(current)}>
                <EditIc s={14}/> Edit
              </button>
              <button className="btn-danger" style={{padding:"6px 11px",fontSize:12}} onClick={()=>onDelete(current.id)}>
                <TrashIc s={14}/> Delete
              </button>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:16}}>
            <Logo company={current.company} size={54}/>
            <div>
              <div style={{fontSize:20,fontWeight:800,color:C.textH,letterSpacing:"-0.4px",marginBottom:3}}>{current.company}</div>
              <div style={{fontSize:13.5,color:C.textSub,marginBottom:7}}>{current.role}</div>
              <Badge status={current.status}/>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,background:C.pageBg,borderRadius:12,padding:"12px 10px"}}>
            {infoItems.map(it=>(
              <div key={it.label} style={{textAlign:"center"}}>
                <div style={{width:32,height:32,borderRadius:8,background:it.bg,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 5px"}}>{it.icon}</div>
                <div style={{fontSize:10,color:C.textSub,marginBottom:1,fontWeight:500}}>{it.label}</div>
                <div style={{fontSize:11,fontWeight:700,color:it.color}}>{it.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* body */}
        <div style={{padding:"18px 24px",flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:12}}>
          {/* app link */}
          <div className="card" style={{padding:"13px 15px"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <IBox icon={<LinkIc c={C.primary} s={16}/>} bg={C.primarySoft}/>
              <span style={{flex:1,fontWeight:600,fontSize:14,color:C.textH}}>Application Link</span>
              {current.appLink
                ? <a href={current.appLink} target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",gap:5,background:C.pageBg,border:"none",borderRadius:20,padding:"5px 12px",fontSize:12,color:C.blue,fontWeight:600,textDecoration:"none"}}>Open <ExternalIc/></a>
                : <span style={{fontSize:12,color:C.textHint}}>Not added</span>}
            </div>
          </div>

          {/* job desc */}
          {current.jobDesc&&(
            <div className="card" style={{padding:"13px 15px"}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <IBox icon={<FileIc c={C.purple} s={16}/>} bg={C.purpleSoft}/>
                <span style={{fontWeight:600,fontSize:14,color:C.textH}}>Job Description</span>
              </div>
              <p style={{fontSize:13,color:C.textB,lineHeight:1.7}}>{expanded?current.jobDesc:current.jobDesc.slice(0,160)+"…"}</p>
              <button onClick={()=>setExpanded(!expanded)} style={{background:"none",border:"none",color:C.primary,fontSize:12.5,fontWeight:600,marginTop:6,cursor:"pointer",padding:0}}>{expanded?"Show less":"Show more"}</button>
            </div>
          )}

          {/* notes */}
          <div className="card" style={{padding:"13px 15px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <IBox icon={<FileIc c={C.purple} s={16}/>} bg={C.purpleSoft}/>
                <span style={{fontWeight:600,fontSize:14,color:C.textH}}>Notes</span>
              </div>
              {!editingNotes
                ? <button style={{background:"none",border:"none",color:C.primary,fontSize:12.5,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:4}} onClick={()=>setEditingNotes(true)}><EditIc/> Edit</button>
                : <div style={{display:"flex",gap:6}}>
                    <button className="btn-ghost" style={{padding:"4px 10px",fontSize:12}} onClick={()=>setEditingNotes(false)}>Cancel</button>
                    <button className="btn-primary" style={{padding:"4px 10px",fontSize:12}} onClick={handleSaveNotes}>Save</button>
                  </div>}
            </div>
            {editingNotes
              ? <textarea className="input-field" rows={5} value={notesVal} onChange={e=>setNotesVal(e.target.value)} style={{resize:"vertical"}} autoFocus/>
              : <><p style={{fontSize:13,color:C.textB,lineHeight:1.75,whiteSpace:"pre-line"}}>{current.notes||<span style={{color:C.textHint}}>No notes yet. Click Edit to add.</span>}</p>
                  {current.lastUpdated&&<p style={{fontSize:11,color:C.textHint,marginTop:8}}>Last updated {current.lastUpdated}</p>}</>}
          </div>
        </div>

        {/* CTAs */}
        <div style={{padding:"16px 24px",borderTop:`1px solid ${C.border}`,display:"flex",gap:10}}>
          <button className="btn-primary" style={{flex:1,justifyContent:"center"}} onClick={()=>setShowStatus(true)}>Update Status</button>
          <button className="btn-outline" style={{flex:1,justifyContent:"center"}}><BellIc/> Reminder</button>
        </div>

        {/* status modal */}
        {showStatus&&(
          <div className="modal-wrap">
            <div className="modal-box" style={{width:380}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                <h3 style={{fontSize:18,fontWeight:800,color:C.textH}}>Update Status</h3>
                <button onClick={()=>setShowStatus(false)} style={{background:C.pageBg,border:"none",borderRadius:"50%",width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><XIc/></button>
              </div>
              <p style={{fontSize:12.5,color:C.textSub,marginBottom:12}}>Select new status</p>
              {STATUS_ORDER.map(s=>{
                const cfg=STATUS_CFG[s];const chosen=selStatus===s;
                return(
                  <div key={s} onClick={()=>setSelStatus(s)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 13px",border:`${chosen?"2px":"1px"} solid ${chosen?C.primary:C.border}`,borderRadius:11,marginBottom:8,cursor:"pointer",background:chosen?C.primarySoft:C.cardBg,transition:"all .12s"}}>
                    <div style={{width:9,height:9,borderRadius:"50%",background:cfg.dot}}/>
                    <span style={{flex:1,fontSize:14,fontWeight:chosen?600:400,color:C.textH}}>{s}</span>
                    <div style={{width:18,height:18,borderRadius:"50%",border:`2px solid ${chosen?C.primary:C.border}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                      {chosen&&<div style={{width:9,height:9,borderRadius:"50%",background:C.primary}}/>}
                    </div>
                  </div>
                );
              })}
              <button className="btn-primary" style={{width:"100%",justifyContent:"center",marginTop:10,padding:"13px"}} onClick={handleUpdate}>Update</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ─────────────────────────────────────────
   DASHBOARD
───────────────────────────────────────── */
function Dashboard({apps,tasks}){
  const counts=STATUS_ORDER.reduce((a,s)=>{a[s]=apps.filter(x=>x.status===s).length;return a},{});
  const pieData=STATUS_ORDER.filter(s=>counts[s]>0).map(s=>({name:s,value:counts[s]}));
  const upcoming=tasks.filter(t=>!t.done).slice(0,4);
  const total=apps.length;
  const successRate=total>0?Math.round((counts.Offer||0)/total*100):0;
  const stats=[
    {label:"Total Applications",value:total,         color:C.primary,bg:C.primarySoft},
    {label:"Interviews",        value:counts.Interview||0,color:C.purple, bg:C.purpleSoft},
    {label:"Offers",            value:counts.Offer||0,   color:C.orange, bg:C.orangeSoft},
    {label:"Success Rate",      value:successRate+"%",   color:C.green,  bg:C.greenSoft},
  ];
  return(
    <div className="fade-up" style={{display:"flex",flexDirection:"column",gap:22}}>
      {/* welcome banner */}
      <div style={{background:`linear-gradient(135deg,${C.primary} 0%,${C.blue} 100%)`,borderRadius:20,padding:"28px 32px",color:"#fff",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:-20,top:-20,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,.07)"}}/>
        <div style={{position:"absolute",right:60,bottom:-40,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,.05)"}}/>
        <p style={{fontSize:14,opacity:.8,marginBottom:4,fontWeight:500}}>Welcome back,</p>
        <h2 style={{fontSize:26,fontWeight:800,letterSpacing:"-0.5px",marginBottom:6}}>Morgan Smith 👋</h2>
        <p style={{fontSize:13.5,opacity:.75}}>You have {upcoming.length} upcoming tasks this week.</p>
      </div>
      {/* stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {stats.map(s=>(
          <div key={s.label} style={{background:C.cardBg,border:`1px solid ${C.border}`,borderRadius:16,padding:"18px 20px"}}>
            <div style={{width:38,height:38,borderRadius:10,background:s.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:10}}>
              <div style={{width:14,height:14,borderRadius:"50%",background:s.color}}/>
            </div>
            <div style={{fontSize:30,fontWeight:800,color:s.color,lineHeight:1,letterSpacing:"-1px"}}>{s.value}</div>
            <div style={{fontSize:12.5,color:C.textSub,fontWeight:500,marginTop:4}}>{s.label}</div>
          </div>
        ))}
      </div>
      {/* chart + timeline */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div className="card">
          <SectionHdr title="Status Breakdown"/>
          <div style={{height:190}}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="40%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={3} dataKey="value">
                  {pieData.map(e=><Cell key={e.name} fill={PIE_COLORS[e.name]}/>)}
                </Pie>
                <Tooltip contentStyle={{borderRadius:10,border:`1px solid ${C.border}`,fontSize:13}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{display:"flex",flexWrap:"wrap",gap:"6px 14px",marginTop:4}}>
            {pieData.map(e=>(
              <div key={e.name} style={{display:"flex",alignItems:"center",gap:6,fontSize:12.5}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:PIE_COLORS[e.name]}}/>
                <span style={{color:C.textSub}}>{e.name}</span>
                <span style={{fontWeight:600,color:C.textH}}>{e.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <SectionHdr title="Recent Activity"/>
          {ACTIVITY.map((item,i)=>(
            <div key={item.id} style={{display:"flex",gap:12}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                <div style={{width:9,height:9,borderRadius:"50%",background:item.color,flexShrink:0,marginTop:4}}/>
                {i<ACTIVITY.length-1&&<div style={{width:1,background:C.border,flex:1,minHeight:18,margin:"3px auto"}}/>}
              </div>
              <div style={{paddingBottom:14}}>
                <div style={{fontSize:13.5,fontWeight:600,color:C.textH}}>{item.text}</div>
                <div style={{fontSize:12,color:C.textSub,marginTop:1}}>{item.sub} · {item.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* upcoming tasks */}
      <div className="card">
        <SectionHdr title="Upcoming Tasks"/>
        {upcoming.length===0&&<p style={{color:C.textHint,fontSize:13}}>No upcoming tasks — you're all caught up!</p>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10}}>
          {upcoming.map(t=>(
            <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:C.pageBg,borderRadius:12,border:`1px solid ${C.border}`}}>
              <Logo company={t.company} size={36}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13.5,fontWeight:600,color:C.textH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.title}</div>
                <div style={{fontSize:12,color:C.textSub,marginTop:1,display:"flex",alignItems:"center",gap:4}}><CalIc c={C.orange} s={12}/>{t.due}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   APPLICATIONS PAGE
───────────────────────────────────────── */
function ApplicationsPage({apps,setApps,showToast}){
  const [search,setSearch]=useState("");
  const [view,setView]=useState("kanban");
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
    const app={id:Date.now(),...form,lastUpdated:now};
    setApps(p=>[app,...p]);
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
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
        <div style={{flex:1}}><SearchBar value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <div style={{display:"flex",background:C.cardBg,border:`1px solid ${C.border}`,borderRadius:10,padding:3,gap:2}}>
          {[["kanban","Kanban",<KanbanIc/>],["table","Table",<TableIc/>]].map(([id,label,icon])=>(
            <button key={id} className="view-btn" onClick={()=>setView(id)} style={{background:view===id?C.primary:"transparent",color:view===id?"#fff":C.textSub}}>
              {icon}{label}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={()=>setShowAdd(true)}><PlusIc/>Add Application</button>
      </div>

      {/* KANBAN */}
      {view==="kanban"&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,alignItems:"start"}}>
          {STATUS_ORDER.map(status=>{
            const cfg=STATUS_CFG[status];
            const col=filtered.filter(a=>a.status===status);
            return(
              <div key={status}>
                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10,padding:"0 2px"}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:cfg.dot}}/>
                  <span style={{fontSize:13,fontWeight:700,color:C.textH}}>{status}</span>
                  <span style={{fontSize:12,background:C.border,color:C.textSub,borderRadius:10,padding:"1px 7px",fontWeight:600,marginLeft:"auto"}}>{col.length}</span>
                </div>
                {col.map(app=>(
                  <div key={app.id} className="kanban-card" onClick={()=>setSelApp(app)}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                      <Logo company={app.company} size={28}/>
                      <div style={{minWidth:0}}>
                        <div style={{fontSize:13,fontWeight:700,color:C.textH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{app.company}</div>
                        <div style={{fontSize:11,color:C.textSub,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{app.role}</div>
                      </div>
                    </div>
                    {app.appliedOn&&<div style={{fontSize:11,color:C.textSub,display:"flex",alignItems:"center",gap:4}}><CalChk c={C.green} s={11}/>{app.appliedOn}</div>}
                    {app.followBy&&<div style={{fontSize:11,color:C.orange,display:"flex",alignItems:"center",gap:4,marginTop:3}}><CalIc c={C.orange} s={11}/>{app.followBy}</div>}
                    {app.interviewDate&&<div style={{fontSize:11,color:C.purple,display:"flex",alignItems:"center",gap:4,marginTop:3}}><UsersIc c={C.purple} s={11}/>{app.interviewDate}</div>}
                  </div>
                ))}
                <button onClick={()=>setShowAdd(true)} style={{width:"100%",background:"none",border:`1.5px dashed ${C.border}`,borderRadius:12,padding:"9px",fontSize:12.5,color:C.textHint,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:5,marginTop:4,transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=C.primary;e.currentTarget.style.color=C.primary;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.color=C.textHint;}}>
                  <PlusIc c="currentColor" s={14}/> Add
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE */}
      {view==="table"&&(
        <div className="card" style={{padding:0,overflow:"hidden"}}>
          <div style={{overflowX:"auto"}}>
            <table className="dt">
              <thead><tr>
                <th style={{width:200}}>Company</th><th>Role</th><th>Status</th>
                <th>Applied</th><th>Follow Up</th><th>Interview</th><th>Source</th>
              </tr></thead>
              <tbody>
                {filtered.map(app=>(
                  <tr key={app.id} onClick={()=>setSelApp(app)}>
                    <td><div style={{display:"flex",alignItems:"center",gap:10}}><Logo company={app.company} size={28}/><span style={{fontWeight:600,color:C.textH}}>{app.company}</span></div></td>
                    <td style={{color:C.textSub}}>{app.role}</td>
                    <td><Badge status={app.status}/></td>
                    <td style={{color:C.textSub}}>{app.appliedOn||"—"}</td>
                    <td style={{color:app.followBy?C.orange:C.textHint}}>{app.followBy||"—"}</td>
                    <td style={{color:app.interviewDate?C.purple:C.textHint}}>{app.interviewDate||"—"}</td>
                    <td style={{color:C.textSub}}>{app.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* modals & panels */}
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

/* ─────────────────────────────────────────
   TASKS PAGE
───────────────────────────────────────── */
function TasksPage({tasks,setTasks,showToast}){
  const [search,setSearch]=useState("");
  const [showAdd,setShowAdd]=useState(false);
  const [editTask,setEditTask]=useState(null);
  const [deleteId,setDeleteId]=useState(null);
  const [expandedTask,setExpandedTask]=useState(null);

  const f=t=>t.title.toLowerCase().includes(search.toLowerCase())||t.company.toLowerCase().includes(search.toLowerCase());
  const filtered=tasks.filter(f);
  const todayTasks=filtered.filter(t=>!t.done&&t.due==="May 10, 2025");
  const upcoming  =filtered.filter(t=>!t.done&&t.due!=="May 10, 2025");
  const done      =filtered.filter(t=>t.done);

  const toggle=id=>{
    const task=tasks.find(t=>t.id===id);
    setTasks(p=>p.map(t=>t.id===id?{...t,done:!t.done}:t));
    if(!task.done) showToast(`"${task.title}" marked as completed!`);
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

  const TaskRow=({task})=>{
    const subIcon=task.done?<CalChk c={C.green} s={13}/>:task.type==="calendar"?<CalIc c={C.orange} s={13}/>:<UsersIc c={C.purple} s={13}/>;
    const isExpanded=expandedTask===task.id;
    return(
      <div className="task-row" style={{flexDirection:"column",alignItems:"stretch",cursor:"default"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <Logo company={task.company} size={38}/>
          <div style={{flex:1,minWidth:0,cursor:"pointer"}} onClick={()=>setExpandedTask(isExpanded?null:task.id)}>
            <div style={{fontSize:14,fontWeight:600,color:C.textH,marginBottom:2,textDecoration:task.done?"line-through":""}}>{task.title}</div>
            <div style={{fontSize:12.5,color:C.textSub,marginBottom:4}}>{task.role}</div>
            <div style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:C.textSub}}>{subIcon}{task.due}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <button className="btn-ghost" style={{padding:"5px 9px"}} onClick={()=>setEditTask(task)}><EditIc s={14}/></button>
            <button className="btn-danger" style={{padding:"5px 9px"}} onClick={()=>setDeleteId(task.id)}><TrashIc s={14}/></button>
            <div onClick={()=>toggle(task.id)} style={{width:24,height:24,borderRadius:"50%",background:task.done?C.green:"transparent",border:`2px solid ${task.done?C.green:C.border}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .15s"}}>
              {task.done&&<CheckIc/>}
            </div>
          </div>
        </div>
        {isExpanded&&task.notes&&(
          <div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${C.border}`,fontSize:13,color:C.textB,lineHeight:1.7}}>
            {task.notes}
          </div>
        )}
      </div>
    );
  };

  const Section=({label,count,dotColor,items})=>(
    <div style={{marginBottom:24}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
        <div style={{width:9,height:9,borderRadius:"50%",background:dotColor}}/>
        <span style={{fontSize:14,fontWeight:700,color:C.textH}}>{label}</span>
        <span style={{fontSize:12,background:C.border,color:C.textSub,borderRadius:10,padding:"1px 8px",fontWeight:600}}>{count}</span>
      </div>
      {items.length===0&&<p style={{fontSize:13,color:C.textHint,paddingLeft:4}}>None here.</p>}
      {items.map(t=><TaskRow key={t.id} task={t}/>)}
    </div>
  );

  return(
    <div className="fade-up">
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
        <div style={{flex:1}}><SearchBar value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <button className="btn-primary" onClick={()=>setShowAdd(true)}><PlusIc/>Add Task</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        <div>
          {todayTasks.length>0&&<Section label="Today" count={todayTasks.length} dotColor={C.red} items={todayTasks}/>}
          <Section label="Upcoming" count={upcoming.length} dotColor={C.primary} items={upcoming}/>
        </div>
        <div>
          <Section label="Completed" count={done.length} dotColor={C.green} items={done}/>
        </div>
      </div>
      {showAdd&&<TaskForm title="Add Task" onSave={addTask} onClose={()=>setShowAdd(false)}/>}
      {editTask&&<TaskForm title="Edit Task" initial={editTask} onSave={saveEdit} onClose={()=>setEditTask(null)}/>}
      {deleteId&&<Confirm message="This will permanently remove the task." onConfirm={confirmDelete} onCancel={()=>setDeleteId(null)}/>}
    </div>
  );
}

/* ─────────────────────────────────────────
   PROFILE PAGE
───────────────────────────────────────── */
function ProfilePage(){
  const [resumes,setResumes]=useState(()=>load("af_resumes",SEED_RESUMES));
  useEffect(()=>save("af_resumes",resumes),[resumes]);

  const setActive=id=>setResumes(p=>p.map(r=>({...r,active:r.id===id})));

  return(
    <div className="fade-up" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,alignItems:"start"}}>
      {/* profile card */}
      <div className="card" style={{gridColumn:"span 2",display:"flex",alignItems:"center",gap:20}}>
        <div style={{width:72,height:72,borderRadius:"50%",background:`linear-gradient(135deg,${C.primary},${C.blue})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,fontWeight:800,color:"#fff",flexShrink:0}}>MS</div>
        <div style={{flex:1}}>
          <div style={{fontSize:22,fontWeight:800,color:C.textH,letterSpacing:"-0.4px",marginBottom:3}}>Morgan Smith</div>
          <div style={{fontSize:14,color:C.textSub}}>morgan@email.com · UCLA · Class of 2025</div>
        </div>
        <button className="btn-outline"><EditIc/>Edit Profile</button>
      </div>

      {/* resume versions */}
      <div className="card">
        <SectionHdr title="Resume Versions" action={
          <label className="btn-primary" style={{padding:"6px 13px",fontSize:12,cursor:"pointer"}}>
            <UploadIc c="#fff" s={13}/> Upload
            <input type="file" accept=".pdf,.doc,.docx" style={{display:"none"}} onChange={e=>{
              const file=e.target.files?.[0];if(!file)return;
              const newR={id:Date.now(),name:file.name.replace(/\.[^.]+$/,""),version:`v${resumes.length+1}`,date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}),tags:["New"],active:false};
              setResumes(p=>[...p,newR]);
            }}/>
          </label>
        }/>
        {resumes.map(r=>(
          <div key={r.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:11,marginBottom:8,background:r.active?C.primarySoft:C.pageBg,border:`1px solid ${r.active?C.primary+"44":C.border}`}}>
            <div style={{width:36,height:44,borderRadius:7,background:r.active?C.primary:C.border,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <FileIc c={r.active?"#fff":C.textSub} s={16}/>
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:13.5,fontWeight:600,color:C.textH}}>{r.name}</div>
              <div style={{fontSize:12,color:C.textSub,marginTop:1}}>{r.version} · {r.date}</div>
              <div style={{display:"flex",gap:4,marginTop:5,flexWrap:"wrap"}}>
                {r.tags.map(tag=><span key={tag} style={{fontSize:10.5,background:r.active?C.primary+"22":C.border,color:r.active?C.primaryDark:C.textSub,borderRadius:6,padding:"2px 7px",fontWeight:500}}>{tag}</span>)}
              </div>
            </div>
            {r.active
              ?<span style={{fontSize:11,background:C.primary,color:"#fff",borderRadius:6,padding:"3px 8px",fontWeight:600,flexShrink:0}}>Active</span>
              :<button className="btn-ghost" style={{padding:"4px 10px",fontSize:12}} onClick={()=>setActive(r.id)}>Set active</button>}
          </div>
        ))}
      </div>

      {/* settings */}
      <div className="card">
        <SectionHdr title="Account Settings"/>
        {["Notification Preferences","Import Data from Spreadsheet","Export All Data","Connected Accounts","Privacy Settings","Sign Out"].map(item=>(
          <div key={item} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 4px",borderBottom:`1px solid ${C.border}`,cursor:"pointer"}}>
            <span style={{fontSize:14,color:item==="Sign Out"?C.red:C.textH,fontWeight:item==="Sign Out"?600:400}}>{item}</span>
            {item!=="Sign Out"&&<ChevRt/>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   SIDEBAR
───────────────────────────────────────── */
function Sidebar({active,onChange,apps}){
  const nav=[
    {id:"dashboard",   label:"Dashboard",   icon:({c})=><HomeIc c={c} s={17}/>},
    {id:"applications",label:"Applications",icon:({c})=><FolderIc c={c} s={17}/>},
    {id:"tasks",       label:"Tasks",       icon:({c})=><ListIc c={c} s={17}/>},
    {id:"profile",     label:"Profile",     icon:({c})=><UserIc c={c} s={17}/>},
    {id:"settings",    label:"Settings",    icon:({c})=><SettingsIc c={c} s={17}/>},
  ];
  return(
    <div style={{width:220,flexShrink:0,background:C.sidebarBg,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",height:"100vh",position:"sticky",top:0,padding:"20px 12px",overflowY:"auto"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"6px 8px",marginBottom:28}}>
        <div style={{width:32,height:32,borderRadius:9,background:`linear-gradient(135deg,${C.primary},${C.blue})`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:800,fontSize:15,flexShrink:0}}>A</div>
        <span style={{fontSize:17,fontWeight:800,color:C.textH,letterSpacing:"-0.4px"}}>ApplyFlow</span>
      </div>
      <div style={{background:C.primarySoft,borderRadius:12,padding:"12px 14px",marginBottom:22}}>
        <div style={{display:"flex",justifyContent:"space-between"}}>
          {[["Total",apps.length,C.primary],["Interviews",apps.filter(a=>a.status==="Interview").length,C.purple],["Offers",apps.filter(a=>a.status==="Offer").length,C.orange]].map(([label,val,color])=>(
            <div key={label} style={{textAlign:"center"}}>
              <div style={{fontSize:20,fontWeight:800,color}}>{val}</div>
              <div style={{fontSize:11,color:C.textSub,fontWeight:500}}>{label}</div>
            </div>
          ))}
        </div>
      </div>
      <nav style={{display:"flex",flexDirection:"column",gap:2,flex:1}}>
        {nav.map(item=>{
          const isActive=active===item.id;
          const c=isActive?C.primary:C.textSub;
          return <button key={item.id} className={`nav-item ${isActive?"active":""}`} onClick={()=>onChange(item.id)}><item.icon c={c}/>{item.label}</button>;
        })}
      </nav>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 8px",borderTop:`1px solid ${C.border}`,marginTop:12}}>
        <div style={{width:32,height:32,borderRadius:"50%",background:C.primarySoft,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:C.primary,flexShrink:0}}>MS</div>
        <div style={{minWidth:0}}>
          <div style={{fontSize:13,fontWeight:600,color:C.textH,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>Morgan Smith</div>
          <div style={{fontSize:11,color:C.textSub}}>Pro plan</div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   ROOT
───────────────────────────────────────── */
export default function App(){
  const [page,setPage]  =useState("dashboard");
  const [apps,setApps]  =useState(()=>load("af_apps",SEED_APPS));
  const [tasks,setTasks]=useState(()=>load("af_tasks",SEED_TASKS));
  const [toast,setToast]=useState(null);

  // persist on every change
  useEffect(()=>save("af_apps",apps),[apps]);
  useEffect(()=>save("af_tasks",tasks),[tasks]);

  const showToast=msg=>setToast(msg);

  const PAGE_TITLES={dashboard:"Dashboard",applications:"Applications",tasks:"Tasks",profile:"Profile & Resume",settings:"Settings"};

  useEffect(()=>{
    if(!document.getElementById("__af_css__")){
      const s=document.createElement("style");s.id="__af_css__";s.textContent=GLOBAL_CSS;document.head.appendChild(s);
    }
  },[]);

  return(
    <div style={{display:"flex",minHeight:"100vh",background:C.pageBg}}>
      <Sidebar active={page} onChange={setPage} apps={apps}/>
      <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column"}}>
        {/* topbar */}
        <div style={{background:C.cardBg,borderBottom:`1px solid ${C.border}`,padding:"14px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:10}}>
          <h1 style={{fontSize:20,fontWeight:800,color:C.textH,letterSpacing:"-0.4px"}}>{PAGE_TITLES[page]}</h1>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <button style={{background:"none",border:`1px solid ${C.border}`,borderRadius:"50%",width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><BellIc c={C.textSub} s={16}/></button>
            <div style={{width:34,height:34,borderRadius:"50%",background:C.primarySoft,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:C.primary,cursor:"pointer"}}>MS</div>
          </div>
        </div>
        {/* content */}
        <div style={{flex:1,padding:"26px 28px",overflowY:"auto"}}>
          {page==="dashboard"   &&<Dashboard    apps={apps} tasks={tasks}/>}
          {page==="applications"&&<ApplicationsPage apps={apps} setApps={setApps} showToast={showToast}/>}
          {page==="tasks"       &&<TasksPage tasks={tasks} setTasks={setTasks} showToast={showToast}/>}
          {page==="profile"     &&<ProfilePage/>}
          {page==="settings"    &&<div className="card fade-up"><p style={{color:C.textSub,fontSize:14}}>Settings coming soon.</p></div>}
        </div>
      </div>
      {toast&&<Toast message={toast} onClose={()=>setToast(null)}/>}
    </div>
  );
}
