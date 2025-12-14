import React, { useEffect, useState } from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";

const MapView = ({ address }) => {
  const [center, setCenter] = useState({ lat: 19.076, lng: 72.8777 }); // default Mumbai

  const containerStyle = {
    width: "100%",
    height: "400px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
  };

  // Convert address to lat/lng
  useEffect(() => {
    if (!address) return;

    const geocode = async () => {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${address}&key=${
          import.meta.env.VITE_GOOGLE_MAPS_API_KEY
        }`
      );
      const data = await response.json();
      if (data.results && data.results[0]) {
        const location = data.results[0].geometry.location;
        setCenter({ lat: location.lat, lng: location.lng });
      }
    };

    geocode();
  }, [address]);

  return (
    <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
      <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={12}>
        <Marker position={center} /> {/* ✅ Marker added */}
      </GoogleMap>
    </LoadScript>
  );
};

export default MapView;
