(async()=>{
"use strict";
const db=supabaseClient,$=id=>document.getElementById(id),admin="6b51d341-f6f9-4e10-bee6-2ca70fbc510a";
const labels={gis:"GIS · สป.1",valuation_initial:"ประเมินเบื้องต้น · สป.2",survey:"สำรวจ · สป.3–4",valuation_final:"ประเมินขั้นสุดท้าย · สป.5",approval:"รออนุมัติ",closed:"เสร็จสิ้น",reopened:"เปิดงานใหม่",rejected:"ส่งกลับแก้ไข",unstarted:"ยังไม่เริ่ม"};
const el=(tag,value)=>{const n=document.createElement(tag);n.textContent=value??"–";return n};
const all=async(table,order="id")=>{const rows=[];for(let i=0;;i+=500){const {data,error}=await db.from(table).select("*").order(order).range(i,i+499);if(error)throw error;rows.push(...data);if(data.length<500)return rows}};
window.gisReadAll=all;
const message=t=>$("wfMessage").textContent=t;
let projects=[],latest=new Map(),events=[],busy=false,refreshing=false;
const phase=p=>latest.get(p.id)?.stage||"unstarted";
const recommend=(p,parcels)=>!p.sp1_path?"GIS · สป.1":!p.sp2_path?"ประเมิน · สป.2":!p.sp3_path||!(p.sp4_joint_record_path||p.sp4_td3_path||p.sp4_td8_path||parcels.some(x=>x.project_id===p.id&&(x.joint_record_path||x.joint_plan_path||x.td3_path||x.td8_path)))?"สำรวจ · สป.3–4":!p.sp5_path?"ประเมิน · สป.5":"ตรวจสอบเอกสาร";
let parcels=[];
function render(){
 const q=$("workSearch").value.trim().toLowerCase(),f=$("workFilter").value,rows=projects.filter(p=>(!f||phase(p)===f)&&[p.project_name,p.province,p.owner,p.station,p.area_name].join(" ").toLowerCase().includes(q));
 const t=$("workTable");t.replaceChildren();const h=el("tr","");for(const s of ["โครงการ","จังหวัด","ผู้รับผิดชอบ","สถานะจริง","เอกสารขั้นถัดไป","อายุงาน (วัน)"])h.append(el("th",s));t.append(h);
 for(const p of rows){const row=el("tr",""),c=el("td",""),b=el("button",p.project_name||"ไม่ระบุชื่อ");b.className="work-project-link";b.onclick=()=>{$("wfProject").value=p.id;renderHistory();$("workflowAdmin").scrollIntoView({behavior:"smooth"})};c.append(b);row.append(c);
 for(const s of [p.province,p.owner,labels[phase(p)],phase(p)==="closed"?"–":recommend(p,parcels),p.created_at?Math.max(0,Math.floor((Date.now()-new Date(p.created_at))/86400000)):"–"])row.append(el("td",String(s??"–")));t.append(row)}
 $("notice").textContent=rows.length+" โครงการ";
 $("workMetrics").replaceChildren();for(const [label,n] of [["งานทั้งหมด",projects.length],["กำลังดำเนินงาน",projects.filter(p=>!["closed","unstarted","approval"].includes(phase(p))).length],["รออนุมัติ",projects.filter(p=>phase(p)==="approval").length],["เสร็จสิ้น",projects.filter(p=>phase(p)==="closed").length]]){const c=el("div","");c.className="card";const v=el("div",String(n));v.className="metric";c.append(el("div",label),v);$("workMetrics").append(c)}
 const notices=$("workNotifications");notices.replaceChildren();const pending=projects.filter(p=>["approval","rejected","reopened"].includes(phase(p)));
 if(!pending.length)notices.append(el("p","ไม่มีงานรออนุมัติหรือส่งกลับ"));
 for(const p of pending){const b=el("button",labels[phase(p)]+" · "+p.project_name);b.className="work-notification";b.onclick=()=>{$("wfProject").value=p.id;renderHistory();$("workflowAdmin").scrollIntoView({behavior:"smooth"})};notices.append(b)}
}
function renderHistory(){const pid=$("wfProject").value,e=latest.get(pid),h=$("wfHistory");$("wfCurrent").textContent=labels[e?.stage||"unstarted"];h.replaceChildren();for(const item of events.filter(x=>x.project_id===pid).slice(-100).reverse()){const p=el("p",new Date(item.created_at).toLocaleString("th-TH")+" · "+labels[item.stage]+" · "+item.note);h.append(p)}if(!h.children.length)h.append(el("p","ยังไม่มีประวัติ"));$("wfSave").disabled=busy||!pid}
async function refresh(){if(refreshing)return;refreshing=true;try{const [p,e,s]=await Promise.all([all("survey_projects"),all("gis_workflow_events"),all("survey_project_parcels")]);projects=p;events=e;parcels=s;latest=new Map(e.map(x=>[x.project_id,x]));const prev=$("wfProject").value;$("wfProject").replaceChildren();for(const p of projects)$("wfProject").add(new Option(p.project_name||"ไม่ระบุชื่อ",p.id));if(projects.some(p=>p.id===prev))$("wfProject").value=prev;render();renderHistory()}finally{refreshing=false}}
$("logout").onclick=async()=>{await db.auth.signOut();location.href="./login.html"};
try{const {data,error}=await db.auth.getUser();if(error||data.user?.id!==admin){await db.auth.signOut();location.href="./login.html";return}
 $("workflowAdmin").hidden=false;$("adminTools").hidden=false;
 $("workFilter").replaceChildren(new Option("ทุกสถานะ",""));for(const [k,v] of Object.entries(labels)){$("workFilter").add(new Option(v,k));if(k!=="unstarted")$("wfStage").add(new Option(v,k))}
 $("wfProject").onchange=renderHistory;$("workSearch").oninput=render;$("workFilter").onchange=render;
 $("workRefresh").onclick=()=>refresh().catch(e=>message(e.message));
 $("wfSave").onclick=async()=>{const project_id=$("wfProject").value,stage=$("wfStage").value,note=$("wfNote").value.trim();if(busy||!project_id)return;if(!note)return message("กรุณาระบุเหตุผลหรือหมายเหตุ");if(!confirm("ยืนยัน "+labels[stage]+"?"))return;busy=true;$("wfSave").disabled=true;try{const {error}=await db.from("gis_workflow_events").insert({project_id,stage,note});if(error)throw error;$("wfNote").value="";message("บันทึกสำเร็จ");await refresh()}catch(e){message("ไม่สำเร็จ: "+e.message)}finally{busy=false;renderHistory()}};
 await refresh();window.gisRefreshWork=refresh;setInterval(()=>{if(!document.hidden&&!busy)refresh().catch(e=>message(e.message))},60000);
}catch(e){$("notice").textContent="โหลดข้อมูลไม่สำเร็จ: "+e.message}
})();