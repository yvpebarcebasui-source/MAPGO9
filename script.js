let map = L.map("map").setView([7.8731, 80.7718], 7);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

let routeLayer = null;
let startMarker = null;
let endMarker = null;

async function geo(place){

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`;

    const res = await fetch(url);
    const data = await res.json();

    if(data.length === 0){
        alert("Location not found");
        return null;
    }

    return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
    };
}

async function findRoute(){

    const start = document.getElementById("start").value;
    const end = document.getElementById("end").value;

    if(!start || !end){
        alert("Enter both locations");
        return;
    }

    const startCoord = await geo(start);
    const endCoord = await geo(end);

    if(!startCoord || !endCoord) return;

    const url = `https://router.project-osrm.org/route/v1/driving/${startCoord.lng},${startCoord.lat};${endCoord.lng},${endCoord.lat}?overview=full&geometries=geojson`;

    const res = await fetch(url);
    const data = await res.json();

    if(!data.routes || data.routes.length === 0){
        alert("Route not found");
        return;
    }

    const coords = data.routes[0].geometry.coordinates;

    const route = coords.map(c => [c[1], c[0]]);

    if(routeLayer) map.removeLayer(routeLayer);
    if(startMarker) map.removeLayer(startMarker);
    if(endMarker) map.removeLayer(endMarker);

    routeLayer = L.polyline(route,{
        color:"blue",
        weight:5
    }).addTo(map);

    startMarker = L.marker([startCoord.lat,startCoord.lng])
        .addTo(map)
        .bindPopup("Start")
        .openPopup();

    endMarker = L.marker([endCoord.lat,endCoord.lng])
        .addTo(map)
        .bindPopup("Destination");

    map.fitBounds(routeLayer.getBounds());

}

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js")
    .then(reg => {
        console.log("Service Worker Registered", reg);
    })
    .catch(err => {
        console.log("Service Worker Registration Failed", err);
    });
}

