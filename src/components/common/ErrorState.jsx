import Alert from "@mui/material/Alert";

export default function ErrorState({ message = "Something went wrong. Please try again." }) {
  return (
    <Alert severity="error" sx={{ my: 2 }}>
      {message}
    </Alert>
  );
}
