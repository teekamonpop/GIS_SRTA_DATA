// Street View is a separate, read-only map tool. It never writes parcel data.
const KEY_STORAGE = "srta-google-maps-embed-key";

export function streetViewUrls(lat, lng, apiKey = "") {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new RangeError("Invalid coordinates");
  }
  const location = lat.toFixed(6) + "," + lng.toFixed(6);
  const external = new URL("https://www.google.com/maps/@");
  external.search = new URLSearchParams({ api: "1", map_action: "pano", viewpoint: location });
  const embed = new URL("https://www.google.com/maps/embed/v1/streetview");
  embed.search = new URLSearchParams({ key: apiKey, location, fov: "90" });
  return { location, external: external.href, embed: apiKey ? embed.href : "" };
}

export function installStreetView(map, L) {
  const mapElement = map.getContainer();
  const stage = mapElement.closest(".map-stage");
  if (!stage) return;
  let selected = null, marker = null, picking = false, busy = false;
  let apiKey = "";
  try { apiKey = localStorage.getItem(KEY_STORAGE) || ""; } catch {}
  const panel = document.createElement("section");
  panel.className = "gis-street-panel";
  panel.setAttribute("aria-label", "Google Street View");
  panel.hidden = true;
  panel.innerHTML = `
    <header class="gis-street-header">
      <div><h2>Street View</h2><div class="gis-street-coordinate"></div></div>
      <button type="button" class="gis-street-close" aria-label="ปิด Street View" title="ปิด">×</button>
    </header>
    <div class="gis-street-toolbar">
      <button type="button" class="gis-street-repick">เลือกตำแหน่งใหม่</button>
      <a class="gis-street-external" target="_blank" rel="noopener noreferrer">เปิด Google Maps ↗</a>
      <button type="button" class="gis-street-settings" aria-label="ตั้งค่า API Key" title="ตั้งค่า API Key">⚙</button>
    </div>
    <form class="gis-street-config" hidden>
      <label for="gis-street-key">Google Maps Embed API Key</label>
      <input id="gis-street-key" type="password" autocomplete="off" spellcheck="false" placeholder="วาง API Key ที่เปิดใช้ Maps Embed API">
      <p>คีย์จะถูกจำไว้เฉพาะในเบราว์เซอร์นี้ ควรจำกัดสิทธิ์คีย์ให้ใช้ได้เฉพาะโดเมนเว็บนี้และ Maps Embed API</p>
      <div><button type="submit">บันทึกและเปิดภาพ</button><button type="button" class="gis-street-clear-key">ลบคีย์</button></div>
      <span class="gis-street-config-status" role="status"></span>
    </form>
    <div class="gis-street-viewer">
      <iframe title="Google Street View panorama" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen hidden></iframe>
      <div class="gis-street-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/></svg><strong>ตั้งค่า Street View เพื่อเริ่มดูภาพ</strong><span>เปิดภาพจาก Google Maps ได้ทันทีในแท็บใหม่ หรือใส่ API Key เพื่อดูภาพในหน้านี้</span><button type="button" class="gis-street-setup">ตั้งค่า API Key</button></div>
    </div>
    <footer class="gis-street-footer">
      <label class="gis-street-size">ขนาดหน้าต่าง <input type="range" min="35" max="60" step="5" value="45" aria-label="ขนาดหน้าต่าง Street View"></label>
      <span>ภาพจาก Google อาจอยู่ใกล้ตำแหน่งที่เลือก หรือไม่มีภาพในบางพื้นที่</span>
    </footer>`;
  stage.append(panel);
  const q = selector => panel.querySelector(selector);
  const frame = q("iframe"), empty = q(".gis-street-empty"), config = q(".gis-street-config");
  const input = q("#gis-street-key"), status = q(".gis-street-config-status");
  const hint = document.createElement("div");
  hint.className = "gis-street-hint";
  hint.setAttribute("role", "status");
  hint.hidden = true;
  hint.innerHTML = '<span>คลิกตำแหน่งบนแผนที่เพื่อดู Street View</span><button type="button">ยกเลิก</button>';
  stage.append(hint);
  let trigger;
  const tool = L.control({ position: "topleft" });
  tool.onAdd = () => {
    const root = L.DomUtil.create("div", "gis-street-control");
    trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "gis-street-trigger";
    trigger.title = "Google Street View";
    trigger.setAttribute("aria-label", "เลือกตำแหน่ง Street View");
    trigger.setAttribute("aria-pressed", "false");
    trigger.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4" r="2"/><path d="m8 21 2-6-2-4 2-3h4l2 3-2 4 2 6M6 13l2-2m10 2-2-2M12 15v5"/></svg>';
    root.append(trigger);
    L.DomEvent.disableClickPropagation(root);
    L.DomEvent.disableScrollPropagation(root);
    trigger.addEventListener("click", () => setPicking(!picking));
    return root;
  };
  tool.addTo(map);

  function setPicking(value) {
    picking = Boolean(value && !busy);
    trigger.setAttribute("aria-pressed", String(picking));
    mapElement.classList.toggle("gis-street-picking", picking);
    hint.hidden = !picking;
  }

  function resizeMap(center = false) {
    requestAnimationFrame(() => {
      map.invalidateSize({ pan: false, animate: false });
      if (center && selected) map.panInside(selected, { padding: [50, 50], animate: false });
    });
  }

  function renderPanorama() {
    if (!selected) return;
    const urls = streetViewUrls(selected.lat, selected.lng, apiKey);
    q(".gis-street-coordinate").textContent = urls.location.replace(",", " , ");
    q(".gis-street-external").href = urls.external;
    if (urls.embed) {
      if (frame.getAttribute("src") !== urls.embed) frame.src = urls.embed;
      frame.hidden = false;
      empty.hidden = true;
    } else {
      frame.removeAttribute("src");
      frame.hidden = true;
      empty.hidden = false;
    }
  }

  function openAt(latlng) {
    if (!latlng || busy) return;
    selected = L.latLng(latlng.lat, latlng.lng).wrap();
    setPicking(false);
    map.closePopup();
    if (marker) map.removeLayer(marker);
    marker = L.circleMarker(selected, { radius: 8, color: "#fff", weight: 3, fillColor: "#852e3b", fillOpacity: 1, interactive: false }).addTo(map);
    panel.hidden = false;
    stage.classList.add("gis-street-open");
    renderPanorama();
    resizeMap(true);
  }

  // Capture only the explicit picking click; do not open parcel popups or create geometry.
  mapElement.addEventListener("click", event => {
    if (!picking || event.target.closest(".leaflet-control, .leaflet-popup")) return;
    if (map.dragging && map.dragging.moved()) return;
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openAt(map.mouseEventToLatLng(event));
  }, true);

  function close() {
    setPicking(false);
    panel.hidden = true;
    config.hidden = true;
    frame.removeAttribute("src");
    frame.hidden = true;
    empty.hidden = false;
    selected = null;
    if (marker) { map.removeLayer(marker); marker = null; }
    stage.classList.remove("gis-street-open");
    resizeMap();
  }
  function showConfig() {
    config.hidden = false;
    input.value = apiKey;
    status.textContent = "";
    input.focus();
  }
  q(".gis-street-close").addEventListener("click", close);
  q(".gis-street-repick").addEventListener("click", () => setPicking(true));
  q(".gis-street-settings").addEventListener("click", () => config.hidden ? showConfig() : (config.hidden = true));
  q(".gis-street-setup").addEventListener("click", showConfig);
  hint.querySelector("button").addEventListener("click", () => setPicking(false));
  config.addEventListener("submit", event => {
    event.preventDefault();
    const next = input.value.trim();
    if (!/^AIza[0-9A-Za-z_-]{30,}$/.test(next)) {
      status.textContent = "กรุณาตรวจสอบรูปแบบ Google API Key";
      return;
    }
    apiKey = next;
    try { localStorage.setItem(KEY_STORAGE, apiKey); config.hidden = true; }
    catch { status.textContent = "ใช้คีย์ได้ในรอบนี้ แต่เบราว์เซอร์ไม่อนุญาตให้บันทึก"; }
    renderPanorama();
  });
  q(".gis-street-clear-key").addEventListener("click", () => {
    apiKey = "";
    input.value = "";
    try { localStorage.removeItem(KEY_STORAGE); status.textContent = "ลบคีย์แล้ว"; }
    catch { status.textContent = "เบราว์เซอร์ไม่อนุญาตให้แก้ไขพื้นที่จัดเก็บ"; }
    renderPanorama();
  });
  q("input[type=range]").addEventListener("input", event => {
    stage.style.setProperty("--gis-street-width", event.target.value + "%");
    resizeMap();
  });
  map.on("draw:drawstart draw:editstart draw:deletestart", () => {
    busy = true; setPicking(false); trigger.disabled = true; q(".gis-street-repick").disabled = true;
  });
  map.on("draw:drawstop draw:editstop draw:deletestop", () => {
    busy = false; trigger.disabled = false; q(".gis-street-repick").disabled = false;
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && picking) setPicking(false);
  });
  window.addEventListener("resize", () => { if (!panel.hidden) resizeMap(); });
  return { openAt, close };
}
