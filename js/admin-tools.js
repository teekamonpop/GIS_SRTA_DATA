(()=>{
"use strict";
const db=supabaseClient,$=id=>document.getElementById(id),buckets=["parcel-documents","parcel-photos","parcel-source-files"],tables=["survey_projects","survey_project_parcels","parcels","gis_workflow_events","gis_audit_log"];
const status=s=>$("backupMessage").textContent=s;
const validPath=p=>typeof p==="string"&&p.length>0&&!p.startsWith("/")&&!p.includes("\\")&&!p.split("/").some(x=>!x||x==="."||x==="..");
let locked=false;
async function run(fn){if(locked)return;locked=true;$("backupDownload").disabled=true;$("backupRestore").disabled=true;$("backupInput").disabled=true;try{await fn()}catch(e){status("ไม่สำเร็จ: "+(e.message||String(e)))}finally{locked=false;$("backupDownload").disabled=false;$("backupInput").disabled=false;$("backupRestore").disabled=!$("backupInput").files.length}}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}
async function list(bucket,prefix=""){const out=[];for(let offset=0;;offset+=100){const {data,error}=await db.storage.from(bucket).list(prefix,{limit:100,offset,sortBy:{column:"name",order:"asc"}});if(error)throw error;for(const item of data){const path=prefix?prefix+"/"+item.name:item.name;if(item.id)out.push({bucket,path,size:item.metadata?.size??null});else out.push(...await list(bucket,path))}if(data.length<100)return out}}
async function sha(blob){const bytes=await crypto.subtle.digest("SHA-256",await blob.arrayBuffer());return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,"0")).join("")}
$("backupInput").onchange=()=>{$("backupRestore").disabled=!$("backupInput").files.length||locked};
$("backupDownload").onclick=()=>run(async()=>{
 if(!window.JSZip)throw Error("โหลดเครื่องมือ ZIP ไม่สำเร็จ");
 const zip=new JSZip(),snapshot={format:"gis-backup-v1",created_at:new Date().toISOString(),files:[]};
 status("กำลังอ่านข้อมูลและประวัติ...");
 for(const table of tables)snapshot[table]=await window.gisReadAll(table);
 const files=(await Promise.all(buckets.map(b=>list(b)))).flat();
 const total=files.reduce((s,f)=>s+(f.size||0),0);if(total>500*1024*1024)throw Error("ไฟล์รวมเกิน 500 MB กรุณาสำรองผ่านผู้ดูแลฐานข้อมูล");
 for(const [i,f] of files.entries()){status("กำลังสำรองไฟล์ "+(i+1)+"/"+files.length);if(!validPath(f.path))throw Error("พบชื่อไฟล์ไม่รองรับ");const {data,error}=await db.storage.from(f.bucket).download(f.path);if(error)throw error;const entry="files/"+f.bucket+"/"+f.path;zip.file(entry,data);snapshot.files.push({...f,size:data.size,type:data.type,digest:await sha(data)})}
 zip.file("manifest.json",JSON.stringify(snapshot));status("กำลังสร้าง ZIP...");
 const blob=await zip.generateAsync({type:"blob",compression:"STORE"});download(blob,"GIS-backup-"+snapshot.created_at.slice(0,19).replace(/:/g,"-")+".zip");status("สำรองข้อมูลสำเร็จ: "+files.length+" ไฟล์ และข้อมูล "+snapshot.survey_projects.length+" โครงการ");
});
$("backupRestore").onclick=()=>run(async()=>{
 const file=$("backupInput").files[0];if(!file)return;if(!window.JSZip)throw Error("โหลดเครื่องมือ ZIP ไม่สำเร็จ");if(file.size>550*1024*1024)throw Error("ไฟล์สำรองใหญ่เกินขนาดที่รองรับ");
 status("กำลังตรวจสอบไฟล์สำรอง...");
 const zip=await JSZip.loadAsync(file),m=zip.file("manifest.json");if(!m)throw Error("ไม่พบ manifest.json");
 const s=JSON.parse(await m.async("string"));if(s.format!=="gis-backup-v1"||!tables.every(t=>Array.isArray(s[t]))||!Array.isArray(s.files))throw Error("รูปแบบไฟล์สำรองไม่ถูกต้อง");
 const seen=new Set();let total=0;
 for(const f of s.files){if(!buckets.includes(f.bucket)||!validPath(f.path)||!Number.isSafeInteger(f.size)||f.size<0||!/^[a-f0-9]{64}$/.test(f.digest))throw Error("รายการไฟล์ไม่ถูกต้อง");const key=f.bucket+"/"+f.path;if(seen.has(key))throw Error("พบไฟล์ซ้ำ");seen.add(key);total+=f.size;if(total>500*1024*1024)throw Error("ขนาดไฟล์รวมเกิน 500 MB");const entry=zip.file("files/"+key);if(!entry)throw Error("ไฟล์สำรองไม่ครบ: "+key);const blob=await entry.async("blob");if(blob.size!==f.size||await sha(blob)!==f.digest)throw Error("ไฟล์เสียหาย: "+key)}
 if(!confirm("กู้คืนเฉพาะข้อมูลที่ไม่มีอยู่: "+s.survey_projects.length+" โครงการ / "+s.files.length+" ไฟล์? ประวัติใน ZIP จะไม่ถูกเขียนทับ")){status("ยกเลิกการกู้คืน");return}
 let uploaded=0,skipped=0;
 for(const [i,f] of s.files.entries()){status("กู้คืนไฟล์ "+(i+1)+"/"+s.files.length);const storage=db.storage.from(f.bucket),blob=await zip.file("files/"+f.bucket+"/"+f.path).async("blob");const {error}=await storage.upload(f.path,blob,{upsert:false,contentType:f.type||"application/octet-stream"});if(error){const {data,error:readError}=await storage.download(f.path);if(readError||!data||data.size!==f.size||await sha(data)!==f.digest)throw Error("กู้คืนไฟล์ไม่ได้ หรือไฟล์เดิมต่างจากสำรอง: "+f.path+" — "+error.message);skipped++}else uploaded++}
 const {data,error}=await db.rpc("gis_restore_missing",{snapshot:{format:s.format,survey_projects:s.survey_projects,survey_project_parcels:s.survey_project_parcels,parcels:s.parcels}});if(error)throw error;
 status("กู้คืนสำเร็จ: "+data.projects+" โครงการ, "+data.project_parcels+" แปลงย่อย, "+data.parcels+" แปลง GIS, "+uploaded+" ไฟล์ใหม่, "+skipped+" ไฟล์เดิม");await window.gisRefreshWork?.();
});
$("auditLoad").onclick=()=>run(async()=>{const {data,error}=await db.from("gis_audit_log").select("*").order("id",{ascending:false}).limit(100);if(error)throw error;const host=$("auditHistory");host.replaceChildren();for(const item of data){const d=document.createElement("details"),title=document.createElement("summary"),pre=document.createElement("pre");title.textContent=new Date(item.created_at).toLocaleString("th-TH")+" · "+({INSERT:"เพิ่ม",UPDATE:"แก้ไข",DELETE:"ลบ"}[item.operation])+" · "+item.table_name+" · "+item.record_id;pre.textContent=JSON.stringify({actor:item.actor,before:item.before_data,after:item.after_data},null,2);d.append(title,pre);host.append(d)}status(data.length?"แสดงประวัติล่าสุด "+data.length+" รายการ":"ยังไม่มีประวัติ")});
})();