async function initMap() {
  // Request needed libraries.
  const { Map } = await google.maps.importLibrary("maps");
  const myLatlng = { lat: 39.8283, lng: -98.5795 };
  const map = new google.maps.Map(document.getElementById("map"), {
    zoom: 4,
    center: myLatlng,
  });
  // Create the initial InfoWindow.
  let infoWindow = new google.maps.InfoWindow({
    content: "Click the map to get Lat/Lng!",
    position: myLatlng,
  });

  infoWindow.open(map);

  
  map.addListener("click", (mapsMouseEvent) => {
    const coords = mapsMouseEvent.latLng.toJSON();

    // Fill the inputs
    document.getElementById("latitude").value = coords.lat;
    document.getElementById("longitude").value = coords.lng;

    // Show popup info
    infoWindow.close();
    infoWindow = new google.maps.InfoWindow({
      position: mapsMouseEvent.latLng,
      content: `Lat: ${coords.lat}<br>Lng: ${coords.lng}`
    });
    infoWindow.open(map);
  });
}

initMap();


// ---- adding functionality to weather button ----
document.getElementById("get-weather-button").addEventListener("click", async () => {
  const lat = document.getElementById("latitude").value;
  const lng = document.getElementById("longitude").value;

  if (!lat || !lng) {
    alert("Click the map first!");
    return;
  }

  try {
    // STEP 1: Get grid info
    const pointRes = await fetch(`https://api.weather.gov/points/${lat},${lng}`);
    const pointData = await pointRes.json();

    const office = pointData.properties.gridId;
    const gridX = pointData.properties.gridX;
    const gridY = pointData.properties.gridY;

    // STEP 2: Get forecast
    const forecastRes = await fetch(
      `https://api.weather.gov/gridpoints/${office}/${gridX},${gridY}/forecast`
    );
    const forecastData = await forecastRes.json();

    const today = forecastData.properties.periods[0];

    // STEP 3: Update forecast box
    document.querySelector("#weather .weather-information").innerHTML = `
      <p><strong>Coordinates:</strong> (${lat}, ${lng})</p>
      <p><strong>Office:</strong> ${office}</p>
      <p><strong>Grid:</strong> (${gridX}, ${gridY})</p>
    `;

    document.querySelector("#weather .weather-day").innerHTML = `
      <h3>${today.name}</h3>
      <p><strong>Temperature:</strong> ${today.temperature}°${today.temperatureUnit}</p>
      <p><strong>Wind:</strong> ${today.windSpeed} ${today.windDirection}</p>
      <p><strong>Forecast:</strong> ${today.shortForecast}</p>
    `;
  } catch (err) {
    console.error(err);
    alert("Error getting weather data. Try clicking a different spot.");
  }
});