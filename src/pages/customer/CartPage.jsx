import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";

import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";

import LoadingState from "../../components/common/LoadingState";
import CartItemCard from "../../components/cart/CartItemCard";
import CartSummary from "../../components/cart/CartSummary";
import { useCart } from "../../hooks/useCart";

export default function CartPage() {
  const navigate = useNavigate();

  const {
    cart,
    cartLoading,
    cartInitialized,
    updateCartItem,
    removeCartItem,
    clearCart,
  } = useCart();

  const [busyProductId, setBusyProductId] = useState(null);
  const [isClearingCart, setIsClearingCart] = useState(false);

  const handleIncrease = async (item) => {
    try {
      setBusyProductId(item.product_id);
      await updateCartItem(
        item.product_id,
        item.quantity + 1
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleDecrease = async (item) => {
    if (item.quantity <= 1) {
      return;
    }

    try {
      setBusyProductId(item.product_id);
      await updateCartItem(
        item.product_id,
        item.quantity - 1
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemove = async (item) => {
    try {
      setBusyProductId(item.product_id);
      await removeCartItem(item.product_id);
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClearCart = async () => {
    try {
      setIsClearingCart(true);
      await clearCart();
    } finally {
      setIsClearingCart(false);
    }
  };

  if (!cartInitialized || cartLoading) {
    return <LoadingState minHeight="60vh" />;
  }

  const isCartEmpty = !cart || !cart.items || cart.items.length === 0;

  if (isCartEmpty) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Box
          sx={{
            textAlign: "center",
            py: 6,
            px: 3,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 4,
          }}
        >
          <ShoppingBagOutlinedIcon
            sx={{
              fontSize: 64,
              color: "text.secondary",
              mb: 2,
            }}
          />

          <Typography variant="h4" fontWeight={700} gutterBottom>
            Your cart is empty
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mb: 4 }}
          >
            Add some products to your cart and come back here.
          </Typography>

          <Button
            component={RouterLink}
            to="/products"
            variant="contained"
            color="secondary"
            size="large"
          >
            Continue Shopping
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" gutterBottom>
        My Cart
      </Typography>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2}>
            {cart.items.map((item) => (
              <CartItemCard
                key={item.product_id}
                item={item}
                onIncrease={() => handleIncrease(item)}
                onDecrease={() => handleDecrease(item)}
                onRemove={() => handleRemove(item)}
                isUpdating={
                  busyProductId === item.product_id
                }
              />
            ))}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <CartSummary
            cart={cart}
            isBusy={isClearingCart}
            onCheckout={() => navigate("/checkout")}
            onClearCart={handleClearCart}
          />
        </Grid>
      </Grid>
    </Container>
  );
}