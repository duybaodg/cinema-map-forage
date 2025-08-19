import "maplibre-gl/dist/maplibre-gl.css";
import Map, { Marker, useMap } from "react-map-gl";
// eslint-disable-next-line import/no-webpack-loader-syntax
import maplibregl from "maplibre-gl";
import useEventListener from "@use-it/event-listener";
import { useSnackbar } from "notistack";
import { useState, useEffect } from "react";
import { MapContextProvider } from "./context";
import { totalBounds } from "../../data/bounds";
import maplibreglWorker from "maplibre-gl/dist/maplibre-gl-csp-worker";
maplibregl.workerClass = maplibreglWorker;

const MaplibreMarker = ({ cinema, onClick }) => {
  const handleClick = (e) => {
    // Prevent any default behavior and stop propagation
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    console.log("Maplibre marker clicked for cinema:", cinema.name);
    if (onClick) {
      onClick(cinema);
    }
  };

  return (
    <Marker longitude={cinema.lng} latitude={cinema.lat} anchor="bottom">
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
        onClick={handleClick}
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

const convertBounds = ([w, s, e, n]) => [
  // MapLibre expects bounds to be [LngLatBoundsLike](https://maplibre.org/maplibre-gl-js-docs/api/geography/#lnglatboundslike)
  // as such the are either LngLat objects in [sw, ne] order or an array of numbers in [w, s, e, n] order.
  [w, s],
  [e, n],
];

const MapSnappingEventListener = () => {
  const { enqueueSnackbar } = useSnackbar();
  const map = useMap().current;

  useEventListener("map.snapTo", ({ detail: { lat, lng } }) => {
    // This hook sets up an event listener for the map.snapTo event which
    // is currently dispatched be an onClick function in CinemaListItem
    console.log("executing `map.snapTo` event with maplibre");

    try {
      // [Docs](https://maplibre.org/maplibre-gl-js-docs/api/map/#map#flyto)
      map.flyTo({
        center: [lng, lat],
        zoom: 14,
      });
    } catch (e) {
      console.error(e);
      enqueueSnackbar("Unexpected error while attempting map navigation", {
        variant: "error",
      });
    }
  });

  return null;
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

const MaplibreMap = ({ children }) => {
  const [selectedCinema, setSelectedCinema] = useState(null);

  // Cleanup function to prevent hanging states
  useEffect(() => {
    return () => {
      // Cleanup when component unmounts
      setSelectedCinema(null);
      console.log("MaplibreMap unmounting - cleanup complete");
    };
  }, []);

  const handleMarkerClick = (cinema) => {
    console.log("Marker clicked:", cinema);
    setSelectedCinema(cinema);

    // Dispatch the map.snapTo event to fly to the location
    const event = new CustomEvent("map.snapTo", {
      detail: { lat: cinema.lat, lng: cinema.lng },
    });
    window.dispatchEvent(event);
  };

  console.log("render Maplibre map");
  console.log("MaplibreMap context value:", {
    Marker: MaplibreMarker,
    onMarkerClick: handleMarkerClick,
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Map
        mapLib={maplibregl}
        mapStyle="https://api.maptiler.com/maps/streets-v2/style.json?key=46DCXvzkGNIvqAgCljGV"
        initialViewState={{
          bounds: convertBounds(totalBounds),
        }}
        padding={24}
        // Add boundary constraints
        maxBounds={convertBounds(totalBounds)}
        minZoom={3}
        maxZoom={18}
        // Prevent panning outside boundaries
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
          const viewportBounds = map.getBounds();
          if (
            viewportBounds.getWest() < minLng - 5 ||
            viewportBounds.getEast() > maxLng + 5 ||
            viewportBounds.getSouth() < minLat - 5 ||
            viewportBounds.getNorth() > maxLat + 5
          ) {
            needsCorrection = true;
          }

          if (needsCorrection) {
            // Show user feedback
            console.log(
              "Map boundary constraint enforced - returning to valid region"
            );

            // Snap back to valid bounds with animation
            map.fitBounds(convertBounds(totalBounds), {
              padding: 24,
              duration: 1000,
              easing: (t) => t,
            });
          }
        }}
      >
        <MapSnappingEventListener />
        <MapContextProvider
          value={{
            Marker: MaplibreMarker,
            onMarkerClick: handleMarkerClick,
          }}
        >
          {children}
          {/* Test marker temporarily removed */}
        </MapContextProvider>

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
      </Map>
      <CinemaInfoPopup
        cinema={selectedCinema}
        onClose={() => setSelectedCinema(null)}
      />
    </div>
  );
};
export default MaplibreMap;
