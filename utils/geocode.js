// Free geocoding with OpenStreetMap Nominatim - no API key needed.
// Returns a GeoJSON Point or null if the place was not found.
module.exports = async function geocode(query) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "WanderLust-Student-Project/2.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.length) return null;
    return { type: "Point", coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)] };
  } catch (e) {
    return null;
  }
};
