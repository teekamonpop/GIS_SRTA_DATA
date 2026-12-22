// Google Maps URLs do not require an API key or Cloud Billing.
export function streetViewUrl(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new RangeError("Invalid coordinates");
  }
  const url = new URL("https://www.google.com/maps/@");
  url.search = new URLSearchParams({
    api: "1",
    map_action: "pano",
    viewpoint: lat.toFixed(6) + "," + lng.toFixed(6)
  });
  return url.href;
}

export function installStreetView(map, L) {
  const mapElement = map.getContainer();
  const stage = mapElement.closest(".map-stage");
  if (!stage) return;
  // Remove the retired embedded-view key from this browser, if one was configured.
  try { localStorage.removeItem("srta-google-maps-embed-key"); } catch {}
  let picking = false, busy = false, trigger;
  const hint = document.createElement("div");
  hint.className = "gis-street-hint";
  hint.hidden = true;
  hint.innerHTML = '<span role="status"></span><a target="_blank" rel="noopener noreferrer" hidden>เปิด Street View ↗</a><button type="button">ยกเลิก</button>';
  const message = hint.querySelector("span"), link = hint.querySelector("a"), dismiss = hint.querySelector("button");
  stage.append(hint);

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
    link.hidden = true;
    link.removeAttribute("href");
    if (picking) {
      message.textContent = "คลิกตำแหน่งบนแผนที่เพื่อเปิด Street View";
      dismiss.textContent = "ยกเลิก";
    }
  }
  function openAt(latlng) {
    const position = L.latLng(latlng.lat, latlng.lng).wrap();
    const url = streetViewUrl(position.lat, position.lng);
    setPicking(false);
    // Synchronous native click so browsers treat the new tab as user-initiated.
    // The fallback link remains available if the browser blocks the new tab.
    link.href = url;
    link.hidden = false;
    hint.hidden = false;
    message.textContent = "หากแท็บใหม่ไม่เปิด ให้กดลิงก์";
    dismiss.textContent = "ปิด";
    window.open(url, "_blank", "noopener,noreferrer");
  }
  mapElement.addEventListener("click", event => {
    if (!picking || event.target.closest(".leaflet-control, .leaflet-popup")) return;
    if (map.dragging && map.dragging.moved()) return;
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openAt(map.mouseEventToLatLng(event));
  }, true);
  dismiss.addEventListener("click", () => setPicking(false));
  map.on("draw:drawstart draw:editstart draw:deletestart", () => {
    busy = true; setPicking(false); trigger.disabled = true;
  });
  map.on("draw:drawstop draw:editstop draw:deletestop", () => {
    busy = false; trigger.disabled = false;
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !hint.hidden) setPicking(false);
  });
}
