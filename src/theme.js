import { createTheme } from "@mui/material/styles";

// Palette: a deep ink-blue for trust/structure, a warm marigold accent for
// calls-to-action (nods to Indian marketplace visual language without
// copying any specific brand), and a soft parchment surface tone so the
// storefront doesn't read as cold/corporate.
const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1F2A44", // ink blue
      light: "#3B4A6B",
      dark: "#121A2E",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#E8A33D", // marigold accent
      light: "#F0BC6B",
      dark: "#C7842A",
      contrastText: "#1F2A44",
    },
    background: {
      default: "#FAF7F2", // warm parchment
      paper: "#FFFFFF",
    },
    text: {
      primary: "#1B1F2A",
      secondary: "#5B6472",
    },
    divider: "#E4DFD6",
    success: { main: "#2E7D32" },
    error: { main: "#C62828" },
  },
  typography: {
    fontFamily: '"Manrope", "Segoe UI", sans-serif',
    h1: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h2: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h3: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h4: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h5: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    h6: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { boxShadow: "none", borderBottom: "1px solid #E4DFD6" },
      },
    },
  },
});

export default theme;
