import { Link as RouterLink } from "react-router-dom";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

export default function NotFoundPage() {
  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
      <Typography variant="h1" sx={{ fontSize: "5rem", color: "primary.main" }}>
        404
      </Typography>
      <Typography variant="h5" gutterBottom>
        This page doesn't exist.
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        The link may be broken, or the page may have moved.
      </Typography>
      <Box>
        <Button component={RouterLink} to="/" variant="contained" color="secondary">
          Back to home
        </Button>
      </Box>
    </Container>
  );
}
