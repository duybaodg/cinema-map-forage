import useNearbyCinemas from "../data/nearbyCinemas";
import { useMapContext } from "./Map/context";

const NearbyCinemaMarkers = () => {
  const { Marker, onMarkerClick } = useMapContext();
  const { cinemas } = useNearbyCinemas();

  console.log(
    "NearbyCinemaMarkers render - Marker:",
    Marker,
    "onMarkerClick:",
    onMarkerClick
  );
  console.log("NearbyCinemaMarkers - rendering", cinemas.length, "cinemas");

  return cinemas.map((cinema, idx) => {
    return <Marker key={idx} cinema={cinema} onClick={onMarkerClick} />;
  });
};

export default NearbyCinemaMarkers;
