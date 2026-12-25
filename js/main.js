import { CONFIG } from "./config.js";
import { installStreetView } from "./street-view.js?v=sv-04adaa3";

import { loadKMLLayer, loadShapefileLayer } from "./layers.js";

// ====================
// CUSTOM APP POPUP
// ====================

function ensureAppPopup() {
  if (document.getElementById("srta-app-popup")) {
    return;
  }

  const style = document.createElement("style");

  style.textContent = `
    #srta-app-popup {
      position: fixed;
      inset: 0;
      z-index: 999999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(15, 23, 42, 0.52);
      backdrop-filter: blur(3px);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.2s ease, visibility 0.2s ease;
    }

    #srta-app-popup.is-open {
      opacity: 1;
      visibility: visible;
    }

    #srta-app-popup .srta-popup-card {
      width: min(430px, 100%);
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.7);
      border-radius: 22px;
      background: #ffffff;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.3);
      transform: translateY(14px) scale(0.97);
      transition: transform 0.22s ease;
      font-family: "Sarabun", sans-serif;
    }

    #srta-app-popup.is-open .srta-popup-card {
      transform: translateY(0) scale(1);
    }

    #srta-app-popup .srta-popup-topbar {
      height: 7px;
      background: #7f1d1d;
    }

    #srta-app-popup.success .srta-popup-topbar {
      background: #15803d;
    }

    #srta-app-popup.warning .srta-popup-topbar {
      background: #d97706;
    }

    #srta-app-popup.error .srta-popup-topbar {
      background: #b91c1c;
    }

    #srta-app-popup .srta-popup-content {
      padding: 28px 28px 24px;
      text-align: center;
    }

    #srta-app-popup .srta-popup-icon {
      width: 68px;
      height: 68px;
      margin: 0 auto 16px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #fef2f2;
      color: #991b1b;
      font-size: 32px;
      font-weight: 800;
    }

    #srta-app-popup.success .srta-popup-icon {
      background: #ecfdf5;
      color: #15803d;
    }

    #srta-app-popup.warning .srta-popup-icon {
      background: #fffbeb;
      color: #d97706;
    }

    #srta-app-popup.error .srta-popup-icon {
      background: #fef2f2;
      color: #b91c1c;
    }

    #srta-app-popup .srta-popup-title {
      margin: 0 0 10px;
      color: #111827;
      font-size: 23px;
      font-weight: 800;
    }

    #srta-app-popup .srta-popup-message {
      margin: 0;
      color: #4b5563;
      font-size: 16px;
      line-height: 1.7;
      white-space: pre-line;
      word-break: break-word;
    }

    #srta-app-popup .srta-popup-actions {
      display: flex;
      justify-content: center;
      gap: 10px;
      padding: 0 28px 26px;
    }

    #srta-app-popup .srta-popup-cancel {
      min-width: 110px;
      height: 44px;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      background: #ffffff;
      color: #374151;
      font-family: "Sarabun", sans-serif;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.15s ease, background 0.15s ease;
    }

    #srta-app-popup .srta-popup-cancel:hover {
      background: #f3f4f6;
      transform: translateY(-1px);
    }

    #srta-app-popup .srta-popup-ok {
      min-width: 130px;
      height: 44px;
      border: 0;
      border-radius: 12px;
      background: #7f1d1d;
      color: #ffffff;
      font-family: "Sarabun", sans-serif;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 8px 20px rgba(127, 29, 29, 0.25);
      transition: transform 0.15s ease, background 0.15s ease;
    }

    #srta-app-popup .srta-popup-ok:hover {
      background: #651515;
      transform: translateY(-1px);
    }

    #srta-app-popup.success .srta-popup-ok {
      background: #15803d;
      box-shadow: 0 8px 20px rgba(21, 128, 61, 0.22);
    }

    #srta-app-popup.warning .srta-popup-ok {
      background: #d97706;
      box-shadow: 0 8px 20px rgba(217, 119, 6, 0.22);
    }

    #srta-app-popup.error .srta-popup-ok {
      background: #b91c1c;
      box-shadow: 0 8px 20px rgba(185, 28, 28, 0.22);
    }
  `;

  document.head.appendChild(style);

  const popup = document.createElement("div");

  popup.id = "srta-app-popup";

  popup.innerHTML = `
    <div
      class="srta-popup-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="srta-popup-title"
    >
      <div class="srta-popup-topbar"></div>

      <div class="srta-popup-content">
        <div class="srta-popup-icon">i</div>
        <h3
          id="srta-popup-title"
          class="srta-popup-title"
        >
          แจ้งเตือน
        </h3>
        <p class="srta-popup-message"></p>
      </div>

      <div class="srta-popup-actions">
        <button
          type="button"
          class="srta-popup-cancel"
          style="display:none;"
        >
          ยกเลิก
        </button>

        <button
          type="button"
          class="srta-popup-ok"
        >
          ตกลง
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(popup);

  popup._confirmResolver = null;

  const closePopup = function (result = false) {
    popup.classList.remove("is-open");

    const cancelButton = popup.querySelector(".srta-popup-cancel");

    if (cancelButton) {
      cancelButton.style.display = "none";
    }

    if (popup._confirmResolver) {
      const resolver = popup._confirmResolver;

      popup._confirmResolver = null;

      resolver(result);
    }
  };

  popup.querySelector(".srta-popup-ok").addEventListener("click", function () {
    closePopup(true);
  });

  popup
    .querySelector(".srta-popup-cancel")
    .addEventListener("click", function () {
      closePopup(false);
    });

  popup.addEventListener("click", function (event) {
    if (event.target === popup) {
      closePopup(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && popup.classList.contains("is-open")) {
      closePopup(false);
    }
  });
}

function showAppPopup(message, title = "", type = "") {
  ensureAppPopup();

  const popup = document.getElementById("srta-app-popup");

  const messageText = String(message ?? "");

  if (!type) {
    if (/ไม่สำเร็จ|ผิดพลาด|error|ไม่สามารถ/i.test(messageText)) {
      type = "error";
    } else if (/สำเร็จ|เรียบร้อย/i.test(messageText)) {
      type = "success";
    } else {
      type = "warning";
    }
  }

  if (!title) {
    if (type === "success") {
      title = "ดำเนินการสำเร็จ";
    } else if (type === "error") {
      title = "เกิดข้อผิดพลาด";
    } else {
      title = "แจ้งเตือน";
    }
  }

  const iconMap = {
    success: "✓",
    warning: "!",
    error: "×",
  };

  popup.className = type;

  popup.querySelector(".srta-popup-icon").textContent = iconMap[type] || "i";

  popup.querySelector(".srta-popup-title").textContent = title;

  popup.querySelector(".srta-popup-message").textContent = messageText;

  popup.classList.add("is-open");

  setTimeout(function () {
    const okButton = popup.querySelector(".srta-popup-ok");

    if (okButton) {
      okButton.focus();
    }
  }, 50);
}

async function showConfirmPopup(message, title = "ยืนยันการทำรายการ") {
  ensureAppPopup();

  const popup = document.getElementById("srta-app-popup");

  const cancelButton = popup.querySelector(".srta-popup-cancel");

  popup.className = "warning";

  popup.querySelector(".srta-popup-icon").textContent = "?";

  popup.querySelector(".srta-popup-title").textContent = title;

  popup.querySelector(".srta-popup-message").textContent = String(
    message ?? "",
  );

  if (cancelButton) {
    cancelButton.style.display = "inline-flex";

    cancelButton.style.alignItems = "center";

    cancelButton.style.justifyContent = "center";
  }

  popup.classList.add("is-open");

  return await new Promise(function (resolve) {
    popup._confirmResolver = resolve;

    setTimeout(function () {
      if (cancelButton) {
        cancelButton.focus();
      }
    }, 50);
  });
}

// ====================
// SUPABASE
// ====================

const SUPABASE_URL = "https://fuvnqxiwiniigabzaejg.supabase.co";

const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ1dm5xeGl3aW5paWdhYnphZWpnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzMjMxNjEsImV4cCI6MjA5NDg5OTE2MX0.7AECH9EkMjGHFZYh6SIrpVo1ulWrf_SK5Ui-AYpCdNg";

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ====================
// LOGIN CHECK
// ====================

async function requireLogin() {
  const { data } = await supabase.auth.getUser();

  if (data.user?.id !== "6b51d341-f6f9-4e10-bee6-2ca70fbc510a") {
    window.location.href = "./login.html";
  }
}

requireLogin();

// ====================
// CURRENT PROJECT
// ====================

const urlParams = new URLSearchParams(window.location.search);

const currentProjectId = urlParams.get("mode") === "preview" ? null : urlParams.get("project_id");
if (!currentProjectId) {
  document.title = "เปิดไฟล์ GIS ชั่วคราว";
  document.querySelector(".app-name").textContent = "เปิดไฟล์ GIS ชั่วคราว";
  document.querySelector(".app-subtitle").textContent = "ไม่บันทึกไฟล์ · ออกจากหน้าแล้วข้อมูลจะหาย";
  document.getElementById("back-project-btn")?.style.setProperty("display","none","important");
  document.getElementById("show-attribute-table").textContent = "ตารางข้อมูล";
  document.getElementById("clear-drawings").textContent = "ล้างข้อมูล";
  document.querySelector("#attribute-table b").textContent = "ข้อมูลไฟล์ชั่วคราว";
  document.querySelector("#attribute-table thead tr").innerHTML =
    "<th>ไฟล์</th><th>ประเภท</th><th>ข้อมูล</th><th>ขนาด</th><th>แผนที่</th>";
  window.addEventListener("pageshow", event => { if (event.persisted) location.reload(); });
}

console.log("CURRENT PROJECT ID:", currentProjectId);

// ====================
// CREATE MAP
// ====================

const map = L.map("map", {
  zoomControl: false,
  zoomAnimation: true,
  fadeAnimation: true,
  markerZoomAnimation: true,
}).setView([13.7563, 100.5018], 6);

// ====================
// FIX MAP SIZE
// ====================

window.addEventListener("load", function () {
  map.invalidateSize();

  setTimeout(function () {
    map.invalidateSize();
  }, 300);
});

// ====================
// ZOOM CONTROL
// ====================

L.control
  .zoom({
    position: "topleft",
  })
  .addTo(map);

// ====================
// SRTA LAYER PANEL - IMAGE STYLE
// ====================

// ====================
// BASEMAP
// ====================

const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap",
  maxZoom: 22,
});

const googleMap = L.tileLayer(
  "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
  {
    attribution: "Google Map",
    maxZoom: 22,
  },
);

const googleSatellite = L.tileLayer(
  "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
  {
    attribution: "Google Satellite",
    maxZoom: 22,
  },
).addTo(map);

const googleHybrid = L.tileLayer(
  "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",
  {
    attribution: "Google Hybrid",
    maxZoom: 22,
  },
);

const esriSatellite = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    attribution: "Esri",
    maxZoom: 22,
  },
);

// ====================
// DEPARTMENT OF LAND WMS
// ====================

const dolWmsLayer = L.tileLayer.wms("https://ms.longdo.com/mapproxy/service", {
  layers: "dol",
  format: "image/png",
  transparent: true,
  version: "1.1.1",
  attribution: "Department of Land WMS / Longdo",
});

// ====================
// LAYER CONTROL
// ====================

const baseMaps = {
  OpenStreetMap: osm,
  "Google Map": googleMap,
  "Google Satellite": googleSatellite,
  "Google Hybrid": googleHybrid,
  "Esri Satellite": esriSatellite,
};

const overlayMaps = {
  "Department of Land WMS": dolWmsLayer,
};
window.SRTA_BASEMAPS = baseMaps;

window.SRTA_OVERLAYS = overlayMaps;

const layerControl = L.control
  .layers(baseMaps, overlayMaps, {
    position: "bottomright",
    collapsed: false,
  })
  .addTo(map);

window.layerControl = layerControl;

// ====================
// SRTA LAYER PANEL - IMAGE STYLE
// ====================

// ====================
// SEARCHABLE LAYERS
// ====================

const searchableLayers = [];

// ====================
// LOAD KML
// ====================

for (const kmlFile of CONFIG.kmlFiles) {
  loadKMLLayer(map, layerControl, searchableLayers, kmlFile.path, kmlFile.name);
}

// ====================
// LOAD SHAPEFILE
// ====================

for (const shpFile of CONFIG.shpFiles) {
  loadShapefileLayer(
    map,
    layerControl,
    searchableLayers,
    shpFile.path,
    shpFile.name,
  );
}

// ====================
// AREA FORMAT
// ====================

function formatThaiArea(squareMeters) {
  const totalWa = squareMeters / 4;

  const rai = Math.floor(totalWa / 400);

  const ngan = Math.floor((totalWa % 400) / 100);

  const wa = totalWa % 100;

  return {
    squareMeters: squareMeters.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),

    thaiArea: rai + " ไร่ - " + ngan + " งาน - " + wa.toFixed(2) + " วา",
  };
}


// ====================
// OFFICIAL / ORIGINAL AREA
// ====================

function parseAreaNumber(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const normalized = String(value)
    .replace(/,/g, "")
    .replace(/\s+/g, "")
    .trim();

  const parsed = Number(normalized);

  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function getOfficialAreaFromProperties(properties) {
  const props = properties || {};
  const normalized = {};

  Object.keys(props).forEach(function (key) {
    const normalizedKey = String(key)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    normalized[normalizedKey] = {
      key: key,
      value: props[key],
    };
  });

  const preferredKeys = [
    "officialareasqm",
    "sumarea",
    "areasqm",
    "shapearea",
    "shapeareasqm",
    "gisarea",
    "cadarea",
  ];

  for (const preferredKey of preferredKeys) {
    const match = normalized[preferredKey];

    if (!match) {
      continue;
    }

    const area = parseAreaNumber(match.value);

    if (area !== null) {
      return {
        area: area,
        fieldName: match.key,
      };
    }
  }

  return {
    area: null,
    fieldName: null,
  };
}

function getLayerAreaInfo(layer) {
  const calculatedArea = turf.area(layer.toGeoJSON());
  const officialArea = parseAreaNumber(layer._officialAreaSqm);
  const source = layer._areaSource || "WEB_CALCULATED";

  return {
    officialArea: officialArea,
    calculatedArea: calculatedArea,
    displayArea: officialArea !== null ? officialArea : calculatedArea,
    source: officialArea !== null ? source : "WEB_CALCULATED",
    isOfficial: officialArea !== null,
  };
}

function getAreaSourceLabel(source) {
  const value = String(source || "");

  if (value === "DWG") return "ไฟล์ DWG ต้นฉบับ";
  if (value === "WEB_DRAW") return "วาดบนหน้าเว็บ";
  if (value === "WEB_CALCULATED") return "คำนวณจากรูปแปลงบนเว็บ";
  if (value.startsWith("SHP:")) return "ฟิลด์ " + value.slice(4) + " จาก Shapefile";
  if (value.startsWith("KML:")) return "ฟิลด์ " + value.slice(4) + " จาก KML/KMZ";

  return value || "คำนวณจากรูปแปลงบนเว็บ";
}

// ====================
// DISTANCE FORMAT
// ====================

function formatDistance(meters) {
  if (meters >= 1000) {
    return (
      (meters / 1000).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + " กิโลเมตร"
    );
  }

  return (
    meters.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " เมตร"
  );
}

function calculatePolylineDistance(latlngs) {
  let distance = 0;

  for (let i = 0; i < latlngs.length - 1; i++) {
    distance += latlngs[i].distanceTo(latlngs[i + 1]);
  }

  return distance;
}

// ====================
// DRAW GROUPS
// ====================

const drawnItems = new L.FeatureGroup();

const snapGuideLayers = new L.FeatureGroup();

map.addLayer(drawnItems);

map.addLayer(snapGuideLayers);

layerControl.addOverlay(drawnItems, "เครื่องมือวัด / พื้นที่ที่วาด");

window.drawnItems = drawnItems;

// ====================
// UPLOAD PARCEL DOCUMENT
// ====================

function cleanFileName(fileName) {
  const extension = fileName.includes(".")
    ? "." + fileName.split(".").pop().toLowerCase()
    : "";

  const baseName = fileName
    .replace(/\.[^/.]+$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  return (baseName || "document") + extension;
}

async function uploadParcelDocument(file, projectId, documentType) {
  if (!file) {
    return null;
  }

  const safeFileName = cleanFileName(file.name);

  const uniqueName = Date.now() + "_" + safeFileName;

  const filePath = projectId + "/" + documentType + "/" + uniqueName;

  const { data, error } = await supabase.storage
    .from("parcel-documents")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error("UPLOAD DOCUMENT ERROR:", documentType, error);

    throw error;
  }

  return data.path;
}

// ====================
// UPLOAD ORIGINAL SOURCE FILE
// ====================

async function uploadOriginalSourceFile(file, projectId) {
  if (!file) {
    return null;
  }

  const safeFileName = cleanFileName(file.name);
  const extension = safeFileName.includes(".")
    ? safeFileName.split(".").pop().toLowerCase()
    : "";

  const uniqueName =
    Date.now() +
    "_" +
    Math.random().toString(36).slice(2, 8) +
    "_" +
    safeFileName;

  const filePath = projectId + "/source/" + uniqueName;
  const uploadedAt = new Date().toISOString();

  const { data, error } = await supabase.storage
    .from("parcel-source-files")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "application/octet-stream",
    });

  if (error) {
    console.error("UPLOAD SOURCE FILE ERROR:", error);

    throw error;
  }

  return {
    path: data.path,
    name: file.name,
    type: extension,
    size: file.size,
    uploadedAt: uploadedAt,
  };
}

// ====================
// COVER PHOTO
// ====================

async function compressCoverPhoto(
  file,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.78,
) {
  return await new Promise(function (resolve, reject) {
    const image = new Image();

    const objectUrl = URL.createObjectURL(file);

    image.onload = function () {
      try {
        let width = image.naturalWidth;

        let height = image.naturalHeight;

        const scale = Math.min(1, maxWidth / width, maxHeight / height);

        width = Math.round(width * scale);

        height = Math.round(height * scale);

        const canvas = document.createElement("canvas");

        canvas.width = width;

        canvas.height = height;

        const context = canvas.getContext("2d");

        context.drawImage(image, 0, 0, width, height);

        canvas.toBlob(
          function (blob) {
            URL.revokeObjectURL(objectUrl);

            if (!blob) {
              reject(new Error("ไม่สามารถบีบอัดรูปภาพได้"));

              return;
            }

            resolve(blob);
          },
          "image/webp",
          quality,
        );
      } catch (error) {
        URL.revokeObjectURL(objectUrl);

        reject(error);
      }
    };

    image.onerror = function () {
      URL.revokeObjectURL(objectUrl);

      reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพได้"));
    };

    image.src = objectUrl;
  });
}

async function uploadParcelCoverPhoto(file, projectId) {
  if (!file) {
    return null;
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("ไฟล์รูปปกต้องเป็นรูปภาพเท่านั้น");
  }

  const compressedBlob = await compressCoverPhoto(file);

  const filePath =
    projectId +
    "/cover/" +
    Date.now() +
    "_" +
    Math.random().toString(36).slice(2, 8) +
    ".webp";

  const { data, error } = await supabase.storage
    .from("parcel-photos")
    .upload(filePath, compressedBlob, {
      cacheControl: "3600",
      upsert: false,
      contentType: "image/webp",
    });

  if (error) {
    console.error("UPLOAD COVER PHOTO ERROR:", error);

    throw error;
  }

  return data.path;
}

// ====================
// AUTO SAVE
// ====================

async function saveDrawings(newDwgLayers = null) {
  try {
    if (!currentProjectId) {
      console.warn("ไม่มี project_id ระบบจะไม่บันทึกแปลงเข้า Project");
      return false;
    }

    const polygonLayers = newDwgLayers ?? [];
    if (!newDwgLayers) {
      drawnItems.eachLayer(function (layer) {
        if (layer instanceof L.Polygon || layer instanceof L.Rectangle) {
          polygonLayers.push(layer);
        }
      });
    }

    if (polygonLayers.length === 0) {
      console.warn("ไม่มี polygon สำหรับ save");
      return;
    }

    const features = [];

    for (const layer of polygonLayers) {
      const geojson = layer.toGeoJSON();
      if (layer._gisStyle) geojson.properties = { ...geojson.properties, gis_style: layer._gisStyle };

      const props =
        layer.feature && layer.feature.properties
          ? layer.feature.properties
          : {};

      const documentFiles = layer._documentFiles || {};

      const oldDocumentPaths = layer._documentPaths || {};

      const newCoverPhotoFile = layer._coverPhotoFile || null;

      const oldCoverPhotoPath = layer._coverPhotoPath || null;

      const coverPhotoPath = newCoverPhotoFile
        ? await uploadParcelCoverPhoto(newCoverPhotoFile, currentProjectId)
        : oldCoverPhotoPath;

      layer._coverPhotoPath = coverPhotoPath;

      layer._coverPhotoFile = null;

      const jointRecordPath = documentFiles.joint_record
        ? await uploadParcelDocument(
            documentFiles.joint_record,
            currentProjectId,
            "joint_record",
          )
        : oldDocumentPaths.joint_record_path || null;

      const td3Path = documentFiles.td3
        ? await uploadParcelDocument(documentFiles.td3, currentProjectId, "td3")
        : oldDocumentPaths.td3_path || null;

      const td8Path = documentFiles.td8
        ? await uploadParcelDocument(documentFiles.td8, currentProjectId, "td8")
        : oldDocumentPaths.td8_path || null;

      const jointPlanPath = documentFiles.joint_plan
        ? await uploadParcelDocument(
            documentFiles.joint_plan,
            currentProjectId,
            "joint_plan",
          )
        : oldDocumentPaths.joint_plan_path || null;

      const relatedDoc1Path = documentFiles.related_doc_1
        ? await uploadParcelDocument(
            documentFiles.related_doc_1,
            currentProjectId,
            "related_doc_1",
          )
        : oldDocumentPaths.related_doc_1_path || null;

      const relatedDoc2Path = documentFiles.related_doc_2
        ? await uploadParcelDocument(
            documentFiles.related_doc_2,
            currentProjectId,
            "related_doc_2",
          )
        : oldDocumentPaths.related_doc_2_path || null;

      const relatedDoc3Path = documentFiles.related_doc_3
        ? await uploadParcelDocument(
            documentFiles.related_doc_3,
            currentProjectId,
            "related_doc_3",
          )
        : oldDocumentPaths.related_doc_3_path || null;

      layer._documentPaths = {
        joint_record_path: jointRecordPath,
        td3_path: td3Path,
        td8_path: td8Path,
        joint_plan_path: jointPlanPath,
        related_doc_1_path: relatedDoc1Path,
        related_doc_2_path: relatedDoc2Path,
        related_doc_3_path: relatedDoc3Path,
      };

      layer._documentFiles = {};

      const calculatedArea = turf.area(geojson);
      const officialArea = parseAreaNumber(layer._officialAreaSqm);
      const displayArea = officialArea !== null ? officialArea : calculatedArea;
      const areaSource =
        officialArea !== null
          ? layer._areaSource || "ORIGINAL_FILE"
          : layer._areaSource || "WEB_CALCULATED";

      layer._calculatedAreaSqm = calculatedArea;

      const sourceFileInfo = layer._sourceFileInfo || {};

      features.push({
        project_id: currentProjectId,
        parcel_name: props.name || "",
        owner: props.owner || "",
        note: props.note || "",
        docno: props.docno || "",
        area_sqm: displayArea,
        official_area_sqm: officialArea,
        calculated_area_sqm: calculatedArea,
        area_source: areaSource,
        geojson: geojson,
        source_file_path: sourceFileInfo.path || null,
        source_file_name: sourceFileInfo.name || null,
        source_file_type: sourceFileInfo.type || null,
        source_file_size: sourceFileInfo.size || null,
        source_uploaded_at: sourceFileInfo.uploadedAt || null,
        cover_photo_path: coverPhotoPath,

        joint_record_path: jointRecordPath,
        td3_path: td3Path,
        td8_path: td8Path,
        joint_plan_path: jointPlanPath,
        related_doc_1_path: relatedDoc1Path,
        related_doc_2_path: relatedDoc2Path,
        related_doc_3_path: relatedDoc3Path,
      });
    }

    // นำเข้า DWG เพิ่มเฉพาะชุดใหม่ โดยไม่ลบข้อมูลเดิม
    if (!newDwgLayers) {
      const deleteResult = await supabase
        .from("survey_project_parcels")
        .delete()
        .eq("project_id", currentProjectId);

      if (deleteResult.error) {
        console.error("DELETE PROJECT PARCEL ERROR:", deleteResult.error);
        return;
      }
    }

    const insertResult = await supabase
      .from("survey_project_parcels")
      .insert(features);

    if (insertResult.error) {
      console.error("INSERT PROJECT PARCEL ERROR:", insertResult.error);
      document.dispatchEvent(new CustomEvent("tong-action", { detail: "error" }));

      showAppPopup("บันทึกข้อมูลแปลงไม่สำเร็จ");

      return;
    }

    console.log("SAVE PROJECT PARCEL SUCCESS:", features.length);
      document.dispatchEvent(new CustomEvent("tong-action", { detail: "saved" }));
    return true;
  } catch (error) {
    console.error("SAVE DRAWINGS ERROR:", error);
      document.dispatchEvent(new CustomEvent("tong-action", { detail: "error" }));

    showAppPopup("บันทึกแปลงหรือเอกสารไม่สำเร็จ");
  }
}

// ====================
// LOAD DRAWINGS
// ====================

async function loadDrawings() {
  try {
    if (!currentProjectId) {
      console.warn("ไม่มี project_id จึงไม่โหลดแปลงของโครงการ");
      updateAttributeTable();
      return;
    }

    const { data, error } = await supabase
      .from("survey_project_parcels")
      .select("*")
      .eq("project_id", currentProjectId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("LOAD PROJECT DRAWINGS ERROR:", error);
      return;
    }

    drawnItems.clearLayers();
    snapGuideLayers.clearLayers();

    const loadedLayers = [];

    (data || []).forEach(function (item) {
      if (!item.geojson) {
        return;
      }

      L.geoJSON(item.geojson, {
        style: feature => drawPathOptions(normalizeDrawingStyle(feature.properties?.gis_style, EXISTING_PARCEL_STYLE)),

        onEachFeature: function (feature, layer) {
          layer._gisStyle = normalizeDrawingStyle(feature.properties?.gis_style, EXISTING_PARCEL_STYLE);
          layer.feature = {
            type: "Feature",
            properties: {
              gis_style: layer._gisStyle,
              name: item.parcel_name || "",
              owner: item.owner || "",
              note: item.note || "",
              docno: item.docno || "",
            },
            geometry: feature.geometry,
          };

          layer._parcelId = item.id;

          layer._officialAreaSqm = parseAreaNumber(item.official_area_sqm);
          layer._calculatedAreaSqm = parseAreaNumber(item.calculated_area_sqm);
          layer._areaSource =
            item.area_source ||
            (layer._officialAreaSqm !== null
              ? "ORIGINAL_FILE"
              : "WEB_CALCULATED");

          layer._sourceFileInfo = {
            path: item.source_file_path || null,
            name: item.source_file_name || null,
            type: item.source_file_type || null,
            size: item.source_file_size || null,
            uploadedAt: item.source_uploaded_at || null,
          };

          layer._coverPhotoPath = item.cover_photo_path || null;

          layer._coverPhotoFile = null;

          layer._documentPaths = {
            joint_record_path: item.joint_record_path || null,
            td3_path: item.td3_path || null,
            td8_path: item.td8_path || null,
            joint_plan_path: item.joint_plan_path || null,
            related_doc_1_path: item.related_doc_1_path || null,
            related_doc_2_path: item.related_doc_2_path || null,
            related_doc_3_path: item.related_doc_3_path || null,
          };

          layer._documentFiles = {};

          drawnItems.addLayer(layer);
          snapGuideLayers.addLayer(layer);
          loadedLayers.push(layer);

          if (layer instanceof L.Polygon) {
            bindAreaPopup(layer);

            layer.on("click", function () {
              bindAreaPopup(layer);

              setTimeout(function () {
                layer.openPopup();
              }, 100);
            });
          }
        },
      });
    });

    updateAttributeTable();

    if (loadedLayers.length > 0) {
      const group = L.featureGroup(loadedLayers);

      map.fitBounds(group.getBounds(), {
        padding: [60, 60],
        maxZoom: 19,
      });
    }

    setTimeout(function () {
      map.invalidateSize();
    }, 250);

    console.log("LOAD PROJECT DRAWINGS SUCCESS:", loadedLayers.length);
  } catch (error) {
    console.error("LOAD PROJECT DRAWINGS CATCH ERROR:", error);
  }
}

// ====================
// PARCEL INFO
// ====================

function openParcelForm(layer) {
  return new Promise(function (resolve) {
    const modal = document.getElementById("parcel-form-modal");

    const nameInput = document.getElementById("parcel-name");

    const ownerInput = document.getElementById("parcel-owner");

    const docnoInput = document.getElementById("parcel-docno");

    const noteInput = document.getElementById("parcel-note");

    const jointRecordInput = document.getElementById("parcel-joint-record");

    const td3Input = document.getElementById("parcel-td3");

    const td8Input = document.getElementById("parcel-td8");

    const jointPlanInput = document.getElementById("parcel-joint-plan");

    const relatedDoc1Input = document.getElementById("parcel-related-doc-1");

    const relatedDoc2Input = document.getElementById("parcel-related-doc-2");

    const relatedDoc3Input = document.getElementById("parcel-related-doc-3");

    const coverPhotoInput = document.getElementById("parcel-cover-photo");

    const saveButton = document.getElementById("parcel-save");

    const cancelButton = document.getElementById("parcel-cancel");

    const oldProps =
      layer.feature && layer.feature.properties ? layer.feature.properties : {};

    nameInput.value = oldProps.name || "";

    ownerInput.value = oldProps.owner || "";

    docnoInput.value = oldProps.docno || "";

    noteInput.value = oldProps.note || "";

    if (coverPhotoInput) {
      coverPhotoInput.value = "";
    }

    modal.style.display = "flex";

    function closeForm(result) {
      modal.style.display = "none";

      saveButton.onclick = null;
      cancelButton.onclick = null;

      resolve(result);
    }

    saveButton.onclick = function () {
      layer.feature = {
        type: "Feature",
        properties: {
          ...(layer._gisStyle ? { gis_style: layer._gisStyle } : {}),
          name: nameInput.value || "parcel",
          owner: ownerInput.value || "",
          docno: docnoInput.value || "",
          note: noteInput.value || "",
        },
        geometry: null,
      };

      layer._documentFiles = {
        joint_record: jointRecordInput.files[0] || null,

        td3: td3Input.files[0] || null,

        td8: td8Input.files[0] || null,

        joint_plan: jointPlanInput.files[0] || null,

        related_doc_1: relatedDoc1Input.files[0] || null,

        related_doc_2: relatedDoc2Input.files[0] || null,

        related_doc_3: relatedDoc3Input.files[0] || null,
      };

      layer._coverPhotoFile =
        coverPhotoInput && coverPhotoInput.files[0]
          ? coverPhotoInput.files[0]
          : null;

      closeForm(true);
    };

    cancelButton.onclick = function () {
      closeForm(false);
    };
  });
}

// ====================
// POPUP AREA
// ====================

function buildParcelPopupContent(layer) {
  const areaInfo = getLayerAreaInfo(layer);
  const areaText = formatThaiArea(areaInfo.displayArea);
  const props =
    layer.feature && layer.feature.properties ? layer.feature.properties : {};

  return (
    '<div class="parcel-popup">' +
    "<h3>" +
    (props.name || "พื้นที่แปลง") +
    "</h3>" +
    "<table>" +
    "<tr>" +
    "<td><b>เจ้าของ</b></td>" +
    "<td>" +
    (props.owner || "-") +
    "</td>" +
    "</tr>" +
    "<tr>" +
    "<td><b>เลขเอกสาร</b></td>" +
    "<td>" +
    (props.docno || "-") +
    "</td>" +
    "</tr>" +
    "<tr>" +
    "<td><b>พื้นที่</b></td>" +
    "<td>" +
    areaText.thaiArea +
    "</td>" +
    "</tr>" +
    "<tr>" +
    "<td><b>ตารางเมตร</b></td>" +
    "<td>" +
    areaText.squareMeters +
    "</td>" +
    "</tr>" +
    "</table>" +
    '<div style="margin-top:8px;">' +
    (props.note || "-") +
    "</div>" +
    "</div>"
  );
}

// ====================
// BIND POPUP
// ====================


const measurementPopupOptions = { minWidth: 260, maxWidth: 340, className: "gis-measure-popup", autoPanPadding: L.point(24, 24) };

function measurementPopup(title, rows, metric = false) {
  const root = document.createElement("div");
  root.className = "gis-measure-card";
  const header = document.createElement("h3");
  header.textContent = title;
  root.append(header);
  const body = document.createElement("div");
  body.className = "gis-measure-body";
  rows.forEach(([label, value], index) => {
    const row = document.createElement("div");
    row.className = metric && index === 0 ? "gis-measure-metric" : "gis-measure-row";
    const caption = document.createElement("span");
    caption.textContent = label;
    const number = document.createElement("strong");
    number.textContent = value;
    row.append(caption, number);
    body.append(row);
  });
  root.append(body);
  return root;
}

function bindMeasurementPopup(layer) {
  if (layer instanceof L.Marker) {
    const p = layer.getLatLng();
    layer.bindPopup(measurementPopup("พิกัดตำแหน่ง", [
      ["ละติจูด (Latitude)", p.lat.toFixed(6)],
      ["ลองจิจูด (Longitude)", p.lng.toFixed(6)],
    ]), measurementPopupOptions);
  } else if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
    layer.bindPopup(measurementPopup("ข้อมูลเส้น", [
      ["ระยะทางรวม", formatDistance(calculatePolylineDistance(layer.getLatLngs()))],
    ], true), measurementPopupOptions);
  }
}

function bindAreaPopup(layer) {
  if (!currentProjectId) {
    const area = formatThaiArea(getLayerAreaInfo(layer).displayArea);
    layer.bindPopup(measurementPopup(layer.feature?.properties?.name || "ข้อมูลแปลง", [
      ["พื้นที่ (ตารางเมตร)", area.squareMeters + " ตร.ม."],
      ["ไร่ – งาน – ตารางวา", area.thaiArea],
    ], true), measurementPopupOptions);
    return;
  }
  const popupContent = buildParcelPopupContent(layer);

  layer.bindPopup(popupContent, {
    minWidth: 280,
    maxWidth: 380,
    className: "gis-parcel-popup",
    autoPanPadding: L.point(24, 24),
  });
}

// ====================
// DRAW CONTROL
// ====================


const DEFAULT_DRAW_STYLE = { color: "#ffdc43", weight: 4, fill: true, fillOpacity: 0.15 };
const EXISTING_PARCEL_STYLE = { color: "#00bcd4", weight: 3, fill: true, fillOpacity: 0.18 };
let drawingStyle = { ...DEFAULT_DRAW_STYLE };

function normalizeDrawingStyle(style = {}, fallback = DEFAULT_DRAW_STYLE) {
  const color = /^#[0-9a-f]{6}$/i.test(style?.color || "") ? style.color : fallback.color;
  const weight = Number(style?.weight);
  const fillOpacity = Number(style?.fillOpacity);
  return {
    color,
    weight: Number.isFinite(weight) ? Math.min(10, Math.max(1, weight)) : fallback.weight,
    fill: typeof style?.fill === "boolean" ? style.fill : fallback.fill,
    fillOpacity: Number.isFinite(fillOpacity) ? Math.min(0.8, Math.max(0, fillOpacity)) : fallback.fillOpacity,
  };
}

function drawPathOptions(s, isArea = true) {
  return {
    color: s.color, weight: s.weight, opacity: 1, lineCap: "round", lineJoin: "round",
    fill: isArea && s.fill, fillColor: s.color, fillOpacity: isArea && s.fill ? s.fillOpacity : 0,
    className: "gis-drawn-path",
  };
}

function drawingOptions() {
  return {
    polygon: { shapeOptions: drawPathOptions(drawingStyle), guidelineDistance: 8 },
    rectangle: { shapeOptions: drawPathOptions(drawingStyle) },
    polyline: { shapeOptions: drawPathOptions(drawingStyle, false), guidelineDistance: 8 },
  };
}

function addDrawingStyleControl() {
  const control = L.control({ position: "topleft" });
  control.onAdd = function () {
    const root = L.DomUtil.create("div", "gis-style-control");
    root.innerHTML = `
      <button type="button" class="gis-style-trigger" title="รูปแบบการวาด" aria-label="รูปแบบการวาด" aria-expanded="false">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19 17 6l3 3L7 22H4z"/><path d="m14 9 3 3M3 4h8M3 8h5"/></svg>
      </button>
      <section class="gis-style-panel" hidden>
        <div class="gis-style-title"><strong>รูปแบบการวาด</strong><button type="button" class="gis-style-close" aria-label="ปิด">×</button></div>
        <div class="gis-style-preview" aria-hidden="true"><svg viewBox="0 0 180 52"><path d="M12 40 40 9 105 13 158 39 12 40Z" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
        <label class="gis-style-row">สีเส้นและแปลง <input type="color" class="gis-style-color" value="#ffdc43"></label>
        <label class="gis-style-label">ความหนาเส้น <output class="gis-style-weight-value">4 px</output></label>
        <input class="gis-style-weight" type="range" min="1" max="10" step="1" value="4" aria-label="ความหนาเส้น">
        <label class="gis-style-row">แสดงสีภายในแปลง <input class="gis-style-fill" type="checkbox" checked></label>
        <label class="gis-style-label">ความทึบของสี <output class="gis-style-opacity-value">15%</output></label>
        <input class="gis-style-opacity" type="range" min="0" max="80" step="5" value="15" aria-label="ความทึบของสีภายในแปลง">
        <div class="gis-style-footer"><span>ใช้กับรูปที่วาดถัดไป</span><button type="button" class="gis-style-reset">ค่าเริ่มต้น</button></div>
        <div class="gis-style-apply" hidden><label>ปรับรูปที่วาดแล้ว<select class="gis-style-target" aria-label="รูปที่ต้องการปรับ"></select></label><button type="button" class="gis-style-apply-button">ใช้รูปแบบกับรูปที่เลือก</button></div>
      </section>`;
    L.DomEvent.disableClickPropagation(root);
    L.DomEvent.disableScrollPropagation(root);
    root.addEventListener("keydown", event => event.stopPropagation());
    const get = selector => root.querySelector(selector);
    const panel = get(".gis-style-panel"), trigger = get(".gis-style-trigger");
    const color = get(".gis-style-color"), weight = get(".gis-style-weight");
    const fill = get(".gis-style-fill"), opacity = get(".gis-style-opacity");
    const target = get(".gis-style-target"), apply = get(".gis-style-apply");
    const applyButton = get(".gis-style-apply-button");
    function refreshTargets() {
      const previous = target.value;
      target.replaceChildren();
      if (currentProjectId) return;
      let number = 0;
      drawnItems.eachLayer(layer => {
        if (!(layer instanceof L.Polyline)) return;
        const option = document.createElement("option");
        option.value = String(L.stamp(layer));
        option.textContent = (layer instanceof L.Polygon ? "แปลง" : "เส้น") + " " + (++number);
        target.append(option);
      });
      if ([...target.options].some(option => option.value === previous)) target.value = previous;
      apply.hidden = target.options.length === 0;
    }
    function update() {
      drawingStyle = normalizeDrawingStyle({ color: color.value, weight: Number(weight.value), fill: fill.checked, fillOpacity: Number(opacity.value) / 100 });
      get(".gis-style-weight-value").textContent = drawingStyle.weight + " px";
      get(".gis-style-opacity-value").textContent = opacity.value + "%";
      opacity.disabled = !fill.checked;
      const path = get(".gis-style-preview path");
      path.setAttribute("stroke", drawingStyle.color);
      path.setAttribute("stroke-width", drawingStyle.weight);
      path.setAttribute("fill", drawingStyle.fill ? drawingStyle.color : "none");
      path.setAttribute("fill-opacity", drawingStyle.fillOpacity);
      drawControl.setDrawingOptions(drawingOptions());
    }
    function setOpen(open) {
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      if (open) refreshTargets();
    }
    trigger.addEventListener("click", () => setOpen(panel.hidden));
    get(".gis-style-close").addEventListener("click", () => setOpen(false));
    [color, weight, fill, opacity].forEach(input => input.addEventListener("input", update));
    get(".gis-style-reset").addEventListener("click", () => {
      color.value = DEFAULT_DRAW_STYLE.color;
      weight.value = DEFAULT_DRAW_STYLE.weight;
      fill.checked = DEFAULT_DRAW_STYLE.fill;
      opacity.value = DEFAULT_DRAW_STYLE.fillOpacity * 100;
      update();
    });
    applyButton.addEventListener("click", () => {
      const layer = drawnItems.getLayer(Number(target.value));
      if (currentProjectId || !(layer instanceof L.Polyline)) return;
      layer._gisStyle = { ...drawingStyle };
      layer.setStyle(drawPathOptions(layer._gisStyle, layer instanceof L.Polygon));
      if (layer.feature) layer.feature.properties = { ...layer.feature.properties, gis_style: layer._gisStyle };
    });
    drawnItems.on("layeradd layerremove", refreshTargets);
    map.on("draw:drawstart draw:editstart draw:deletestart", () => setOpen(false));
    update();
    return root;
  };
  control.addTo(map);
}

const drawControl = new L.Control.Draw({
  position: "topleft",

  draw: {
    ...drawingOptions(),
    circle: false,
    marker: true,
    circlemarker: false,
  },

  edit: {
    featureGroup: drawnItems,
    remove: true,
  },
});

map.addControl(drawControl);
addDrawingStyleControl();
installStreetView(map, L);
map.on("draw:drawstart draw:editstart draw:deletestart", () => document.dispatchEvent(new CustomEvent("tong-busy", {detail:true})));
map.on("draw:drawstop draw:editstop draw:deletestop", () => document.dispatchEvent(new CustomEvent("tong-busy", {detail:false})));
map.on("draw:drawstart", e => {
  if (["polygon", "rectangle"].includes(e.layerType)) document.dispatchEvent(new CustomEvent("tong-action", { detail: "draw" }));
});

if (currentProjectId) loadDrawings().then(loadReferences).catch(error => console.warn('Reference layers', error));

// ====================
// SNAP FINISHED POLYGON
// ====================

function snapLayerToExisting(layer, snapDistancePx = 40) {
  if (!(layer instanceof L.Polygon)) return;

  const currentLatLngs = layer.getLatLngs()[0];

  const guidePoints = [];

  drawnItems.eachLayer(function (guideLayer) {
    if (guideLayer === layer || !(guideLayer instanceof L.Polygon)) return;

    const guideLatLngs = guideLayer.getLatLngs()[0];

    guideLatLngs.forEach(function (latlng) {
      guidePoints.push(latlng);
    });
  });

  if (guidePoints.length === 0) return;

  const snappedLatLngs = currentLatLngs.map(function (latlng) {
    let nearestPoint = null;
    let nearestDistance = Infinity;

    const point = map.latLngToLayerPoint(latlng);

    guidePoints.forEach(function (guideLatLng) {
      const guidePoint = map.latLngToLayerPoint(guideLatLng);

      const distance = point.distanceTo(guidePoint);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestPoint = guideLatLng;
      }
    });

    if (nearestDistance <= snapDistancePx && nearestPoint) {
      return nearestPoint;
    }

    return latlng;
  });

  layer.setLatLngs([snappedLatLngs]);
  layer.redraw();
}

// ====================
// DRAW EVENT
// ====================

map.on(L.Draw.Event.CREATED, async function (event) {
  const layer = event.layer;

  const layerType = event.layerType;
  if (layer instanceof L.Polyline) {
    layer._gisStyle = { ...drawingStyle };
    layer.setStyle(drawPathOptions(layer._gisStyle, layer instanceof L.Polygon));
    layer.feature = { type: "Feature", properties: { gis_style: layer._gisStyle }, geometry: null };
  }

  // ====================
  // ADD TO MAP
  // ====================

  drawnItems.addLayer(layer);

  snapGuideLayers.addLayer(layer);

  if (layer instanceof L.Polygon || layer instanceof L.Rectangle) {
    layer._officialAreaSqm = null;
    layer._areaSource = "WEB_DRAW";
    layer._sourceFileInfo = {};
  }

  // ====================
  // SNAP POLYGON
  // ====================

  if (layerType === "polygon") {
    snapLayerToExisting(layer, 100);
  }

  // ====================
  // PARCEL FORM
  // ====================

  if (currentProjectId && (layerType === "polygon" || layerType === "rectangle")) {
    const saved = await openParcelForm(layer);

    if (!saved) {
      drawnItems.removeLayer(layer);

      snapGuideLayers.removeLayer(layer);

      return;
    }
  }

  // ====================
  // MARKER POPUP
  // ====================

  if (layerType === "marker" || layerType === "polyline") {
    bindMeasurementPopup(layer);
    setTimeout(() => layer.openPopup(), 200);
  }

  // ====================
  // POLYGON POPUP
  // ====================

  if (layer instanceof L.Polygon) {
    bindAreaPopup(layer);

    layer.on("click", function () {
      bindAreaPopup(layer);

      setTimeout(function () {
        layer.openPopup();
      }, 100);
    });

    setTimeout(function () {
      layer.openPopup();
    }, 300);
  }

  // ====================
  // SAVE + UPDATE
  // ====================

  if (currentProjectId) await saveDrawings();

  updateAttributeTable();
});

// ====================
// DRAW EDIT / DELETE SAVE
// ====================

map.on("draw:edited", async function (event) {
  event.layers.eachLayer(function (layer) {
    if (layer instanceof L.Polygon) {
      bindAreaPopup(layer);
    } else if (layer instanceof L.Marker || layer instanceof L.Polyline) {
      bindMeasurementPopup(layer);
    }
  });

  if (currentProjectId) await saveDrawings();

  updateAttributeTable();
});

map.on("draw:deleted", async function () {
  snapGuideLayers.clearLayers();

  drawnItems.eachLayer(function (layer) {
    snapGuideLayers.addLayer(layer);
  });

  if (currentProjectId) await saveDrawings();

  updateAttributeTable();
});

// ====================
// POPUP REFRESH WHEN CLICK
// ====================

drawnItems.on("click", function (event) {
  const layer = event.layer;

  if (layer instanceof L.Polygon) {
    bindAreaPopup(layer);
    layer.openPopup();
  }
});

// ====================
// ENABLE MAP INTERACTION
// ====================

function enableMapInteraction() {
  map.dragging.enable();

  map.doubleClickZoom.enable();

  map.scrollWheelZoom.enable();

  map.boxZoom.enable();

  map.keyboard.enable();
}

// ====================
// FIX MAP STUCK
// ====================

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    enableMapInteraction();
  }
});

map.on("draw:drawstop", enableMapInteraction);

map.on("draw:editstop", enableMapInteraction);

map.on("draw:deletestop", enableMapInteraction);

// ====================
// CURRENT LOCATION
// ====================

let currentLocationMarker = null;
let currentAccuracyCircle = null;

const locateButton = document.getElementById("locate-button");

if (locateButton) {
  locateButton.addEventListener("click", function () {
    if (!navigator.geolocation) {
      showAppPopup("อุปกรณ์นี้ไม่รองรับ GPS");
      return;
    }

    locateButton.textContent = "กำลังค้นหา...";

    navigator.geolocation.getCurrentPosition(
      function (position) {
        const lat = position.coords.latitude;

        const lng = position.coords.longitude;

        const accuracy = position.coords.accuracy;

        if (currentLocationMarker) {
          map.removeLayer(currentLocationMarker);
        }

        if (currentAccuracyCircle) {
          map.removeLayer(currentAccuracyCircle);
        }

        currentLocationMarker = L.marker([lat, lng]).addTo(map);

        currentAccuracyCircle = L.circle([lat, lng], {
          radius: accuracy,
          color: "#2563eb",
          fillColor: "#2563eb",
          fillOpacity: 0.12,
          weight: 2,
        }).addTo(map);

        currentLocationMarker.bindPopup(
          "<b>ตำแหน่งปัจจุบัน</b><br>" +
            "Latitude: " +
            lat.toFixed(6) +
            "<br>" +
            "Longitude: " +
            lng.toFixed(6) +
            "<br>" +
            "ความแม่นยำ: " +
            accuracy.toFixed(0) +
            " เมตร",
        );

        map.setView([lat, lng], 18);

        currentLocationMarker.openPopup();

        locateButton.textContent = "ตำแหน่งฉัน";
      },

      function (error) {
        console.error("GPS ERROR:", error);

        showAppPopup("ไม่สามารถดึงตำแหน่งได้");

        locateButton.textContent = "ตำแหน่งฉัน";
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  });
}

// ====================
// SEARCH
// ====================

let searchMarker = null;

const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("keydown", async function (event) {
    if (event.key !== "Enter") {
      return;
    }

    const keyword = event.target.value.trim().toLowerCase();

    if (!keyword) {
      return;
    }

    // ====================
    // SEARCH IN MAP LAYERS
    // ====================

    let foundLayer = null;

    for (const layer of searchableLayers) {
      if (!layer.feature || !layer.feature.properties) {
        continue;
      }

      const props = layer.feature.properties;

      for (const key in props) {
        const value = String(props[key]).toLowerCase();

        if (value.includes(keyword)) {
          foundLayer = layer;

          break;
        }
      }

      if (foundLayer) {
        break;
      }
    }

    // ====================
    // FOUND IN MAP
    // ====================

    if (foundLayer) {
      if (foundLayer.getLatLng) {
        map.setView(foundLayer.getLatLng(), 18);
      } else if (foundLayer.getBounds) {
        map.fitBounds(foundLayer.getBounds());
      }

      setTimeout(function () {
        foundLayer.openPopup();
      }, 200);

      return;
    }

    // ====================
    // SEARCH FROM NOMINATIM
    // ====================

    try {
      const response = await fetch(
        "https://nominatim.openstreetmap.org/search?format=json&q=" +
          encodeURIComponent(keyword),
      );

      const results = await response.json();

      if (!results || results.length === 0) {
        showAppPopup("ไม่พบข้อมูล");

        return;
      }

      const place = results[0];

      const lat = parseFloat(place.lat);

      const lon = parseFloat(place.lon);

      map.setView([lat, lon], 16);

      if (searchMarker) {
        map.removeLayer(searchMarker);
      }

      searchMarker = L.marker([lat, lon]).addTo(map);

      searchMarker.bindPopup(place.display_name);

      setTimeout(function () {
        searchMarker.openPopup();
      }, 200);
    } catch (error) {
      console.error("SEARCH ERROR:", error);
    }
  });
}

// ====================
// DWG IMPORT (CLOSED POLYLINE -> GEOJSON)
// ====================

const DWG_LIBRARY_VERSION = "0.7.7";

const DWG_LIBRARY_BASE =
  "https://cdn.jsdelivr.net/npm/@mlightcad/libredwg-web@" +
  DWG_LIBRARY_VERSION;

let dwgLibraryPromise = null;
let dwgReaderPromise = null;

async function loadDwgLibrary() {
  if (!dwgLibraryPromise) {
    dwgLibraryPromise = import(
      DWG_LIBRARY_BASE + "/dist/libredwg-web.js"
    );
  }

  return await dwgLibraryPromise;
}

async function getDwgReader() {
  if (!dwgReaderPromise) {
    dwgReaderPromise = (async function () {
      const dwgLibrary = await loadDwgLibrary();

      return await dwgLibrary.LibreDwg.create(
        DWG_LIBRARY_BASE + "/wasm",
      );
    })();
  }

  return await dwgReaderPromise;
}

function isFiniteCadPoint(point) {
  return (
    point &&
    Number.isFinite(Number(point.x)) &&
    Number.isFinite(Number(point.y))
  );
}

function pointsAreEqual(pointA, pointB, tolerance = 1e-7) {
  if (!isFiniteCadPoint(pointA) || !isFiniteCadPoint(pointB)) {
    return false;
  }

  return (
    Math.abs(Number(pointA.x) - Number(pointB.x)) <= tolerance &&
    Math.abs(Number(pointA.y) - Number(pointB.y)) <= tolerance
  );
}

function isClosedDwgPolyline(entity) {
  const vertices = Array.isArray(entity.vertices) ? entity.vertices : [];

  if (vertices.length < 3) {
    return false;
  }

  const polylineFlag = Number(entity.flag || 0);

  // LibreDWG Web บางไฟล์ DWG 2018+ คืนค่า Closed ของ LWPOLYLINE
  // เป็นบิต 512 แทนบิต 1 แม้ AutoCAD จะแสดง Closed = Yes
  const closedByFlag =
    (polylineFlag & 1) === 1 ||
    (entity.type === "LWPOLYLINE" && (polylineFlag & 512) === 512);

  const closedByCoordinates = pointsAreEqual(
    vertices[0],
    vertices[vertices.length - 1],
  );

  return closedByFlag || closedByCoordinates;
}

function interpolateBulgeSegment(start, end, bulge) {
  const x1 = Number(start.x);
  const y1 = Number(start.y);
  const x2 = Number(end.x);
  const y2 = Number(end.y);
  const safeBulge = Number(bulge || 0);

  if (!Number.isFinite(safeBulge) || Math.abs(safeBulge) < 1e-10) {
    return [[x1, y1]];
  }

  const dx = x2 - x1;
  const dy = y2 - y1;
  const chordLength = Math.hypot(dx, dy);

  if (chordLength < 1e-10) {
    return [[x1, y1]];
  }

  const includedAngle = 4 * Math.atan(safeBulge);
  const radius =
    (chordLength * (1 + safeBulge * safeBulge)) /
    (4 * Math.abs(safeBulge));

  const midpointX = (x1 + x2) / 2;
  const midpointY = (y1 + y2) / 2;
  const halfChord = chordLength / 2;
  const centerOffset = Math.sqrt(
    Math.max(0, radius * radius - halfChord * halfChord),
  );
  const normalX = -dy / chordLength;
  const normalY = dx / chordLength;
  const direction = safeBulge >= 0 ? 1 : -1;
  const centerX = midpointX + normalX * centerOffset * direction;
  const centerY = midpointY + normalY * centerOffset * direction;
  const startAngle = Math.atan2(y1 - centerY, x1 - centerX);

  const segmentCount = Math.max(
    4,
    Math.ceil(Math.abs(includedAngle) / (Math.PI / 18)),
  );

  const points = [];

  for (let index = 0; index < segmentCount; index++) {
    const ratio = index / segmentCount;
    const angle = startAngle + includedAngle * ratio;

    points.push([
      centerX + radius * Math.cos(angle),
      centerY + radius * Math.sin(angle),
    ]);
  }

  return points;
}

function extractClosedPolylineCoordinates(entity) {
  const rawVertices = (entity.vertices || []).filter(isFiniteCadPoint);

  if (rawVertices.length < 3) {
    return [];
  }

  const vertices = [...rawVertices];

  if (pointsAreEqual(vertices[0], vertices[vertices.length - 1])) {
    vertices.pop();
  }

  if (vertices.length < 3) {
    return [];
  }

  const coordinates = [];

  for (let index = 0; index < vertices.length; index++) {
    const currentVertex = vertices[index];
    const nextVertex = vertices[(index + 1) % vertices.length];
    const segmentPoints = interpolateBulgeSegment(
      currentVertex,
      nextVertex,
      currentVertex.bulge,
    );

    coordinates.push(...segmentPoints);
  }

  coordinates.push([...coordinates[0]]);

  return coordinates;
}

function classifyDwgCoordinates(coordinates) {
  if (
    coordinates.every(([x, y]) =>
      x >= -180 && x <= 180 && y >= -90 && y <= 90
    )
  ) {
    return "WGS84";
  }
  if (
    coordinates.every(([x, y]) =>
      x >= 100000 && x <= 900000 && y >= 0 && y <= 10000000
    )
  ) {
    return "UTM";
  }
  return "UNKNOWN";
}

function describeDwgRing({ entity, ring, index }) {
  const range = ring.reduce(
    (b, [x, y]) => ({
      minX: Math.min(b.minX, x),
      maxX: Math.max(b.maxX, x),
      minY: Math.min(b.minY, y),
      maxY: Math.max(b.maxY, y),
    }),
    { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
  );
  const format = n => n.toFixed(2);
  return (
    "รูปปิดที่ " + (index + 1) + " (Layer: " + (entity.layer || "-") + ")" +
    "\nX: " + format(range.minX) + " ถึง " + format(range.maxX) +
    "\nY: " + format(range.minY) + " ถึง " + format(range.maxY)
  );
}

function validateDwgParcelCoordinates(parcels) {
  const classified = parcels.map((parcel, index) => ({
    ...parcel,
    index,
    coordinateType: classifyDwgCoordinates(parcel.ring),
  }));
  const invalid = classified.filter(p => p.coordinateType === "UNKNOWN");
  const wgs = classified.filter(p => p.coordinateType === "WGS84");
  const utm = classified.filter(p => p.coordinateType === "UTM");
  if (!invalid.length && !(wgs.length && utm.length)) return;

  const sample = invalid.length ? invalid[0] : wgs[0];
  console.table(classified.map(p => ({
    parcel: p.index + 1,
    layer: p.entity.layer || "-",
    mode: p.coordinateType,
    firstX: p.ring[0][0],
    firstY: p.ring[0][1],
  })));

  throw new Error(
    "ตรวจพบ " + classified.length + " รูปปิด พิกัดไม่ตรงกันหรืออยู่นอกช่วงที่รองรับ" +
    "\nUTM: " + utm.length + " | WGS84: " + wgs.length + " | ไม่ทราบ: " + invalid.length +
    "\n" + describeDwgRing(sample) +
    "\nตรวจสอบพิกัดและ Layer ใน CAD ก่อนนำเข้า"
  );
}

async function detectDwgCoordinateMode(coordinates) {
  const type = classifyDwgCoordinates(coordinates);

  if (type !== "UTM") {
    return { type, zone: null };
  }

  const zoneAnswer = await window.SRTAAppPopup.prompt(
    "ไฟล์ DWG ใช้พิกัด UTM Zone ใด? พิมพ์ 47 หรือ 48",
    "47",
    "กำหนดระบบพิกัด",
  );

  if (zoneAnswer === null) {
    return {
      type: "CANCELLED",
      zone: null,
    };
  }

  const zone = Number(String(zoneAnswer).trim());

  if (zone !== 47 && zone !== 48) {
    throw new Error("กรุณาระบุ UTM Zone เป็น 47 หรือ 48 เท่านั้น");
  }

  return {
    type: "UTM",
    zone: zone,
  };
}

function utmToLongitudeLatitude(easting, northing, zoneNumber) {
  const semiMajorAxis = 6378137;
  const eccentricitySquared = 0.00669438;
  const scaleFactor = 0.9996;

  const x = Number(easting) - 500000;
  let y = Number(northing);

  // ระบบนี้รองรับประเทศไทยซึ่งอยู่ซีกโลกเหนือ
  const longitudeOrigin = (zoneNumber - 1) * 6 - 180 + 3;
  const eccentricityPrimeSquared =
    eccentricitySquared / (1 - eccentricitySquared);
  const meridionalArc = y / scaleFactor;
  const mu =
    meridionalArc /
    (semiMajorAxis *
      (1 -
        eccentricitySquared / 4 -
        (3 * eccentricitySquared * eccentricitySquared) / 64 -
        (5 * Math.pow(eccentricitySquared, 3)) / 256));

  const e1 =
    (1 - Math.sqrt(1 - eccentricitySquared)) /
    (1 + Math.sqrt(1 - eccentricitySquared));

  const phi1 =
    mu +
    ((3 * e1) / 2 - (27 * Math.pow(e1, 3)) / 32) * Math.sin(2 * mu) +
    ((21 * e1 * e1) / 16 - (55 * Math.pow(e1, 4)) / 32) *
      Math.sin(4 * mu) +
    ((151 * Math.pow(e1, 3)) / 96) * Math.sin(6 * mu) +
    ((1097 * Math.pow(e1, 4)) / 512) * Math.sin(8 * mu);

  const n1 =
    semiMajorAxis /
    Math.sqrt(1 - eccentricitySquared * Math.sin(phi1) ** 2);
  const t1 = Math.tan(phi1) ** 2;
  const c1 = eccentricityPrimeSquared * Math.cos(phi1) ** 2;
  const r1 =
    (semiMajorAxis * (1 - eccentricitySquared)) /
    Math.pow(1 - eccentricitySquared * Math.sin(phi1) ** 2, 1.5);
  const d = x / (n1 * scaleFactor);

  const latitudeRadians =
    phi1 -
    ((n1 * Math.tan(phi1)) / r1) *
      (d * d / 2 -
        ((5 + 3 * t1 + 10 * c1 - 4 * c1 * c1 - 9 * eccentricityPrimeSquared) *
          Math.pow(d, 4)) /
          24 +
        ((61 +
          90 * t1 +
          298 * c1 +
          45 * t1 * t1 -
          252 * eccentricityPrimeSquared -
          3 * c1 * c1) *
          Math.pow(d, 6)) /
          720);

  const longitudeRadians =
    (d -
      ((1 + 2 * t1 + c1) * Math.pow(d, 3)) / 6 +
      ((5 -
        2 * c1 +
        28 * t1 -
        3 * c1 * c1 +
        8 * eccentricityPrimeSquared +
        24 * t1 * t1) *
        Math.pow(d, 5)) /
        120) /
    Math.cos(phi1);

  return [
    longitudeOrigin + (longitudeRadians * 180) / Math.PI,
    (latitudeRadians * 180) / Math.PI,
  ];
}

function convertDwgCoordinatesToWgs84(coordinates, coordinateMode) {
  if (coordinateMode.type === "WGS84") {
    return coordinates.map(function (coordinate) {
      return [Number(coordinate[0]), Number(coordinate[1])];
    });
  }

  if (coordinateMode.type === "UTM") {
    return coordinates.map(function (coordinate) {
      return utmToLongitudeLatitude(
        coordinate[0],
        coordinate[1],
        coordinateMode.zone,
      );
    });
  }

  throw new Error(
    "ไม่สามารถระบุระบบพิกัดของ DWG ได้ กรุณาใช้ WGS84 หรือ UTM Zone 47/48",
  );
}


function calculateClosedCadPolylineArea(entity) {
  const rawVertices = (entity.vertices || []).filter(isFiniteCadPoint);

  if (rawVertices.length < 3) {
    return null;
  }

  const vertices = [...rawVertices];

  if (pointsAreEqual(vertices[0], vertices[vertices.length - 1])) {
    vertices.pop();
  }

  if (vertices.length < 3) {
    return null;
  }

  let signedDoubleArea = 0;
  let signedArcArea = 0;

  for (let index = 0; index < vertices.length; index++) {
    const start = vertices[index];
    const end = vertices[(index + 1) % vertices.length];
    const x1 = Number(start.x);
    const y1 = Number(start.y);
    const x2 = Number(end.x);
    const y2 = Number(end.y);

    // เลื่อนจุดกำเนิดเพื่อลดการสูญเสียความละเอียดของพิกัด UTM
    const origin = vertices[0];
    signedDoubleArea +=
      (x1 - origin.x) * (y2 - origin.y) - (x2 - origin.x) * (y1 - origin.y);

    const bulge = Number(start.bulge || 0);

    if (Number.isFinite(bulge) && Math.abs(bulge) > 1e-12) {
      const chordLength = Math.hypot(x2 - x1, y2 - y1);
      const theta = 4 * Math.atan(bulge);
      const radius =
        (chordLength * (1 + bulge * bulge)) /
        (4 * Math.abs(bulge));

      signedArcArea += 0.5 * radius * radius * (theta - Math.sin(theta));
    }
  }

  const area = Math.abs(signedDoubleArea / 2 + signedArcArea);

  return Number.isFinite(area) && area > 0 ? area : null;
}

function getDwgEntityArea(entity) {
  const candidateValues = [
    entity.area,
    entity.Area,
    entity.areaValue,
    entity.area_value,
  ];

  for (const candidate of candidateValues) {
    const area = parseAreaNumber(candidate);

    if (area !== null) {
      return area;
    }
  }

  return calculateClosedCadPolylineArea(entity);
}

// LibreDWG 0.7.7 อาจไม่คืนค่า isInPaperSpace แต่คืน BLOCK_RECORD
// และ ownerBlockRecordSoftId จึงต้องแยก Model Space ก่อนอ่านรูปปิด
function getDwgModelSpaceEntities(database) {
  const entities = Array.isArray(database.entities) ? database.entities : [];
  const records = database.tables?.BLOCK_RECORD?.entries;
  const modelRecord = Array.isArray(records)
    ? records.find(record => String(record.name).toUpperCase() === "*MODEL_SPACE")
    : null;

  // รายการ entities ของ Model Space ไม่รวมกรอบ Layout หรือ Block อื่น
  if (Array.isArray(modelRecord?.entities)) {
    return modelRecord.entities;
  }

  // กรณี reader คืนเฉพาะรายการรวม ให้ตรวจ owner จาก BLOCK_RECORD
  if (modelRecord?.handle != null) {
    const modelHandle = String(modelRecord.handle).toUpperCase();
    const owned = entities.filter(entity => entity.ownerBlockRecordSoftId != null);
    if (owned.length) {
      return owned.filter(entity =>
        String(entity.ownerBlockRecordSoftId).toUpperCase() === modelHandle
      );
    }
  }

  // รองรับ DWG รุ่นเดิมที่ไม่มีข้อมูล BLOCK_RECORD
  return entities.filter(entity => !entity.isInPaperSpace);
}

function matchesImportType(feature, kind) {
  const type = kind === "Line" ? "LineString" : kind;
  return [type, "Multi" + type].includes(feature.geometry?.type);
}

function cadReferenceRows(entities, kind) {
  const rows = [];
  for (const entity of entities) {
    if (entity.isInPaperSpace) continue;
    let vertices;
    if (kind === "Point" && entity.type === "POINT") vertices = [entity.position];
    else if (kind === "Line" && entity.type === "LINE") vertices = [entity.startPoint, entity.endPoint];
    else if (kind === "Line" && ["LWPOLYLINE", "POLYLINE2D"].includes(entity.type)
      && !isClosedDwgPolyline(entity)) vertices = entity.vertices;
    else continue;
    if (!vertices?.every(isFiniteCadPoint) || vertices.length < (kind === "Point" ? 1 : 2))
      throw new Error("พิกัดไม่ครบใน Layer " + entity.layer);
    const ring = [];
    for (let i = 1; i < vertices.length; i++) {
      const start = vertices[i - 1];
      ring.push(...interpolateBulgeSegment(start, vertices[i], start.bulge));
    }
    const last = vertices.at(-1);
    ring.push([Number(last.x), Number(last.y)]);
    rows.push({ entity, ring });
  }
  return rows;
}

function createImportDialog() {
  const dialog = document.createElement("dialog");
  dialog.style.cssText = "width:min(350px,82vw);border:none;border-radius:20px;padding:24px;box-shadow:0 16px 65px #23051040;color:#341621;font:inherit;margin:auto";
  dialog.id = "geometry-picker";
  dialog.setAttribute("aria-labelledby", "geometry-title");
  dialog.innerHTML = `
    <style>
      #geometry-picker::backdrop{background:#16061070;backdrop-filter:blur(3px)}
      #geometry-picker button{cursor:pointer;font:inherit;color:#761636;background:white;border:1px solid #e8dce0;border-radius:12px}
      #geometry-picker button[data-kind]{display:flex;align-items:center;gap:14px;width:100%;padding:13px;margin-top:10px;text-align:left}
      #geometry-picker button:hover,#geometry-picker button:focus-visible{background:#fff3f6;border-color:#971643}
      #geometry-picker svg{width:30px;height:30px;stroke:currentColor;stroke-width:2;fill:#f8d4df}
      #geometry-picker small{color:#675962;margin-left:auto}
    </style>
    <button type="button" aria-label="ปิด" style="float:right;width:32px;height:32px">×</button>
    <strong id="geometry-title" style="font-size:20px">นำเข้าไฟล์</strong>
    <div style="margin:6px 0 18px;color:#675962">เลือกประเภทข้อมูลที่ต้องการนำเข้า</div>
    <button type="button" data-kind="Point"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="6"/></svg>Point<small>จุด</small></button>
    <button type="button" data-kind="Line"><svg viewBox="0 0 32 32"><path fill="none" d="M3 25L12 9L21 21L29 5"/></svg>Line<small>เส้น</small></button>
    <button type="button" data-kind="Polygon"><svg viewBox="0 0 32 32"><path d="M4 12L21 3L29 19L14 28L4 23Z"/></svg>Polygon<small>แปลงที่ดิน</small></button>`;
  dialog.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    dialog.close();
    if (!button.dataset.kind) return;
    importParcelInput.dataset.kind = button.dataset.kind;
    importParcelInput.value = "";
    importParcelInput.accept = ".kml,.kmz,.zip,.dwg";
    importParcelInput.click();
  });
  document.body.append(dialog);
  return dialog;
}

function referenceGroup(data) {
  const group = L.geoJSON(data, {
    style: { color: "#007d86", weight: 4 },
    pointToLayer: (_, latlng) => L.circleMarker(latlng, {
      radius: 6, color: "#fff", weight: 2, fillColor: "#145fcc", fillOpacity: 1,
    }),
    onEachFeature(feature, layer) {
      const detail = document.createElement("div");
      detail.style.cssText = "white-space:pre-wrap;max-height:180px;overflow:auto";
      detail.textContent = [data.name, ...Object.entries(feature.properties || {})
        .map(([key, value]) => key + " = " + value)].join("\n");
      layer.bindPopup(detail);
    },
  });
  if (!group.getBounds().isValid()) throw new Error("ไม่พบพิกัดที่แสดงบนแผนที่ได้");
  return group;
}

const previewLayers = new Map();

function previewTable(body) {
  for (const [group, data] of previewLayers) {
    if (!map.hasLayer(group)) continue;
    group.eachLayer(layer => {
      const feature = layer.feature;
      const row = body.insertRow();
      const size = data.kind === "Polygon" ? turf.area(feature).toFixed(2) + " ตร.ม."
        : data.kind === "Line" ? turf.length(feature, { units: "meters" }).toFixed(2) + " ม." : "—";
      const detail = Object.entries(feature.properties || {}).map(([k,v]) => k + " = " + v).join(", ");
      for (const value of [data.name, data.kind, detail || "—", size]) row.insertCell().textContent = value;
      const zoom = document.createElement("button");
      zoom.textContent = "ซูม";
      zoom.onclick = () => layer.getBounds
        ? map.fitBounds(layer.getBounds(), { maxZoom: 19, padding: [60, 60] })
        : map.setView(layer.getLatLng(), 19);
      row.insertCell().append(zoom);
    });
  }
  if (map.hasLayer(drawnItems)) drawnItems.eachLayer(layer => {
    const feature = layer.toGeoJSON();
    const type = feature.geometry.type;
    const kind = type === "Polygon" || type === "MultiPolygon" ? "Polygon" : type === "LineString" ? "Line" : "Point";
    const size = kind === "Polygon" ? turf.area(feature).toFixed(2) + " ตร.ม."
      : kind === "Line" ? turf.length(feature, { units: "meters" }).toFixed(2) + " ม."
      : layer.getLatLng().lat.toFixed(6) + ", " + layer.getLatLng().lng.toFixed(6);
    const row = body.insertRow();
    for (const value of ["วาดบนแผนที่", kind, "ชั่วคราว", size]) row.insertCell().textContent = value;
    const zoom = document.createElement("button");
    zoom.textContent = "ซูม";
    zoom.onclick = () => layer.getBounds
      ? map.fitBounds(layer.getBounds(), { maxZoom: 19, padding: [60, 60] })
      : map.setView(layer.getLatLng(), 19);
    row.insertCell().append(zoom);
  });
  if (!body.rows.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 5;
    cell.textContent = "ยังไม่มีชั้นข้อมูลที่เปิดแสดง";
  }
}

function refreshPreviewTable() {
  if (!currentProjectId && document.getElementById("attribute-table").style.display === "block")
    updateAttributeTable();
}

function displayReference(group, data) {
  let panel = document.getElementById("imported-gis");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "imported-gis";
    panel.className = "layer-section";
    panel.innerHTML = '<div class="section-header">ไฟล์นำเข้า</div>';
    document.querySelector("#layerPanel .layer-body").prepend(panel);
  }
  const row = document.createElement("div");
  row.className = "layer-row";
  const toggle = document.createElement("input");
  toggle.type = "checkbox";
  toggle.checked = true;
  toggle.setAttribute("aria-label", data.name);
  toggle.onchange = () => {
    if (toggle.checked) group.addTo(map);
    else group.remove();
    refreshPreviewTable();
  };
  const zoom = document.createElement("button");
  zoom.type = "button";
  zoom.style.cssText = "background:none;color:#761636;border:0;text-align:left;overflow-wrap:anywhere;cursor:pointer;flex:1;min-width:0";
  zoom.textContent = data.kind + " · " + data.name;
  zoom.onclick = () => {
    toggle.checked = true;
    toggle.onchange();
    map.fitBounds(group.getBounds(), { maxZoom: 19, padding: [60, 60] });
  };
  row.append(toggle, zoom);
  if (!currentProjectId) {
    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.title = "เอาออกจากแผนที่";
    previewLayers.set(group, data);
    remove.onclick = () => {
      previewLayers.delete(group);
      group.remove();
      row.remove();
      if (panel.children.length === 1) panel.remove();
      refreshPreviewTable();
    };
    row.append(remove);
  }
  panel.append(row);
  group.addTo(map);
  refreshPreviewTable();
}

async function importReference(file, kind, features) {
  const data = { type: "FeatureCollection", name: file.name, kind, features };
  const group = referenceGroup(data);
  if (!currentProjectId) {
    displayReference(group, data);
    map.fitBounds(group.getBounds(), { padding: [60, 60], maxZoom: 19 });
    showAppPopup("เปิด " + kind + " จำนวน " + features.length + " รายการชั่วคราวแล้ว");
    return;
  }
  data.source = await uploadOriginalSourceFile(file, currentProjectId);
  const path = currentProjectId + "/references/" + data.source.path.split("/").pop().split("_", 2).join("_") + ".json";
  const bucket = supabase.storage.from("parcel-source-files");
  const { error } = await bucket.upload(path, new Blob([JSON.stringify(data)], { type: "application/json" }));
  if (error) {
    await bucket.remove([data.source.path]);
    throw error;
  }
  displayReference(group, data);
  map.fitBounds(group.getBounds(), { padding: [60, 60], maxZoom: 19 });
  showAppPopup("บันทึก " + kind + " จำนวน " + features.length + " รายการแล้ว");
}

async function loadReferences() {
  if (!currentProjectId) return;
  const bucket = supabase.storage.from("parcel-source-files");
  const folder = currentProjectId + "/references";
  const bounds = L.latLngBounds([]);
  for (let offset = 0; ; offset += 100) {
    const { data: files, error } = await bucket.list(folder, { limit: 100, offset });
    if (error) throw error;
    for (const file of files) {
      if (!file.name.endsWith(".json")) continue;
      try {
        const result = await bucket.download(folder + "/" + file.name);
        if (result.error) throw result.error;
        const data = JSON.parse(await result.data.text());
        if (!["Point", "Line"].includes(data.kind)) continue;
        const group = referenceGroup(data);
        displayReference(group, data);
        bounds.extend(group.getBounds());
      } catch (error) {
        console.warn("Reference layer", file.name, error);
      }
    }
    if (files.length < 100) break;
  }
  if (bounds.isValid() && !drawnItems.getLayers().length)
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 19 });
}


async function readDwgAsGeoJSON(file, kind = "Polygon") {
  const dwgLibrary = await loadDwgLibrary();
  const dwgReader = await getDwgReader();
  const fileBuffer = await file.arrayBuffer();
  let dwgPointer = null;

  try {
    dwgPointer = dwgReader.dwg_read_data(
      fileBuffer,
      dwgLibrary.Dwg_File_Type.DWG,
    );

    if (!dwgPointer) {
      throw new Error("ไม่สามารถอ่านโครงสร้างไฟล์ DWG ได้");
    }

    const database = dwgReader.convert(dwgPointer);
    const entities = getDwgModelSpaceEntities(database);

    if (kind !== "Polygon") {
      const rows = cadReferenceRows(entities, kind);
      if (!rows.length) throw new Error("ไม่พบ " + kind + " ใน Model Space");
      validateDwgParcelCoordinates(rows);
      const mode = await detectDwgCoordinateMode(rows.flatMap(row => row.ring));
      if (mode.type === "CANCELLED") return null;
      const features = rows.map(({entity, ring}) => {
        const coords = convertDwgCoordinatesToWgs84(ring, mode);
        return {
          type: "Feature",
          properties: { layer: entity.layer || "", source: entity.type },
          geometry: kind === "Point" ? { type: "Point", coordinates: coords[0] }
            : { type: "LineString", coordinates: coords },
        };
      });
      return { type: "FeatureCollection", features };
    }

    const closedPolylines = entities.filter(function (entity) {
      return (
        (entity.type === "LWPOLYLINE" || entity.type === "POLYLINE2D") &&
        !entity.isInPaperSpace &&
        isClosedDwgPolyline(entity)
      );
    });

    if (closedPolylines.length === 0) {
      throw new Error("ไม่พบ Closed Polyline ใน Model Space ของไฟล์ DWG");
    }

    const parcels = closedPolylines.map((entity, index) => {
      const ring = extractClosedPolylineCoordinates(entity);
      if (ring.length < 4 || !entity.vertices.every(isFiniteCadPoint)) {
        throw new Error("พิกัดไม่สมบูรณ์ในรูปปิดลำดับที่ " + (index + 1));
      }
      return { entity, ring };
    });

    // ทุกแปลงในไฟล์เดียวกันต้องใช้ระบบพิกัดเดียวกัน
    validateDwgParcelCoordinates(parcels);
    const mode = await detectDwgCoordinateMode(parcels.flatMap(p => p.ring));
    if (mode.type === "CANCELLED") return null;

    const baseName = file.name.replace(/\.dwg$/i, "");
    const features = parcels.map(({ entity, ring }, index) => {
      const number = index + 1;
      const coordinates = convertDwgCoordinatesToWgs84(ring, mode);
      // พิกัดองศาใช้พื้นที่จากแผนที่เท่านั้น
      const area = mode.type === "UTM" ? getDwgEntityArea(entity) : null;
      if (mode.type === "UTM" && area === null) {
        throw new Error("คำนวณพื้นที่รูปปิดลำดับที่ " + number + " ไม่ได้");
      }

      const feature = {
        type: "Feature",
        properties: {
          name: parcels.length === 1 ? baseName : baseName + " - แปลงที่ " + number,
          source: "DWG",
          layer: entity.layer || "",
          official_area_sqm: area,
          area_source: area === null ? "WEB_CALCULATED" : "DWG",
        },
        geometry: { type: "Polygon", coordinates: [coordinates] },
      };

      if (typeof turf !== "undefined" && turf.kinks?.(feature)?.features?.length) {
        throw new Error("เส้นขอบตัดกันเองในรูปปิดลำดับที่ " + number);
      }
      return feature;
    });

    return { type: "FeatureCollection", features };
  } finally {
    if (dwgPointer) {
      try {
        dwgReader.dwg_free(dwgPointer);
      } catch (freeError) {
        console.warn("FREE DWG MEMORY ERROR:", freeError);
      }
    }
  }
}

// ====================
// IMPORT PARCEL FILE
// ====================

const importParcelButton = document.getElementById("import-parcel-file");

const importParcelInput = document.getElementById("import-parcel-input");

function addImportedGeoJSONToProject(geojson, sourceFileName, sourceFileInfo = null) {
  const importedLayers = [];

  L.geoJSON(geojson, {
    style: {
      color: "#ff3b30",
      weight: 3,
      opacity: 1,
      fillColor: "#ff3b30",
      fillOpacity: 0.25,
    },

    onEachFeature: function (feature, layer) {
      const geometryType = feature.geometry ? feature.geometry.type : "";

      if (geometryType !== "Polygon" && geometryType !== "MultiPolygon") {
        return;
      }

      const properties = feature.properties || {};
      const originalAreaResult = getOfficialAreaFromProperties(properties);
      const sourceExtension = sourceFileName.split(".").pop().toLowerCase();
      const explicitOfficialArea = parseAreaNumber(
        properties.official_area_sqm,
      );
      const officialArea =
        explicitOfficialArea !== null
          ? explicitOfficialArea
          : originalAreaResult.area;

      let areaSource = properties.area_source || "";

      if (!areaSource && officialArea !== null) {
        if (sourceExtension === "zip") {
          areaSource = "SHP:" + (originalAreaResult.fieldName || "AREA");
        } else if (sourceExtension === "kml" || sourceExtension === "kmz") {
          areaSource = "KML:" + (originalAreaResult.fieldName || "AREA");
        } else if (sourceExtension === "dwg") {
          areaSource = "DWG";
        }
      }

      layer.feature = {
        type: "Feature",

        properties: {
          name:
            properties.name ||
            properties.NAME ||
            properties.Name ||
            sourceFileName.replace(/\.(kml|kmz|zip|dwg)$/i, ""),

          owner: properties.owner || properties.OWNER || "",

          docno: properties.docno || properties.DOCNO || "",

          note:
            properties.description || properties.note || properties.NOTE || "",
        },

        geometry: feature.geometry,
      };

      layer._officialAreaSqm = officialArea;
      layer._calculatedAreaSqm = turf.area(feature);
      layer._areaSource =
        officialArea !== null ? areaSource || "ORIGINAL_FILE" : "WEB_CALCULATED";

      layer._sourceFileInfo = sourceFileInfo || {};
      layer._documentFiles = {};
      layer._documentPaths = {};

      if (sourceExtension !== "dwg") {
        drawnItems.addLayer(layer);
        snapGuideLayers.addLayer(layer);
      }

      bindAreaPopup(layer);

      layer.on("click", function () {
        bindAreaPopup(layer);

        setTimeout(function () {
          layer.openPopup();
        }, 100);
      });

      importedLayers.push(layer);
    },
  });

  return importedLayers;
}

async function finishImportedLayers(importedLayers, fileTypeLabel) {
  if (importedLayers.length === 0) {
    showAppPopup("ไฟล์ " + fileTypeLabel + " นี้ไม่มี Polygon สำหรับนำเข้า");

    return false;
  }

  if (fileTypeLabel === "DWG") {
    if (!(await saveDrawings(importedLayers))) return false;
    for (const layer of importedLayers) {
      drawnItems.addLayer(layer);
      snapGuideLayers.addLayer(layer);
    }
  }

  const importedGroup = L.featureGroup(importedLayers);

  map.fitBounds(importedGroup.getBounds(), {
    padding: [60, 60],
    maxZoom: 19,
  });

  updateAttributeTable();

  if (fileTypeLabel !== "DWG" && !(await saveDrawings())) return false;

  showAppPopup(
    "นำเข้า " +
      fileTypeLabel +
      " และบันทึกเข้าโครงการสำเร็จ " +
      importedLayers.length +
      " แปลง",
  );

  return true;
}

if (importParcelButton && importParcelInput) {
  const dialog = createImportDialog();
  importParcelButton.textContent = "นำเข้าไฟล์";
  importParcelButton.addEventListener("click", () => dialog.showModal());

  importParcelInput.addEventListener("change", async function () {
    const file = importParcelInput.files[0];

    if (!file) {
      return;
    }

    const kind = importParcelInput.dataset.kind || "Polygon";
    importParcelInput.value = "";

    const extension = file.name.split(".").pop().toLowerCase();

    console.log("IMPORT FILE:", file.name, file.type, file.size);

    try {
      let geojson = null;
      let fileTypeLabel = "";

      if (extension === "kml") {
        const kmlText = await file.text();

        const parser = new DOMParser();

        const kmlDocument = parser.parseFromString(kmlText, "text/xml");

        const parseError = kmlDocument.querySelector("parsererror");

        if (parseError) {
          showAppPopup("ไฟล์ KML ไม่ถูกต้องหรืออ่านไม่ได้");

          return;
        }

        geojson = toGeoJSON.kml(kmlDocument);

        fileTypeLabel = "KML";
      } else if (extension === "kmz") {
        if (typeof JSZip === "undefined") {
          showAppPopup("ไม่พบ JSZip กรุณาตรวจสอบ index.html");

          return;
        }

        const arrayBuffer = await file.arrayBuffer();

        const zip = await JSZip.loadAsync(arrayBuffer);

        const kmlFileNames = Object.keys(zip.files).filter(function (fileName) {
          return (
            !zip.files[fileName].dir && fileName.toLowerCase().endsWith(".kml")
          );
        });

        if (kmlFileNames.length === 0) {
          showAppPopup("ไม่พบไฟล์ KML ภายใน KMZ");

          return;
        }

        const preferredKmlName =
          kmlFileNames.find(function (fileName) {
            return fileName.toLowerCase().endsWith("doc.kml");
          }) || kmlFileNames[0];

        console.log("KMZ INNER KML:", preferredKmlName);

        const kmlText = await zip.files[preferredKmlName].async("text");

        const parser = new DOMParser();

        const kmlDocument = parser.parseFromString(kmlText, "text/xml");

        const parseError = kmlDocument.querySelector("parsererror");

        if (parseError) {
          showAppPopup("ไฟล์ KML ภายใน KMZ ไม่ถูกต้อง");

          return;
        }

        geojson = toGeoJSON.kml(kmlDocument);

        fileTypeLabel = "KMZ";
      } else if (extension === "zip") {
        if (typeof shp === "undefined") {
          showAppPopup("ไม่พบไลบรารี Shapefile กรุณาตรวจสอบ index.html");

          return;
        }

        const arrayBuffer = await file.arrayBuffer();

        const shpResult = await shp(arrayBuffer);

        if (Array.isArray(shpResult)) {
          const allFeatures = [];

          shpResult.forEach(function (item) {
            if (item && Array.isArray(item.features)) {
              allFeatures.push(...item.features);
            }
          });

          geojson = {
            type: "FeatureCollection",
            features: allFeatures,
          };
        } else {
          geojson = shpResult;
        }

        fileTypeLabel = "Shapefile";
      } else if (extension === "dwg") {
        showAppPopup(
          "กำลังอ่านไฟล์ DWG กรุณารอสักครู่",
          "กำลังนำเข้า DWG",
          "warning",
        );

        geojson = await readDwgAsGeoJSON(file, kind);

        if (!geojson) {
          return;
        }

        fileTypeLabel = "DWG";
      } else {
        showAppPopup(
          "รองรับเฉพาะไฟล์ KML, KMZ, Shapefile ZIP และ DWG",
        );

        return;
      }

      if (!geojson || !geojson.features || geojson.features.length === 0) {
        showAppPopup("ไม่พบข้อมูลพื้นที่ในไฟล์ " + fileTypeLabel);

        return;
      }

      const features = geojson.features.filter(feature => matchesImportType(feature, kind));
      if (!features.length) {
        showAppPopup("ไม่พบ " + kind + " ในไฟล์นี้", "ไม่มีข้อมูลที่ตรงกัน", "warning");
        return;
      }
      const previewMessage = (currentProjectId ? "บันทึกเข้าโครงการ " : "เปิดชั่วคราวโดยไม่บันทึก ") +
        kind + " จำนวน " + features.length + " รายการจาก " + geojson.features.length + " รายการที่อ่านได้หรือไม่";

      const confirmedImport = await showConfirmPopup(
        previewMessage,
        "ยืนยันการนำเข้า",
      );

      if (!confirmedImport) {
        return;
      }

      if (!currentProjectId || kind !== "Polygon") {
        await importReference(file, kind, features);
        return;
      }
      geojson = { type: "FeatureCollection", features };
      showAppPopup(
        "กำลังอัปโหลดไฟล์ต้นฉบับ กรุณารอสักครู่",
        "บันทึกไฟล์ต้นฉบับ",
        "warning",
      );

      const sourceFileInfo = await uploadOriginalSourceFile(
        file,
        currentProjectId,
      );

      const importedLayers = addImportedGeoJSONToProject(
        geojson,
        file.name,
        sourceFileInfo,
      );

      await finishImportedLayers(importedLayers, fileTypeLabel);
    } catch (error) {
      console.error("IMPORT PARCEL ERROR:", error);

      showAppPopup(
        "นำเข้าไฟล์ไม่สำเร็จ: " +
          (error && error.message ? error.message : "ไม่ทราบสาเหตุ"),
        "นำเข้าไฟล์ไม่สำเร็จ",
        "error",
      );
    }
  });
}

// ====================
// DOWNLOAD HELPER
// ====================

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = filename;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

// ====================
// GET DRAWN POLYGON GEOJSON
// ====================

function getExportGeoJSON(splitMulti = false) {
  if (!currentProjectId) {
    const features = map.hasLayer(drawnItems) ? drawnItems.toGeoJSON().features.slice() : [];
    for (const [group, data] of previewLayers) {
      if (!map.hasLayer(group)) continue;
      for (const feature of data.features) {
        if (splitMulti && feature.geometry.type.startsWith("Multi")) {
          const type = feature.geometry.type.slice(5);
          for (const coordinates of feature.geometry.coordinates)
            features.push({ ...feature, geometry: { type, coordinates } });
        } else features.push(feature);
      }
    }
    if (!features.length) {
      showAppPopup("กรุณานำเข้าไฟล์และเปิดชั้นข้อมูลก่อน Export");
      return null;
    }
    return { type: "FeatureCollection", features };
  }
  const geojson = drawnItems.toGeoJSON();

  if (!geojson.features || geojson.features.length === 0) {
    showAppPopup("กรุณาวาดแปลงก่อน Export");

    return null;
  }

  const polygonFeatures = geojson.features.filter(function (feature) {
    return (
      feature.geometry &&
      (feature.geometry.type === "Polygon" ||
        feature.geometry.type === "MultiPolygon")
    );
  });

  if (polygonFeatures.length === 0) {
    showAppPopup("Export ได้เฉพาะ Polygon หรือ Rectangle เท่านั้น");

    return null;
  }

  const exportGeojson = {
    type: "FeatureCollection",
    features: polygonFeatures,
  };

  return turf.truncate(exportGeojson, {
    precision: 10,
    coordinates: 2,
  });
}

// ====================
// EXPORT SHP
// ====================

const exportShpButton = document.getElementById("export-shp");

if (exportShpButton) {
  exportShpButton.addEventListener("click", function () {
    const geojson = getExportGeoJSON(true);

    if (!geojson) {
      return;
    }

    shpwrite.download(geojson, {
      folder: "SHP_Export",
      types: {
        point: "points",
        polyline: "lines",
        polygon: "parcel",
      },
    });
  });
}

// ====================
// EXPORT KML
// ====================

const exportKmlButton = document.getElementById("export-kml");

if (exportKmlButton) {
  exportKmlButton.addEventListener("click", function () {
    if (typeof tokml === "undefined") {
      showAppPopup("ไม่พบ tokml กรุณาตรวจสอบ index.html");

      return;
    }

    const geojson = getExportGeoJSON();

    if (!geojson) {
      return;
    }

    const kml = tokml(geojson, {
      name: "name",
      description: "description",
    });

    const blob = new Blob([kml], {
      type: "application/vnd.google-earth.kml+xml;charset=utf-8",
    });

    downloadBlob(blob, "parcel.kml");
  });
}

// ====================
// EXPORT KMZ
// ====================

const exportKmzButton = document.getElementById("export-kmz");

if (exportKmzButton) {
  exportKmzButton.addEventListener("click", async function () {
    if (typeof tokml === "undefined") {
      showAppPopup("ไม่พบ tokml กรุณาตรวจสอบ index.html");

      return;
    }

    if (typeof JSZip === "undefined") {
      showAppPopup("ไม่พบ JSZip กรุณาตรวจสอบ index.html");

      return;
    }

    const geojson = getExportGeoJSON();

    if (!geojson) {
      return;
    }

    const kml = tokml(geojson, {
      name: "name",
      description: "description",
    });

    const zip = new JSZip();

    zip.file("doc.kml", kml);

    const kmzBlob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
    });

    downloadBlob(kmzBlob, "parcel.kmz");
  });
}

// ====================
// ATTRIBUTE TABLE
// ====================

function updateAttributeTable() {
  const tableBody = document.getElementById("attribute-table-body");

  if (!tableBody) {
    return;
  }

  tableBody.innerHTML = "";
  if (!currentProjectId) return previewTable(tableBody);

  let index = 1;

  // ====================
  // LOOP DRAWINGS
  // ====================

  drawnItems.eachLayer(function (layer) {
    if (!(layer instanceof L.Polygon)) {
      return;
    }

    const props =
      layer.feature && layer.feature.properties ? layer.feature.properties : {};

    const areaInfo = getLayerAreaInfo(layer);
    const areaText = formatThaiArea(areaInfo.displayArea);

    // ====================
    // CREATE ROW
    // ====================

    const row = document.createElement("tr");

    row.innerHTML =
      "<td>" +
      (props.name || "parcel " + index) +
      "</td>" +
      "<td>" +
      (props.owner || "-") +
      "</td>" +
      "<td>" +
      (props.docno || "-") +
      "</td>" +
      "<td>" +
      areaText.thaiArea +
      "</td>" +
      "<td>" +
      '<button class="table-btn zoom-btn">' +
      "Zoom" +
      "</button> " +
      '<button class="table-btn edit-btn">' +
      "Edit" +
      "</button>" +
      "</td>";

    // ====================
    // ZOOM BUTTON
    // ====================

    row.querySelector(".zoom-btn").addEventListener("click", function () {
      map.fitBounds(layer.getBounds());

      bindAreaPopup(layer);

      setTimeout(function () {
        layer.openPopup();
      }, 200);
    });

    // ====================
    // EDIT BUTTON
    // ====================

    row.querySelector(".edit-btn").addEventListener("click", async function () {
      const attributeTable = document.getElementById("attribute-table");

      if (attributeTable) {
        attributeTable.style.display = "none";
      }

      if (!map.hasLayer(drawnItems)) {
        map.addLayer(drawnItems);
      }

      if (!drawnItems.hasLayer(layer)) {
        drawnItems.addLayer(layer);
      }

      layer.setStyle({
        color: "#ff3b30",
        weight: 4,
        opacity: 1,
        fillColor: "#ff3b30",
        fillOpacity: 0.28,
      });

      map.invalidateSize();

      if (layer.getBounds && layer.getBounds().isValid()) {
        map.fitBounds(layer.getBounds(), {
          padding: [120, 120],
          maxZoom: 20,
          animate: true,
          duration: 0.8,
        });
      }

      setTimeout(function () {
        bindAreaPopup(layer);
        layer.openPopup();
      }, 850);

      const saved = await openParcelForm(layer);

      if (!saved) {
        layer.setStyle(drawPathOptions(layer._gisStyle || EXISTING_PARCEL_STYLE));

        return;
      }

      bindAreaPopup(layer);

      await saveDrawings();

      layer.setStyle(drawPathOptions(layer._gisStyle || EXISTING_PARCEL_STYLE));

      updateAttributeTable();
    });

    // ====================
    // APPEND ROW
    // ====================

    tableBody.appendChild(row);

    index++;
  });
}

// ====================
// SHOW ATTRIBUTE TABLE
// ====================

const showAttributeTableButton = document.getElementById(
  "show-attribute-table",
);

if (showAttributeTableButton) {
  showAttributeTableButton.addEventListener("click", function () {
    updateAttributeTable();

    document.getElementById("attribute-table").style.display = "block";
  });
}

// ====================
// CLOSE ATTRIBUTE TABLE
// ====================

const closeAttributeTableButton = document.getElementById(
  "close-attribute-table",
);

if (closeAttributeTableButton) {
  closeAttributeTableButton.addEventListener("click", function () {
    document.getElementById("attribute-table").style.display = "none";
  });
}

// ====================
// CLEAR ALL DRAWINGS
// ====================

const clearButton = document.getElementById("clear-drawings");

if (clearButton) {
  clearButton.addEventListener("click", async function () {
    if (!currentProjectId) {
      if (!previewLayers.size && !drawnItems.getLayers().length) return showAppPopup("ยังไม่มีข้อมูลชั่วคราว");
      if (!(await showConfirmPopup("ล้างไฟล์และรูปที่วาดชั่วคราวทั้งหมด รวมชั้นที่ซ่อนไว้ด้วยหรือไม่", "ล้างข้อมูลชั่วคราว"))) return;
      drawnItems.clearLayers();
      snapGuideLayers.clearLayers();
      for (const group of previewLayers.keys()) group.remove();
      previewLayers.clear();
      document.getElementById("imported-gis")?.remove();
      updateAttributeTable();
      return;
    }
    const confirmDelete = await showConfirmPopup(
      "ต้องการลบแปลงทั้งหมดของโครงการนี้ใช่หรือไม่ ?",
      "ยืนยันการลบแปลง",
    );

    if (!confirmDelete) {
      return;
    }

    if (!currentProjectId) {
      showAppPopup("ไม่พบรหัสโครงการ จึงไม่สามารถลบแปลงได้");
      return;
    }

    drawnItems.clearLayers();

    snapGuideLayers.clearLayers();

    const deleteResult = await supabase
      .from("survey_project_parcels")
      .delete()
      .eq("project_id", currentProjectId);

    if (deleteResult.error) {
      console.error("CLEAR SUPABASE ERROR:", deleteResult.error);

      showAppPopup("ลบข้อมูลไม่สำเร็จ");

      return;
    }

    updateAttributeTable();

    showAppPopup("ลบแปลงทั้งหมดเรียบร้อยแล้ว");
  });
}

// ====================
// EXPORT PDF A4
// ====================

const exportPdfButton = document.getElementById("export-pdf");

if (exportPdfButton) {
  exportPdfButton.addEventListener("click", async function () {
    const fileName = await window.SRTAAppPopup.prompt(
      "กรุณาตั้งชื่อไฟล์ PDF",
      "parcel_map",
      "Export แผนที่เป็น PDF",
    );

    if (!fileName) {
      return;
    }

    // ====================
    // HIDE UI BEFORE EXPORT
    // ====================

    const hideElements = document.querySelectorAll(
      ".top-right-tools, .search-box, .attribute-table",
    );

    try {
      hideElements.forEach(function (element) {
        element.style.display = "none";
      });

      map.invalidateSize();

      // ====================
      // REFRESH DRAWN LAYERS
      // ====================

      drawnItems.eachLayer(function (layer) {
        if (layer instanceof L.Polygon) {
          bindAreaPopup(layer);
        }

        if (layer.redraw) {
          layer.redraw();
        }
      });

      // ====================
      // WAIT MAP RENDER
      // ====================

      await new Promise(function (resolve) {
        setTimeout(resolve, 900);
      });

      // ====================
      // CAPTURE MAP
      // ====================

      const mapElement = document.getElementById("map");

      const canvas = await html2canvas(mapElement, {
        useCORS: true,
        allowTaint: true,
        scale: 2,
        backgroundColor: "#ffffff",
      });

      // ====================
      // SHOW UI AFTER CAPTURE
      // ====================

      hideElements.forEach(function (element) {
        element.style.display = "";
      });

      // ====================
      // CREATE PDF
      // ====================

      const imageData = canvas.toDataURL("image/png");

      const { jsPDF } = window.jspdf;

      const pdf = new jsPDF("landscape", "mm", "a4");

      // ====================
      // ADD LOGO
      // ====================

      try {
        pdf.addImage("./Logo.png", "PNG", 12, 8, 38, 18);
      } catch (error) {
        console.warn("โหลด logo ไม่สำเร็จ", error);
      }

      // ====================
      // ADD MAP IMAGE
      // ====================

      pdf.addImage(imageData, "PNG", 8, 30, 281, 165);

      // ====================
      // ADD EXPORT DATE
      // ====================

      pdf.setFontSize(9);

      pdf.text(
        "วันที่ Export: " + new Date().toLocaleDateString("th-TH"),
        285,
        202,
        {
          align: "right",
        },
      );

      // ====================
      // SAVE PDF
      // ====================

      pdf.save(fileName + ".pdf");
    } catch (error) {
      hideElements.forEach(function (element) {
        element.style.display = "";
      });

      console.error("EXPORT PDF ERROR:", error);

      showAppPopup("Export PDF ไม่สำเร็จ");
    }
  });
}

updateAttributeTable();
// ====================
// CUSTOM LAYER PANEL
// ====================

function setupCustomLayerPanel() {
  const panel = document.getElementById("layerPanel");

  if (!panel) {
    console.warn("ไม่พบ layerPanel");
    return;
  }

  panel.addEventListener("change", function (event) {
    const input = event.target;

    if (!input.dataset.layerName) {
      return;
    }

    const layerName = input.dataset.layerName;

    if (input.type === "radio") {
      const baseMaps = window.SRTA_BASEMAPS;

      Object.values(baseMaps).forEach(function (baseLayer) {
        map.removeLayer(baseLayer);
      });

      map.addLayer(baseMaps[layerName]);

      console.log("เปลี่ยนแผนที่พื้นฐาน:", layerName);
      return;
    }

    if (input.type === "checkbox") {
      let targetLayer = null;

      if (layerName === "เครื่องมือวัด / พื้นที่ที่วาด") {
        targetLayer = window.drawnItems;
      } else {
        targetLayer = window.SRTA_LAYER_STORE[layerName];
        if (!window.SRTA_LAYER_STORE) {
          window.SRTA_LAYER_STORE = {};
        }

        window.SRTA_LAYER_STORE["Department of Land WMS"] = dolWmsLayer;
      }

      if (!targetLayer) {
        console.warn("ไม่พบ layer:", layerName);
        return;
      }

      if (input.checked) {
        map.addLayer(targetLayer);
      } else {
        map.removeLayer(targetLayer);
      }

      console.log("toggle layer:", layerName, input.checked);
    }
  });
}

setTimeout(setupCustomLayerPanel, 3000);
console.log("WEB GIS READY");
import("./survey.js?v=1").then(({survey}) => {
  if (!window.proj4 || !window.turf) throw new Error("Survey libraries unavailable");
  survey(map, drawnItems, supabase, currentProjectId);
}).catch(error => {
  console.error("Survey tools", error);
  showAppPopup("โหลดเครื่องมือรังวัดไม่สำเร็จ กรุณารีเฟรชหน้าเว็บ");
});

// ====================
// LOGOUT
// ====================

const logoutBtnGIS = document.getElementById("logout-button");

if (logoutBtnGIS) {
  logoutBtnGIS.addEventListener("click", async function () {
    await supabase.auth.signOut();

    window.location.href = "./login.html";
  });
}

const backBtn = document.getElementById("back-project-btn");

if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "./project-survey.html";
  });
}
