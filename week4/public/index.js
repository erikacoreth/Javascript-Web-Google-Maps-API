async function initMap() {
  // Request needed libraries.
  const { Map } = await google.maps.importLibrary("maps");
  const myLatlng = { lat: -25.363, lng: 131.044 };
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