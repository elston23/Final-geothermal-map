// ==============================
// Initialize the map
// ==============================
var map = L.map('map').setView([-38.6, 176.1], 8);

// Layer panes for consistent z-order
map.createPane('pane_heat');        map.getPane('pane_heat').style.zIndex = 200;
map.createPane('pane_polygons');    map.getPane('pane_polygons').style.zIndex = 300;
map.createPane('pane_faults');      map.getPane('pane_faults').style.zIndex = 400;
map.createPane('pane_transmission');map.getPane('pane_transmission').style.zIndex = 500;
map.createPane('pane_markers');     map.getPane('pane_markers').style.zIndex = 600;

// ---- Base layers
var streetMap = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
});
var terrainMap = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenTopoMap contributors'
}).addTo(map); // default layer

// ==============================
// Geothermal site markers
// ==============================
const geothermalSites = [
  { name: "Nga Awa P��rua", coords: [-38.61417, 176.18389], capacity: "140 MW", intensity: 0.9 },
  { name: "Wairakei",     coords: [-38.62694, 176.10528], capacity: "161 MW", intensity: 0.7 },
  { name: "Ng�? Tamariki", coords: [-38.54708, 176.19557], capacity: "82 MW",  intensity: 0.6 },
  { name: "Rotokawa",     coords: [-38.61194, 176.19306], capacity: "34 MW",  intensity: 0.4 }
];

// Fix site name encoding and prepare clean list
const nameFixByLatLng = {
  "-38.61417,176.18389": "Ng\u0101 Awa P\u016Br\u016Da",
  "-38.54708,176.19557": "Ng\u0101 Tamariki"
};
const geothermalSitesClean = geothermalSites.map(s => {
  const key = s.coords[0] + "," + s.coords[1];
  return nameFixByLatLng[key] ? { ...s, name: nameFixByLatLng[key] } : s;
});

geothermalSitesClean.forEach(site => {
  L.marker(site.coords, { pane: 'pane_markers' }).addTo(map)
    .bindPopup(`<b>${site.name}</b><br>Capacity: ${site.capacity}`);
});

// ==============================
// Heatmap layer
// ==============================
var heatData = geothermalSitesClean.map(site => [...site.coords, site.intensity]);
var heatLayer = L.heatLayer(heatData, {
  radius: 45,
  blur: 10,
  maxZoom: 12,
  gradient: { 0.2:'blue', 0.4:'cyan', 0.6:'lime', 0.8:'yellow', 1.0:'red' },
  pane: 'pane_heat'
}).addTo(map);

// ==============================
// Fault lines (working)
// ==============================
var faultLines = new L.GeoJSON.AJAX("faultlines.geojson", {
  pane: 'pane_faults',
  style: { color: "red", weight: 2.5, opacity: 0.9 },
  onEachFeature: function (feature, layer) {
    const name = feature?.properties?.FAULT_NAME || feature?.properties?.name || "Active fault";
    layer.bindPopup(`<b>${name}</b>`);
  }
}).addTo(map);
// Using panes for ordering; no need to bringToFront

// ==============================
// Geothermal systems polygons
// File: GEOTHERMAL_SYSTEMS.geojson
// ==============================
function getGeoFill(group) {
  const lut = {
    "Protected": "#2ca25f",
    "Development": "#de2d26",
    "Limited Development": "#fe9929",
    "Research": "#3182bd"
  };
  return lut[group] || "#999999";
}

var geothermalSystems = new L.GeoJSON.AJAX("GEOTHERMAL_SYSTEMS.geojson", {
  pane: 'pane_polygons',
  style: function (feature) {
    const p = feature.properties || {};
    return {
      color: "#333",
      weight: 1,
      fillColor: getGeoFill(p.CLASS || "Other"),
      fillOpacity: 0.35
    };
  },
  onEachFeature: function (feature, layer) {
    const p = feature.properties || {};
    const name = p.NAME || "Unnamed geothermal system";
    const cls = p.CLASS || "Unknown";
    const id = p.ID ? `#${p.ID}` : "";
    layer.bindPopup(`<b>${name}</b><br>Class: ${cls} ${id}`);
    layer.on({
      mouseover: () => layer.setStyle({ weight: 2, fillOpacity: 0.5 }),
      mouseout:  () => layer.setStyle({ weight: 1, fillOpacity: 0.35 })
    });
  }
}).addTo(map);

// ==============================
// Transmission lines (orange)
// File: Transmission_Lines.geojson
// ==============================
var transmissionLines = new L.GeoJSON.AJAX("Transmission_Lines.geojson", {
  pane: 'pane_transmission',
  style: function (feature) {
    const v = feature.properties?.designvolt || "";
    let color = "orange";
    let weight = 2;

    // Thicker line for higher voltages
    if (v >= 220) color = "#ff6600", weight = 3;
    else if (v >= 110) color = "#ff9933", weight = 2.5;

    return { color: color, weight: weight, opacity: 0.9 };
  },
  onEachFeature: function (feature, layer) {
    const p = feature.properties || {};
    const name = p.description || "Transmission line";
    const v = p.designvolt ? `${p.designvolt} kV` : "Unknown voltage";
    const status = p.status || "Unknown status";
    layer.bindPopup(
      `<b>${name}</b><br>Voltage: ${v}<br>Status: ${status}`
    );
  }
}).addTo(map);
// Using panes for ordering; no need to bringToFront


// ==============================
// Layer control
// ==============================
L.control.layers(
  {
    "Terrain Map": terrainMap,
    "Street Map": streetMap
  },
  {
    "Geothermal Heatmap": heatLayer,
    "Geothermal Systems": geothermalSystems,
    "Transmission Lines": transmissionLines,
    "Fault Lines": faultLines
  },
  { collapsed: false }
).addTo(map);

// ==============================
// Attribution
// ==============================
map.attributionControl.addAttribution(
  'Geothermal systems © NZ Geothermal Association | Transmission lines © Transpower NZ | Faults © GNS Science (NZAFD)'
);

