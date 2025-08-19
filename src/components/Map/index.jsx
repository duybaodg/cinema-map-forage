import loadable from "@loadable/component";
import createPersistedState from "use-persisted-state";
import { Suspense, useState, useEffect } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

const usePersistedMapTypeState = createPersistedState("app.mapType");

const Maps = {
  maplibre: loadable(() => import("./MaplibreMap"), {
    fallback: (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        <CircularProgress />
      </Box>
    ),
  }),
  leaflet: loadable(() => import("./LeafletMap"), {
    fallback: (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        <CircularProgress />
      </Box>
    ),
  }),
};

export const mapTypes = Object.keys(Maps);
export const useMapType = () => {
  const [mapType, setMapType] = usePersistedMapTypeState(mapTypes[0]);
  return [mapType, setMapType];
};

const Map = (props) => {
  // Returns either a MaplibreMap or a LeafletMap component depending on
  // what has been set via the settings cog in the nav (default: maplibre)
  const [mapType] = useMapType();
  const [isLoading, setIsLoading] = useState(false);
  const Component = Maps[mapType];

  // Show loading state when map type changes
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 100);
    return () => clearTimeout(timer);
  }, [mapType]);

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          backgroundColor: "background.paper",
        }}
      >
        <CircularProgress size={40} />
        <Typography sx={{ mt: 2 }} variant="body2" color="text.secondary">
          Switching to {mapType}...
        </Typography>
      </Box>
    );
  }

  return (
    <Suspense
      fallback={
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <CircularProgress />
        </Box>
      }
    >
      <Component {...props} />
    </Suspense>
  );
};
export default Map;
