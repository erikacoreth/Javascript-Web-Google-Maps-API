async function initMap() {
  const { Map } = await google.maps.importLibrary("maps");
  const myLatlng = { lat: 39.8283, lng: -98.5795 };

  const map = new google.maps.Map(document.getElementById("map"), {
    zoom: 4,
    center: myLatlng,
  });

  let infoWindow = new google.maps.InfoWindow({
    content: "Click the map to get Lat/Lng!",
    position: myLatlng,
  });

  infoWindow.open(map);

  map.addListener("click", (mapsMouseEvent) => {
    const coords = mapsMouseEvent.latLng.toJSON();

    document.getElementById("latitude").value = coords.lat;
    document.getElementById("longitude").value = coords.lng;

    infoWindow.close();
    infoWindow = new google.maps.InfoWindow({
      position: mapsMouseEvent.latLng,
      content: `Lat: ${coords.lat}<br>Lng: ${coords.lng}`
    });
    infoWindow.open(map);
  });
}

initMap();

// ---------------- WEATHER BUTTON LOGIC ----------------
document.getElementById("get-weather-button").addEventListener("click", async () => {
  const lat = document.getElementById("latitude").value;
  const lng = document.getElementById("longitude").value;

  if (!lat || !lng) {
    alert("Click the map first!");
    return;
  }

  try {
    // 1. Get grid info
    const pointRes = await fetch(`https://api.weather.gov/points/${lat},${lng}`);
    const pointData = await pointRes.json();

    const office = pointData.properties.gridId;
    const gridX = pointData.properties.gridX;
    const gridY = pointData.properties.gridY;

    // 2. Get forecast
    const forecastRes = await fetch(
      `https://api.weather.gov/gridpoints/${office}/${gridX},${gridY}/forecast`
    );
    const forecastData = await forecastRes.json();

    const periods = forecastData.properties.periods;

    // 3. Update coordinates + office + grid
    document.querySelector("#weather .weather-information").innerHTML = `
      <p><strong>Coordinates:</strong> (${lat}, ${lng})</p>
      <p><strong>Office:</strong> ${office}</p>
      <p><strong>Grid:</strong> (${gridX}, ${gridY})</p>
    `;

    // 4. Remove previous forecast cards
    const weatherSection = document.querySelector("#weather");
    weatherSection.querySelectorAll(".weather-day").forEach(el => el.remove());

    // 5. Render first 5 forecast periods
    periods.slice(0, 5).forEach(period => {
      const div = document.createElement("div");
      div.className = "weather-day";
      div.innerHTML = `
        <h3>${period.name}</h3>
        <p><strong>Temperature:</strong> ${period.temperature}°${period.temperatureUnit}</p>
        <p><strong>Wind:</strong> ${period.windSpeed} ${period.windDirection}</p>
        <p><strong>Forecast:</strong> ${period.shortForecast}</p>
      `;
      weatherSection.appendChild(div);
    });

  } catch (err) {
    console.error(err);
    alert("Error getting weather data. Try clicking a different spot.");
  }
});
