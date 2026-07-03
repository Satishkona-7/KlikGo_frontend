import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";

import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import OrderSummaryCard from "../../components/order/OrderSummaryCard";

import { useCart } from "../../hooks/useCart";
import { orderService } from "../../services/orderService";

const initialAddress = {
  full_name: "",
  mobile_number: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
};

const PAYMENT_METHODS = [
  { value: "UPI", label: "UPI" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "DEBIT_CARD", label: "Debit Card" },
  { value: "NET_BANKING", label: "Net Banking" },
  { value: "WALLET", label: "Wallet" },
  {
    value: "CASH_ON_DELIVERY",
    label: "Cash on Delivery",
  },
];

const PAYMENT_SIMULATION_OPTIONS = [
  { value: "SUCCESS", label: "Success" },
  { value: "FAILED", label: "Failed" },
];

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function CheckoutPage() {
  const navigate = useNavigate();

  const {
    cart,
    cartLoading,
    cartInitialized,
    fetchCart,
    checkoutCompleted,
  } = useCart();

  const [shippingAddress, setShippingAddress] =
    useState(initialAddress);

  const [paymentMethod, setPaymentMethod] =
    useState("UPI");

  const [simulateStatus, setSimulateStatus] =
    useState("SUCCESS");

  const [formError, setFormError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] =
    useState(false);

  useEffect(() => {
    if (!cartInitialized) {
      return;
    }

    if (!cart) {
      fetchCart().catch(() => {});
    }
  }, [cart, cartInitialized, fetchCart]);

  const cartItems = useMemo(
    () => cart?.items ?? [],
    [cart]
  );

  const isCod =
    paymentMethod === "CASH_ON_DELIVERY";

  const handleChange = (field) => (event) => {
    setShippingAddress((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const validateForm = () => {
    if (!cartItems.length) {
      return "Your cart is empty.";
    }

    const requiredFields = [
      "full_name",
      "mobile_number",
      "address_line_1",
      "city",
      "state",
      "postal_code",
      "country",
    ];

    for (const field of requiredFields) {
      if (!shippingAddress[field]?.trim()) {
        return "Please fill all required shipping address fields.";
      }
    }

    if (!paymentMethod) {
      return "Please select a payment method.";
    }

    if (!isCod && !simulateStatus) {
      return "Please choose a payment result for simulation.";
    }

    return "";
  };

  const handlePlaceOrder = async () => {
    setFormError("");
    setSubmitError("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = {
      shipping_address: shippingAddress,
      payment: {
        payment_method: paymentMethod,
        simulate_status: isCod
          ? "PENDING"
          : simulateStatus,
      },
    };

    try {
      setIsPlacingOrder(true);

      const order = await orderService.placeOrder(
        payload
      );

      checkoutCompleted();

      navigate(`/orders/${order.order_id}`, {
        state: {
          orderPlaced: true,
        },
      });
    } catch (err) {
      const detail =
        err?.response?.data?.detail;

      if (typeof detail === "string") {
        setSubmitError(detail);
      } else {
        setSubmitError(
          "Could not place order. Please try again."
        );
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (!cartInitialized || cartLoading) {
    return <LoadingState minHeight="60vh" />;
  }

  if (!cart || cartItems.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Paper
          variant="outlined"
          sx={{ p: 4, borderRadius: 3 }}
        >
          <Typography
            variant="h5"
            fontWeight={700}
            gutterBottom
          >
            Checkout
          </Typography>

          <Typography color="text.secondary">
            Your cart is empty. Add items before checkout.
          </Typography>
        </Paper>
      </Container>
    );
  }

  if (submitError && !cart) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <ErrorState message={submitError} />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Checkout
      </Typography>

      <Grid container spacing={4} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Shipping Address
            </Typography>

            <Stack spacing={2.5} sx={{ mt: 2 }}>
              {formError && (
                <Alert severity="warning">
                  {formError}
                </Alert>
              )}

              {submitError && (
                <Alert severity="error">
                  {submitError}
                </Alert>
              )}

              <TextField
                label="Full Name"
                value={shippingAddress.full_name}
                onChange={handleChange("full_name")}
                fullWidth
                required
              />

              <TextField
                label="Mobile Number"
                value={shippingAddress.mobile_number}
                onChange={handleChange("mobile_number")}
                fullWidth
                required
              />

              <TextField
                label="Address Line 1"
                value={shippingAddress.address_line_1}
                onChange={handleChange("address_line_1")}
                fullWidth
                required
              />

              <TextField
                label="Address Line 2"
                value={shippingAddress.address_line_2}
                onChange={handleChange("address_line_2")}
                fullWidth
              />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="City"
                    value={shippingAddress.city}
                    onChange={handleChange("city")}
                    fullWidth
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="State"
                    value={shippingAddress.state}
                    onChange={handleChange("state")}
                    fullWidth
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Postal Code"
                    value={shippingAddress.postal_code}
                    onChange={handleChange("postal_code")}
                    fullWidth
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Country"
                    value={shippingAddress.country}
                    onChange={handleChange("country")}
                    fullWidth
                    required
                  />
                </Grid>
              </Grid>
            </Stack>

            <Divider sx={{ my: 4 }} />

            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Payment
            </Typography>

            <Stack spacing={2.5} sx={{ mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel id="payment-method-label">
                  Payment Method
                </InputLabel>
                <Select
                  labelId="payment-method-label"
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value)
                  }
                >
                  {PAYMENT_METHODS.map((method) => (
                    <MenuItem
                      key={method.value}
                      value={method.value}
                    >
                      {method.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {!isCod && (
                <FormControl fullWidth>
                  <InputLabel id="simulate-status-label">
                    Simulate Payment Result
                  </InputLabel>
                  <Select
                    labelId="simulate-status-label"
                    label="Simulate Payment Result"
                    value={simulateStatus}
                    onChange={(event) =>
                      setSimulateStatus(
                        event.target.value
                      )
                    }
                  >
                    {PAYMENT_SIMULATION_OPTIONS.map(
                      (option) => (
                        <MenuItem
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </MenuItem>
                      )
                    )}
                  </Select>
                </FormControl>
              )}

              {isCod && (
                <Alert severity="info">
                  Cash on Delivery orders will be placed with payment status
                  <strong> PENDING </strong>
                  and order status
                  <strong> CONFIRMED</strong>.
                </Alert>
              )}

              {!isCod && (
                <Alert severity="info">
                  This is a simulated payment flow. Choose whether the online
                  payment should succeed or fail for testing.
                </Alert>
              )}
            </Stack>

            <Box sx={{ mt: 4 }}>
              <Typography
                variant="h6"
                fontWeight={700}
                gutterBottom
              >
                Items
              </Typography>

              <Stack spacing={2} sx={{ mt: 2 }}>
                {cartItems.map((item) => (
                  <Paper
                    key={item.product_id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2,
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      spacing={2}
                    >
                      <Box>
                        <Typography fontWeight={600}>
                          {item.product_name}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          Qty: {item.quantity}
                        </Typography>
                      </Box>

                      <Typography fontWeight={700}>
                        {formatCurrency(item.total)}
                      </Typography>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <OrderSummaryCard
            subtotal={cart.subtotal}
            discount={cart.discount}
            tax={cart.tax}
            shippingCharge={cart.shipping_charge}
            grandTotal={cart.grand_total}
            buttonText={
              isCod ? "Place COD Order" : "Pay & Place Order"
            }
            onButtonClick={handlePlaceOrder}
            isLoading={isPlacingOrder}
          />
        </Grid>
      </Grid>
    </Container>
  );
}