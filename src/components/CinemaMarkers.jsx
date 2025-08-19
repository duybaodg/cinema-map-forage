import { useMemo } from "react";
import { useParams } from "react-router-dom";
import allCinemas from "../data/cinemas";
import { useMapContext } from "./Map/context";

const CinemaMarkers = () => {
  const { Marker, onMarkerClick } = useMapContext();
  const params = useParams();

  console.log(
    "CinemaMarkers render - Marker:",
    Marker,
    "onMarkerClick:",
    onMarkerClick
  );

  const cinemas = useMemo(() => {
    if (params.franchiseId || params.countryCode) {
      const { franchiseId, countryCode } = params;
      return allCinemas.filter((cinema) => {
        return (
          (franchiseId === "all-cinemas" || cinema.franchise === franchiseId) &&
          cinema.countryCode === countryCode
        );
      });
    }

    return allCinemas;
  }, [params]);

  console.log("CinemaMarkers - rendering", cinemas.length, "cinemas");

  return cinemas.map((cinema, idx) => {
    console.log(
      `Rendering marker ${idx}:`,
      cinema.name,
      "at",
      cinema.lat,
      cinema.lng
    );
    return <Marker key={idx} cinema={cinema} onClick={onMarkerClick} />;
  });
};

export default CinemaMarkers;
