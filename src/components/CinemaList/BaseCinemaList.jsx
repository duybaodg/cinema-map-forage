import { List, Divider, Box } from "@mui/material";
import CinemaListItem from "./CinemaListItem";

const CinemaListAside = ({ cinemas, Header = null }) => {
  return (
    <Box
      sx={{
        height: "calc(100vh - 112px)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Sticky header section */}
      {Header && (
        <Box
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            backgroundColor: "background.paper",
            borderBottom: 1,
            borderColor: "divider",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            // Ensure cross-browser compatibility
            WebkitSticky: "sticky",
            MozPosition: "sticky",
          }}
        >
          <Header {...{ cinemas }} />
        </Box>
      )}

      {/* Scrollable cinema list */}
      <List
        sx={{
          flex: 1,
          overflowY: "auto",
          pt: Header ? 0 : 1, // Add padding top if no header
          // Ensure smooth scrolling
          scrollBehavior: "smooth",
          // Custom scrollbar styling for better UX
          "&::-webkit-scrollbar": {
            width: "8px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "rgba(0,0,0,0.1)",
            borderRadius: "4px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(0,0,0,0.3)",
            borderRadius: "4px",
            "&:hover": {
              backgroundColor: "rgba(0,0,0,0.5)",
            },
          },
        }}
      >
        {/* NOTE: potential future feature of adding frontend sorting */}
        {/* NOTE: this currently doesn't handle the case of cinemas array being empty
                  (poential caused by manually manipulated url arguments) */}
        {cinemas.map((cinema, idx) => (
          <CinemaListItem {...cinema} key={idx} />
        ))}
      </List>
    </Box>
  );
};
export default CinemaListAside;
