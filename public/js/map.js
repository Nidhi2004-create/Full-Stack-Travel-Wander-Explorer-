// Leaflet + OpenStreetMap (no API key). `listing` is defined in show.ejs.
(function () {
  const [lng, lat] = listing.geometry.coordinates;
  const map = L.map("map", { scrollWheelZoom: false }).setView([lat, lng], 10);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  L.circleMarker([lat, lng], { radius: 11, color: "#fff", weight: 3, fillColor: "#e61e4d", fillOpacity: 1 })
    .addTo(map)
    .bindPopup("Exact location is shared after booking");
})();
