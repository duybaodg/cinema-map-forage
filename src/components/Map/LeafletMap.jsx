import {
  MapContainer,
  // Rectangle,
  TileLayer,
  Marker,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Icon } from "leaflet";
import useEventListener from "@use-it/event-listener";
import { useSnackbar } from "notistack";
import { useState, useEffect } from "react";
import { totalBounds } from "../../data/bounds";
import { MapContextProvider } from "./context";
// Have to override these url's so that it finds the bundles the correct images
Icon.Default.imagePath =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/";

const MapSnappingEventListener = () => {
  const { enqueueSnackbar } = useSnackbar();
  const map = useMap();

  useEventListener("map.snapTo", ({ detail: { lat, lng } }) => {
    // This hook sets up an event listener for the map.snapTo event which
    // is currently dispatched be an onClick function in CinemaListItem
    console.log("executing `map.snapTo` event with leaflet");

    try {
      // [Docs](https://leafletjs.com/reference.html#map-flyto)
      map.flyTo([lat, lng], 14, { duration: 0.5, easeLinearity: 1 });
    } catch (e) {
      console.error(e);
      enqueueSnackbar("Unexpected error while attempting map navigation", {
        variant: "error",
      });
    }
  });

  return null;
};

const convertBounds = ([w, s, e, n]) => [
  // Leaflet expects boundings boxes to be an array consisting of the corners of the box.
  // These corners are [lat, lon] [LatLng docs](https://leafletjs.com/reference.html#latlng)
  [s, w],
  [n, e],
];

const LeafletMarker = ({ cinema, onClick }) => {
  const handleClick = (e) => {
    e.originalEvent.preventDefault();
    e.originalEvent.stopPropagation();
    console.log("Leaflet marker clicked for cinema:", cinema.name);
    if (onClick) {
      onClick(cinema);
    }
  };

  return (
    <Marker
      position={[cinema.lat, cinema.lng]}
      eventHandlers={{
        click: handleClick,
      }}
    >
      <div
        style={{
          cursor: "pointer",
          width: "24px",
          height: "24px",
          backgroundColor: "#1976d2",
          borderRadius: "50%",
          border: "3px solid white",
          boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
          transition: "all 0.2s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: "12px",
          fontWeight: "bold",
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = "scale(1.3)";
          e.target.style.boxShadow = "0 4px 12px rgba(0,0,0,0.6)";
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = "scale(1)";
          e.target.style.boxShadow = "0 2px 8px rgba(0,0,0,0.4)";
        }}
        title={cinema.name}
      >
        🎬
      </div>
    </Marker>
  );
};

const CinemaInfoPopup = ({ cinema, onClose }) => {
  if (!cinema) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: "10px",
        left: "10px",
        backgroundColor: "white",
        padding: "16px",
        borderRadius: "8px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        maxWidth: "300px",
        zIndex: 1000,
        border: "1px solid #e0e0e0",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "12px",
        }}
      >
        <h3 style={{ margin: 0, fontSize: "18px", color: "#1976d2" }}>
          {cinema.name}
        </h3>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            fontSize: "20px",
            cursor: "pointer",
            color: "#666",
            padding: "0",
            marginLeft: "8px",
          }}
        >
          ×
        </button>
      </div>
      {cinema.address && (
        <p style={{ margin: "8px 0", fontSize: "14px", color: "#666" }}>
          <strong>Address:</strong>
          <br />
          {cinema.address}
        </p>
      )}
      {cinema.phoneNumber && (
        <p style={{ margin: "8px 0", fontSize: "14px", color: "#666" }}>
          <strong>Phone:</strong> {cinema.phoneNumber}
        </p>
      )}
      {cinema.franchise && (
        <p style={{ margin: "8px 0", fontSize: "14px", color: "#666" }}>
          <strong>Franchise:</strong> {cinema.franchise}
        </p>
      )}
    </div>
  );
};

const LeafletMap = ({ children }) => {
  const [selectedCinema, setSelectedCinema] = useState(null);

  // Cleanup function to prevent hanging states
  useEffect(() => {
    return () => {
      // Cleanup when component unmounts
      setSelectedCinema(null);
      console.log("LeafletMap unmounting - cleanup complete");
    };
  }, []);

  const handleMarkerClick = (cinema) => {
    console.log("Leaflet marker clicked:", cinema);
    setSelectedCinema(cinema);

    // Dispatch the map.snapTo event to fly to the location
    const event = new CustomEvent("map.snapTo", {
      detail: { lat: cinema.lat, lng: cinema.lng },
    });
    window.dispatchEvent(event);
  };

  console.log("render Leaflet map");
  console.log("LeafletMap context value:", {
    Marker: LeafletMarker,
    onMarkerClick: handleMarkerClick,
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <MapContainer
        bounds={convertBounds(totalBounds)}
        style={{ height: "100%", backgroundColor: "#99b3cc" }}
        zoomSnap={0.5}
        zoomDelta={0.5}
        // Add boundary constraints
        minZoom={3}
        maxZoom={18}
        // Prevent panning outside boundaries
        maxBounds={convertBounds(totalBounds)}
        maxBoundsViscosity={1.0}
        // Add event handlers to enforce boundaries
        onMoveEnd={(evt) => {
          const map = evt.target;
          const center = map.getCenter();
          const bounds = map.getBounds();

          // Check if map has moved outside allowed bounds
          const [minLng, minLat] = convertBounds(totalBounds)[0];
          const [maxLng, maxLat] = convertBounds(totalBounds)[1];

          let needsCorrection = false;

          // Check if center is outside bounds
          if (
            center.lng < minLng ||
            center.lng > maxLng ||
            center.lat < minLat ||
            center.lat > maxLat
          ) {
            needsCorrection = true;
          }

          // Check if viewport extends too far outside bounds
          if (
            bounds.getWest() < minLng - 5 ||
            bounds.getEast() > maxLng + 5 ||
            bounds.getSouth() < minLat - 5 ||
            bounds.getNorth() > maxLat + 5
          ) {
            needsCorrection = true;
          }

          if (needsCorrection) {
            // Show user feedback
            console.log(
              "Leaflet map boundary constraint enforced - returning to valid region"
            );

            // Snap back to valid bounds with animation
            map.fitBounds(convertBounds(totalBounds), {
              padding: [24, 24],
              duration: 1,
              easeLinearity: 1,
            });
          }
        }}
      >
        <MapSnappingEventListener />
        <TileLayer
          attribution='Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://stamen-tiles-{s}.a.ssl.fastly.net/terrain/{z}/{x}/{y}{r}.{ext}"
          subdomains="abcd"
          minZoom={0}
          maxZoom={18}
          ext="png"
        />
        <MapContextProvider
          value={{
            Marker: LeafletMarker,
            onMarkerClick: handleMarkerClick,
          }}
        >
          {children}
          {/* Test marker temporarily removed */}
        </MapContextProvider>
        {/* {[...allCountryBounds, totalBounds].map((bounds, idx) => (
          <Rectangle bounds={convertBounds(bounds)} key={idx} />
        ))} */}
      </MapContainer>

      {/* Add visual boundary indicator */}
      <div
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          color: "white",
          padding: "8px 12px",
          borderRadius: "4px",
          fontSize: "12px",
          zIndex: 1000,
          pointerEvents: "none",
        }}
      >
        Map restricted to Australia & New Zealand
      </div>

      <CinemaInfoPopup
        cinema={selectedCinema}
        onClose={() => setSelectedCinema(null)}
      />
    </div>
  );
};
export default LeafletMap;
