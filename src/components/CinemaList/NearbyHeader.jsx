import { IconButton, Typography, Stack, Chip, Box } from "@mui/material";
import { MdOutlineArrowBack } from "react-icons/md";
import { Link as RouterLink } from "react-router-dom";

const NearbyHeader = ({ cinemas }) => {
  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: "background.paper",
        minHeight: "64px",
        display: "flex",
        alignItems: "center",
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ width: "100%" }}
      >
        <IconButton component={RouterLink} to="/">
          <MdOutlineArrowBack />
        </IconButton>
        <Typography sx={{ alignSelf: "center", flex: 1, textAlign: "center" }}>
          Nearby Cinemas
        </Typography>
        {cinemas.length > 0 && <Chip label={cinemas.length} />}
      </Stack>
    </Box>
  );
};
export default NearbyHeader;
