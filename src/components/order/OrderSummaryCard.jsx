import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";

function formatPrice(value) {
  return `₹${Number(value ?? 0).toLocaleString("en-IN")}`;
}

export default function OrderSummaryCard({
  subtotal = 0,
  discount = 0,
  tax = 0,
  shippingCharge = 0,
  grandTotal = 0,
  buttonText,
  onButtonClick,
  buttonDisabled = false,
  isLoading = false,
  showButton = true,
  title = "Order Summary",
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 3,
        position: "sticky",
        top: 96,
      }}
    >
      <Typography variant="h6" fontWeight={700} gutterBottom>
        {title}
      </Typography>

      <Stack spacing={1.5} sx={{ mt: 2 }}>
        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">Subtotal</Typography>
          <Typography fontWeight={600}>
            {formatPrice(subtotal)}
          </Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">Discount</Typography>
          <Typography fontWeight={600}>
            {formatPrice(discount)}
          </Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">Tax</Typography>
          <Typography fontWeight={600}>
            {formatPrice(tax)}
          </Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">
            Shipping Charge
          </Typography>
          <Typography fontWeight={600}>
            {formatPrice(shippingCharge)}
          </Typography>
        </Stack>

        <Divider sx={{ my: 1 }} />

        <Stack direction="row" justifyContent="space-between">
          <Typography variant="h6" fontWeight={700}>
            Grand Total
          </Typography>
          <Typography
            variant="h6"
            fontWeight={700}
            color="primary.main"
          >
            {formatPrice(grandTotal)}
          </Typography>
        </Stack>
      </Stack>

      {showButton && (
        <Button
          fullWidth
          variant="contained"
          color="secondary"
          size="large"
          sx={{ mt: 3 }}
          onClick={onButtonClick}
          disabled={buttonDisabled || isLoading}
        >
          {isLoading ? "Please wait..." : buttonText}
        </Button>
      )}
    </Paper>
  );
}