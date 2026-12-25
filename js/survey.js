export function survey(map,items,db,project){
 const stage=map.getContainer().parentElement
 const toggle=document.createElement('button')
 toggle.textContent='เครื่องมือรังวัด'
 toggle.type='button'
 toggle.className='survey-toggle'
 document.querySelector('.top-right-tools').prepend(toggle)
 const panel=document.createElement('aside')
 panel.className='survey-tools'
 panel.hidden=true
 panel.innerHTML=`
 <header>เครื่องมือรังวัด<button id="close" aria-label="ปิด">×</button></header>
 <div class="inside">
 <div id="utm"></div>
 <div class="pair"><button id="line">วัดระยะ</button><button id="area">วัดพื้นที่</button></div>
 <label><input id="snap" type="checkbox" checked> จับจุด · ปลายเส้น · กึ่งกลาง</label>
 <div id="live" role="status"></div>
 <div class="pair"><button id="undo">↶ ย้อนกลับ</button><button id="redo">↷ ทำซ้ำ</button></div>
 <div class="pair" id="finish"><button id="done">จบการวัด</button><button id="cancel">ยกเลิก</button></div>
 <details><summary>สร้างรูปจากพิกัด</summary>
 <div class="pair"><select id="kind" aria-label="ชนิดรูป"><option value="point">จุด</option><option value="line">เส้น</option><option value="area">แปลง</option></select>
 <select id="crs" aria-label="ระบบพิกัด"><option value="47">UTM 47N</option><option value="48">UTM 48N</option><option value="0">Lon, Lat</option></select></div>
 <label>WGS84 · E, N หรือ Lon, Lat ทีละบรรทัด<textarea id="coords" rows="4" placeholder="680000, 1520000"></textarea></label><button id="add">สร้างในชั้นชั่วคราว</button></details>
 <label>รูปที่เลือก<select id="target"></select></label>
 <label><input type="checkbox" checked id="labels"> หมายเลขหมุดและระยะด้าน</label>
 <div id="size"></div>
 <details><summary>ตารางพิกัดหมุด</summary><div id="points"></div></details>
 <button id="overlap">ตรวจพื้นที่ซ้อนทับ</button>
 <div id="result"></div>
 <details><summary>รูปแบบเส้นและแปลง</summary>
 <label>สี <input id="color" type="color"> ความหนา <input id="weight" type="number" min="1" max="10"></label>
 <label><input id="fill" type="checkbox"> เติมสีภายในแปลง</label><button id="apply">ใช้รูปแบบ</button></details>
 <div id="msg" role="status"></div>
 <small>ชั้นชั่วคราวหายเมื่อออกจากหน้า ย้อนกลับได้เฉพาะงานวัดและสร้างรูปในแผงนี้</small>
 </div>`
 stage.append(panel)
 // Keep toolbox controls separate from the app's existing form IDs.
 const $=id=>panel.querySelector('#survey-'+id)
 panel.querySelectorAll('[id]').forEach(el=>el.id='survey-'+el.id)
 const tmp=L.featureGroup().addTo(map), marks=L.layerGroup().addTo(map), draft=L.layerGroup().addTo(map), hits=L.layerGroup().addTo(map)
 const fmt=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
 const zone=p=>p.lng<102?47:48
 const projections=new Map()
 const projection=z=>{
   if(!projections.has(z))projections.set(z,proj4('EPSG:4326','+proj=utm +zone='+z+' +datum=WGS84 +units=m +no_defs'))
   return projections.get(z)
 }
 const grid=(p,z)=>projection(z).forward([p.lng,p.lat])
 const geo=(a,z)=>L.latLng(...(z?projection(z).inverse(a):a).slice().reverse())
 const layers=()=>[...items.getLayers(),...tmp.getLayers()].filter(l=>l instanceof L.Polyline||l instanceof L.Marker||l instanceof L.CircleMarker)
 const active=()=>layers().find(l=>String(L.stamp(l))===$('target').value)
 const name=l=>l.feature?.properties?.name||((l instanceof L.Polygon?'แปลง ':l instanceof L.Polyline?'เส้น ':'จุด ')+L.stamp(l))
 const polygon=l=>l instanceof L.Polygon
 const paths=l=>{
   if(!(l instanceof L.Polyline))return [[l.getLatLng()]]
   const split=a=>Array.isArray(a[0])?a.flatMap(split):[a]
   return split(l.getLatLngs()).filter(a=>a.length)
 }
 function segments(a,closed,fn){
   for(let i=0;i<a.length-(closed?0:1);i++)fn(a[i],a[(i+1)%a.length],i)
 }
 const mid=(p,q)=>{
   const z=zone(p),a=grid(p,z),b=grid(q,z)
   return geo([(a[0]+b[0])/2,(a[1]+b[1])/2],z)
 }
 const metric=(a,closed,z)=>{
   const xy=a.map(p=>grid(p,z))
   let length=0,area=0
   segments(xy,closed,([x,y],[u,v])=>{length+=Math.hypot(x-u,y-v);area+=x*v-u*y})
   return {xy,length,area:Math.abs(area)/2}
 }
 function label(p,text,cls){
   L.marker(p,{interactive:false,keyboard:false,icon:L.divIcon({className:'survey-tag '+cls,html:'<span>'+text+'</span>',iconSize:[0,0]})}).addTo(marks)
 }
 function select(){
   marks.clearLayers();hits.clearLayers();$('result').textContent='';$('msg').textContent=''
   $('points').replaceChildren();$('size').textContent=''
   const l=active()
   $('apply').disabled=!(l instanceof L.Polyline)||!!(project&&items.hasLayer(l)&&polygon(l)&&!l._parcelId)
   $('apply').textContent=project&&items.hasLayer(l)&&polygon(l)?(l._parcelId?'บันทึกรูปแบบแปลง':'โหลดหน้าใหม่เพื่อแก้รูปแบบ'):'ใช้รูปแบบชั่วคราว'
   $('overlap').textContent=polygon(l)?'ตรวจแปลงที่เลือกกับแปลงอื่น':'ตรวจทุกแปลงซ้อนทับ'
   if(!l||panel.hidden)return
   const a=paths(l),z=zone(a[0][0]),closed=polygon(l)
   let length=0,k=0,rows=''
   for(const path of a){
     const m=metric(path,closed,z);length+=m.length
     path.forEach((p,i)=>{
       k++;rows+='<tr><td>'+k+'</td><td>'+m.xy[i][0].toFixed(3)+'</td><td>'+m.xy[i][1].toFixed(3)+'</td></tr>'
       if($('labels').checked)label(p,k,'vertex')
     })
     if($('labels').checked)segments(path,closed,(p,q,i)=>{
       const [x,y]=m.xy[i],[u,v]=m.xy[(i+1)%path.length]
       label(mid(p,q),fmt(Math.hypot(x-u,y-v))+' ม.','edge')
     })
   }
   $('points').innerHTML='<table><caption>WGS84 / UTM '+z+'N</caption><tr><th>หมุด</th><th>E (ม.)</th><th>N (ม.)</th></tr>'+rows+'</table>'
   $('size').textContent=l instanceof L.Polyline?(closed?'รอบรูป ':'ระยะ ')+fmt(length)+' ม.':''
   if(closed){
     const geo=l.toGeoJSON(false).geometry
     $('size').textContent+=' · พื้นที่กริด '+fmt(gridArea(geo,z))+' ตร.ม.'
   }
   $('color').value=l.options.color||'#852e3b';$('weight').value=l.options.weight||3;$('fill').checked=!!l.options.fill
 }
 function refresh(prefer){
   const id=prefer?String(L.stamp(prefer)):$('target').value
   $('target').replaceChildren(...layers().map(l=>new Option((tmp.hasLayer(l)?'ชั่วคราว · ':'')+name(l),L.stamp(l))))
   if([...$('target').options].some(o=>o.value===id))$('target').value=id
   select()
 }
 let mode='',pts=[],future=[],redo=[],undo=[],zoom=true
 function controls(){
   $('finish').hidden=!mode
   $('undo').disabled=!(mode?pts:undo).length;$('redo').disabled=!(mode?future:redo).length
   $('done').disabled=pts.length<(mode==='area'?3:2)
 }
 function end(){
   if(mode)document.dispatchEvent(new CustomEvent('tong-busy',{detail:false}))
   if(mode&&zoom)map.doubleClickZoom.enable()
   mode='';pts=[];future=[];draft.clearLayers();$('live').textContent=''
   map.getContainer().classList.remove('survey-cross');controls()
 }
 function start(kind){
   end();anchors=null;zoom=map.doubleClickZoom.enabled();map.doubleClickZoom.disable()
   mode=kind;document.dispatchEvent(new CustomEvent('tong-busy',{detail:true}));map.closePopup();map.getContainer().classList.add('survey-cross')
   $('live').textContent='คลิกบนแผนที่เพื่อเริ่มวัด'+(kind==='area'?'พื้นที่':'ระยะ');controls()
 }
 let anchors=null
 function snap(p){
   let best=12,point=p
   const mouse=map.latLngToContainerPoint(p)
   function test(q){const d=mouse.distanceTo(map.latLngToContainerPoint(q));if(d<best){best=d;point=q}}
   if($('snap').checked){
     const scan=(a,c)=>{a.forEach(test);segments(a,c,(u,v)=>test(mid(u,v)))}
     if(!anchors){
       anchors=[]
       for(const l of layers())for(const path of paths(l)){
         path.forEach(p=>anchors.push(p))
         segments(path,polygon(l),(a,b)=>anchors.push(mid(a,b)))
       }
     }
     anchors.forEach(test)
     scan(pts,false)
   }
   return point
 }
 function paint(cursor){
   draft.clearLayers()
   const a=cursor&&!pts.at(-1)?.equals(cursor)?[...pts,cursor]:pts,closed=mode==='area'&&a.length>=3
   pts.forEach(p=>L.circleMarker(p,{radius:4,color:'white',fillColor:'#852e3b',fillOpacity:1,interactive:false}).addTo(draft))
   if(cursor)L.circleMarker(cursor,{radius:7,color:'#ffcf28',interactive:false}).addTo(draft)
   if(a.length>1){
     (closed?L.polygon:L.polyline)(a,{color:'#ffcf28',dashArray:'6 4',interactive:false}).addTo(draft)
     const m=metric(a,closed,zone(a[0]))
     $('live').textContent=(closed?'รอบรูป ':'ระยะ ')+fmt(m.length)+' ม.'+(closed?' · '+fmt(m.area)+' ตร.ม.':'')
   }else $('live').textContent='เลือกจุดถัดไป'
   controls()
 }
 function create(kind,a){
   if(kind==='area'&&a.length>1&&a[0].equals(a.at(-1)))a=a.slice(0,-1)
   if(kind==='point'?a.length!==1:a.length<(kind==='area'?3:2))throw Error('จำนวนจุดไม่ถูกต้อง')
   if(a.some((p,i)=>a.slice(0,i).some(q=>q.equals(p))))throw Error('มีพิกัดซ้ำ')
   const opts={color:'#ffce28',weight:3,fillOpacity:.16}
   const l=kind==='point'?L.marker(a[0]):kind==='area'?L.polygon(a,opts):L.polyline(a,opts)
   if(polygon(l)&&(metric(a,true,zone(a[0])).area<.001||turf.kinks(l.toGeoJSON(false)).features.length))throw Error('แปลงไม่มีพื้นที่หรือมีเส้นตัดกัน')
   end();tmp.addLayer(l);undo.push(l);redo=[];refresh(l);controls()
   return l
 }
 function history(back){
   const from=mode?(back?pts:future):(back?undo:redo),to=mode?(back?future:pts):(back?redo:undo)
   if(!from.length)return
   const v=from.pop();to.push(v)
   if(mode)paint()
   else{if(back)tmp.removeLayer(v);else tmp.addLayer(v);refresh(back?undo.at(-1):v);controls()}
 }

 function gridArea(geometry,z){
     const parts=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates
     return parts.reduce((total,rings)=>total+rings.reduce((sum,ring,k)=>
       sum+(k?-1:1)*metric(ring.map(([lng,lat])=>L.latLng(lat,lng)),true,z).area,0),0)
 }
 function overlap(){
   hits.clearLayers()
   const all=layers().filter(polygon),focus=active()
   const pairs=[]
   for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
     const a=all[i],b=all[j]
     if(polygon(focus)&&focus!==a&&focus!==b)continue
     if(!a.getBounds().intersects(b.getBounds()))continue
     const result=turf.intersect(turf.featureCollection([a.toGeoJSON(false),b.toGeoJSON(false)]))
     if(!result)continue
     const z=zone(a.getBounds().getCenter())
     const geometry=result.geometry
     const area=gridArea(geometry,z)
     if(area<=0)continue
     L.geoJSON(result,{interactive:false,style:{color:'#e8135d',fillOpacity:.6}}).addTo(hits)
     pairs.push(name(a)+' × '+name(b)+' · '+fmt(area)+' ตร.ม.')
   }
   $('result').textContent=all.length<2?'ต้องมีอย่างน้อย 2 แปลง':pairs.join('\n')||'ไม่พบพื้นที่ซ้อนทับ'
 }
 async function apply(){
   const l=active(),weight=Number($('weight').value)
   if(!(l instanceof L.Polyline)||weight<1||weight>10)throw Error('ความหนา 1–10 px')
   const style={color:$('color').value,weight,fill:polygon(l)&&$('fill').checked,fillOpacity:l._gisStyle?.fillOpacity??.18}
   const save=project&&items.hasLayer(l)&&polygon(l)
   if(save){
     if(!l._parcelId)throw Error('โหลดหน้าใหม่ก่อนแก้รูปแบบ')
     const row=()=>db.from('survey_project_parcels')
     const filter=q=>q.eq('project_id',project).eq('id',l._parcelId)
     const {data,error}=await filter(row().select('geojson')).single()
     if(error||data?.geojson?.type!=='Feature')throw Error('อ่านแปลงไม่ได้ โปรดโหลดข้อมูลใหม่')
     const original=data.geojson
     if(JSON.stringify(original.geometry.coordinates)!==JSON.stringify(l.toGeoJSON(false).geometry.coordinates))throw Error('รูปแปลงเปลี่ยนไป โปรดโหลดหน้าใหม่')
     const geojson={...original,properties:{...original.properties,gis_style:style}}
     const res=await filter(row().update({geojson})).eq('geojson',JSON.stringify(original)).select('id').single()
     if(res.error||!res.data)throw Error('บันทึกไม่ได้ โปรดตรวจสิทธิ์หรือโหลดแปลงใหม่')
   }
   l._gisStyle=style
   if(l.feature)l.feature.properties={...l.feature.properties,gis_style:style}
   l.setStyle({...style,opacity:1,fillColor:style.color})
   $('msg').textContent=save?'บันทึกรูปแบบแล้ว':'เปลี่ยนรูปแบบบนแผนที่แล้ว'
 }
 function run(fn){
   return async()=>{try{$('msg').textContent='';await fn()}catch(e){$('msg').textContent=e.message}}
 }
 function open(show){
   if(show)document.querySelector('.gis-street-trigger[aria-pressed="true"]')?.click()
   panel.hidden=!show;toggle.setAttribute('aria-expanded',String(show))
   if(show){
     document.getElementById('layerPanel')?.classList.add('closed')
     refresh();controls();read(map.getCenter())
   }
   else{end();marks.clearLayers();hits.clearLayers()}
 }
 function read(p){
   const z=zone(p),[e,n]=grid(p,z)
   $('utm').textContent='UTM '+z+'N · E '+e.toFixed(2)+' · N '+n.toFixed(2)
 }
 toggle.onclick=()=>open(panel.hidden)
 $('close').onclick=()=>open(false)
 $('line').onclick=()=>start('line');$('area').onclick=()=>start('area')
 $('done').onclick=run(()=>create(mode,pts));$('cancel').onclick=end
 $('undo').onclick=()=>history(true);$('redo').onclick=()=>history(false)
 $('labels').onchange=select
 $('target').onchange=()=>{select();const l=active();if(l?.getBounds)map.fitBounds(l.getBounds(),{maxZoom:20,padding:[55,55]});else if(l)map.panTo(l.getLatLng())}
 $('overlap').onclick=run(overlap)
 $('apply').onclick=run(async()=>{$('apply').disabled=true;try{await apply()}finally{$('apply').disabled=false}})
 $('add').onclick=run(()=>{
   const z=Number($('crs').value)
   const a=$('coords').value.trim().split(/\r?\n/).map((row,i)=>{
     const v=row.trim().split(/\s*,\s*|\s+/)
     const [x,y]=v.map(Number)
     if(v.length!==2||v.some(c=>!c||!Number.isFinite(Number(c)))||(z?(x<100000||x>900000||y<0||y>9400000):(x<96||x>108||y<0||y>84)))throw Error('พิกัดไม่ถูกต้อง บรรทัด '+(i+1))
     return geo([x,y],z)
   })
   create($('kind').value,a);map.fitBounds(L.latLngBounds(a),{maxZoom:19,padding:[50,50]})
 })
 let pending=0
 map.on('mousemove',e=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{if(!panel.hidden){read(e.latlng);if(mode)paint(snap(e.latlng))}})})
 map.getContainer().addEventListener('click',e=>{
   if(!mode||e.target.closest('.leaflet-control,.leaflet-popup')||map.dragging.moved())return
   e.stopImmediatePropagation();e.preventDefault()
   const p=snap(map.mouseEventToLatLng(e));read(p)
   if(mode==='area'&&pts.length>=3&&pts[0].equals(p))return $('done').click()
   if(!pts.at(-1)?.equals(p)){pts.push(p);future=[];paint()}
 },true)
 document.addEventListener('keydown',e=>{
   if(panel.hidden||e.target.closest('input,textarea,select'))return
   if(e.key==='Escape'){if(mode)end();else open(false)}
   if(e.key==='Enter'&&mode&&e.target.tagName!=='BUTTON')$('done').click()
   if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
     e.preventDefault();history(e.key.toLowerCase()==='z'&&!e.shiftKey)
   }
 })
 map.on('draw:drawstart draw:editstart draw:deletestart',()=>{open(false);toggle.disabled=true})
 map.on('draw:drawstop draw:editstop draw:deletestop',()=>{toggle.disabled=false})
 for(const btn of document.querySelectorAll('.gis-street-trigger,#layerToggle,.gis-style-trigger')){
   btn.addEventListener('click',()=>{if(!panel.hidden)open(false)},true)
 }
 let listFrame=0
 items.on('layeradd layerremove',()=>{anchors=null;if(!panel.hidden){cancelAnimationFrame(listFrame);listFrame=requestAnimationFrame(()=>refresh())}})
 for(const g of [items,tmp])g.on('click',e=>{if(!panel.hidden&&!mode)refresh(e.layer)})
}
