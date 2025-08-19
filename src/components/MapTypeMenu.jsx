import {
  IconButton,
  Popover,
  Backdrop,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import { useRef, useState } from "react";
import { MdSettings } from "react-icons/md";
import { startCase } from "lodash";
import { mapTypes, useMapType } from "./Map";

const MapTypeMenu = () => {
  const [open, setOpen] = useState(false);
  const settingsButtonRef = useRef(null);

  const [mapType, setMapType] = useMapType();

  const handleOpen = () => {
    console.log("MapTypeMenu: Opening menu");
    // Add visual feedback
    if (settingsButtonRef.current) {
      settingsButtonRef.current.style.transform = "scale(0.95)";
      setTimeout(() => {
        if (settingsButtonRef.current) {
          settingsButtonRef.current.style.transform = "scale(1)";
        }
      }, 100);
    }
    setOpen(true);
  };

  const handleClose = () => {
    console.log("MapTypeMenu: Closing menu");
    setOpen(false);
  };

  const handleMapTypeChange = (evt) => {
    const newMapType = evt.target.value;
    console.log("MapTypeMenu: Changing map type to:", newMapType);
    setMapType(newMapType);
    // Close the menu when map type changes
    handleClose();
  };

  const handleBackdropClick = () => {
    handleClose();
  };

  return (
    <>
      <IconButton
        ref={settingsButtonRef}
        sx={{
          ml: "auto",
          cursor: "pointer",
          "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.1)",
          },
          "&:active": {
            backgroundColor: "rgba(255, 255, 255, 0.2)",
          },
        }}
        color={open ? "primary" : "default"}
        onClick={handleOpen}
        aria-label="Map settings"
        aria-expanded={open}
        aria-haspopup="true"
        size="large"
      >
        <MdSettings />
      </IconButton>

      {/* Only show backdrop when menu is actually open */}
      {open && (
        <Backdrop
          open={open}
          sx={{
            zIndex: 9998,
            backgroundColor: "rgba(0, 0, 0, 0.3)",
          }}
          onClick={handleBackdropClick}
          invisible={false}
        />
      )}

      <Popover
        open={open}
        anchorEl={settingsButtonRef?.current}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        // Ensure popover closes properly
        disableRestoreFocus
        keepMounted={false}
        // Prevent closing when clicking inside the popover
        onClick={(e) => e.stopPropagation()}
        // Ensure proper z-index
        sx={{ zIndex: 10000 }}
        // Add some margin to prevent overlap with button
        slotProps={{
          paper: {
            sx: { mt: 1 },
          },
        }}
      >
        <FormControl sx={{ m: 2, minWidth: 200 }}>
          <FormLabel id="map-type-label">Active map library</FormLabel>
          <RadioGroup
            value={mapType}
            onChange={handleMapTypeChange}
            aria-labelledby="map-type-label"
          >
            {mapTypes.map((type) => (
              <FormControlLabel
                key={type}
                value={type}
                control={<Radio />}
                label={startCase(type)}
              />
            ))}
          </RadioGroup>
        </FormControl>
      </Popover>
    </>
  );
};
export default MapTypeMenu;
