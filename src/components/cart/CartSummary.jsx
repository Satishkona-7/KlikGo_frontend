import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";

export default function CartSummary({
  cart,
  onCheckout,
  onClearCart,
  isBusy = false,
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
        Price details
      </Typography>

      <Stack spacing={1.5} sx={{ mt: 2 }}>
        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">Subtotal</Typography>
          <Typography>₹{cart.subtotal.toLocaleString()}</Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">Discount</Typography>
          <Typography>₹{cart.discount.toLocaleString()}</Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">Tax</Typography>
          <Typography>₹{cart.tax.toLocaleString()}</Typography>
        </Stack>

        <Stack direction="row" justifyContent="space-between">
          <Typography color="text.secondary">Shipping</Typography>
          <Typography>
            ₹{cart.shipping_charge.toLocaleString()}
          </Typography>
        </Stack>
      </Stack>

      <Divider sx={{ my: 2 }} />

      <Stack direction="row" justifyContent="space-between">
        <Typography variant="subtitle1" fontWeight={700}>
          Grand total
        </Typography>
        <Typography
          variant="subtitle1"
          fontWeight={700}
          color="primary.main"
        >
          ₹{cart.grand_total.toLocaleString()}
        </Typography>
      </Stack>

      <Button
        fullWidth
        variant="contained"
        color="secondary"
        size="large"
        sx={{ mt: 3 }}
        onClick={onCheckout}
        disabled={isBusy || !cart.items?.length}
      >
        Proceed to Checkout
      </Button>

      <Button
        fullWidth
        variant="text"
        color="inherit"
        sx={{ mt: 1 }}
        onClick={onClearCart}
        disabled={isBusy || !cart.items?.length}
      >
        Clear Cart
      </Button>
    </Paper>
  );
}