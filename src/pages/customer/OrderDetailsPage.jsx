import { useEffect, useMemo, useState } from "react";
import {
  Link as RouterLink,
  useNavigate,
  useParams,
  useSearchParams,
  useLocation,
} from "react-router-dom";

import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Alert from "@mui/material/Alert";

import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { orderService } from "../../services/orderService";
import { paymentService } from "../../services/paymentService";

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function getStatusColor(status) {
  switch (status) {
    case "CONFIRMED":
      return "success";
    case "DELIVERED":
      return "success";
    case "SHIPPED":
      return "info";
    case "PAYMENT_FAILED":
      return "error";
    case "CANCELLED":
      return "error";
    case "PENDING":
    default:
      return "warning";
  }
}

function getPaymentStatusColor(status) {
  switch (status) {
    case "SUCCESS":
      return "success";
    case "FAILED":
      return "error";
    case "REFUNDED":
      return "info";
    case "PENDING":
    default:
      return "warning";
  }
}

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const paymentSuccess =
    searchParams.get("payment") === "success";

  const orderPlaced = location.state?.orderPlaced;

  const [order, setOrder] = useState(null);
  const [latestPayment, setLatestPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelLoading, setCancelLoading] =
    useState(false);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    if (!orderId) return;

    let ignore = false;

    async function loadOrder() {
      setLoading(true);
      setError("");

      try {
        const [orderData, payments] = await Promise.all([
          orderService.getOrderById(orderId),
          paymentService.getPaymentsByOrderId(orderId),
        ]);

        if (!ignore) {
          setOrder(orderData);

          if (Array.isArray(payments) && payments.length > 0) {
            setLatestPayment(payments[payments.length - 1]);
          } else {
            setLatestPayment(null);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err?.response?.data?.detail ||
              "Unable to load order."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      ignore = true;
    };
  }, [orderId]);

  const canCancel = useMemo(() => {
    if (!order) return false;

    return !["CANCELLED", "DELIVERED"].includes(
      order.status
    );
  }, [order]);

  const isCod =
    latestPayment?.payment_method ===
    "CASH_ON_DELIVERY";

  const showRetryPaymentButton =
    order?.payment_status === "FAILED" &&
    latestPayment &&
    !isCod &&
    order.status !== "CANCELLED";

  const handleCancelOrder = async () => {
    if (!orderId) return;

    setCancelError("");

    try {
      setCancelLoading(true);
      const updated = await orderService.cancelOrder(orderId);
      setOrder(updated);
    } catch (err) {
      setCancelError(
        err?.response?.data?.detail ||
          "Unable to cancel order."
      );
    } finally {
      setCancelLoading(false);
    }
  };

  const handleGoToPayment = () => {
    navigate(`/payment?orderId=${orderId}`);
  };

  if (loading) {
    return <LoadingState minHeight="60vh" />;
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <ErrorState message={error} />
      </Container>
    );
  }

  if (!order) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <ErrorState message="Order not found." />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Order Details
          </Typography>
          <Typography color="text.secondary">
            {order.order_number}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Chip
            label={order.status}
            color={getStatusColor(order.status)}
          />
          <Chip
            label={`Payment: ${order.payment_status}`}
            color={getPaymentStatusColor(order.payment_status)}
            variant="outlined"
          />
        </Stack>
      </Stack>

      {orderPlaced && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Order placed successfully.
        </Alert>
      )}

      {paymentSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Payment completed successfully.
        </Alert>
      )}

      {order.payment_status === "PENDING" &&
        isCod && (
          <Alert severity="info" sx={{ mb: 3 }}>
            This order was placed with Cash on Delivery. Payment will be
            collected at delivery time.
          </Alert>
        )}

      {order.payment_status === "FAILED" &&
        !isCod && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Payment failed for this order. You can retry the payment.
          </Alert>
        )}

      {cancelError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {cancelError}
        </Alert>
      )}

      <Grid container spacing={4}>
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
              Items
            </Typography>

            <Stack spacing={2} sx={{ mt: 2 }}>
              {order.items.map((item) => (
                <Paper
                  key={item.product_id}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 2 }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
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
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Price: {formatCurrency(item.price)}
                      </Typography>
                    </Box>

                    <Typography fontWeight={700}>
                      {formatCurrency(item.total)}
                    </Typography>
                  </Box>
                </Paper>
              ))}
            </Stack>
          </Paper>

          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3, mt: 3 }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Shipping Address
            </Typography>

            <Stack spacing={0.75} sx={{ mt: 2 }}>
              <Typography fontWeight={600}>
                {order.shipping_address.full_name}
              </Typography>
              <Typography color="text.secondary">
                {order.shipping_address.mobile_number}
              </Typography>
              <Typography color="text.secondary">
                {order.shipping_address.address_line_1}
              </Typography>

              {order.shipping_address.address_line_2 && (
                <Typography color="text.secondary">
                  {order.shipping_address.address_line_2}
                </Typography>
              )}

              <Typography color="text.secondary">
                {order.shipping_address.city},{" "}
                {order.shipping_address.state} -{" "}
                {order.shipping_address.postal_code}
              </Typography>

              <Typography color="text.secondary">
                {order.shipping_address.country}
              </Typography>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Price Details
            </Typography>

            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography color="text.secondary">
                  Subtotal
                </Typography>
                <Typography>
                  {formatCurrency(order.subtotal)}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography color="text.secondary">
                  Discount
                </Typography>
                <Typography>
                  {formatCurrency(order.discount)}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography color="text.secondary">
                  Tax
                </Typography>
                <Typography>
                  {formatCurrency(order.tax)}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography color="text.secondary">
                  Shipping
                </Typography>
                <Typography>
                  {formatCurrency(order.shipping_charge)}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography color="text.secondary">
                  Payment Status
                </Typography>
                <Typography fontWeight={600}>
                  {order.payment_status}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography color="text.secondary">
                  Order Status
                </Typography>
                <Typography fontWeight={600}>
                  {order.status}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mt: 1,
                  pt: 2,
                  borderTop: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography variant="h6" fontWeight={700}>
                  Grand Total
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  {formatCurrency(order.grand_total)}
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={2} sx={{ mt: 4 }}>
              {showRetryPaymentButton && (
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleGoToPayment}
                >
                  Retry Payment
                </Button>
              )}

              {canCancel && (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleCancelOrder}
                  disabled={cancelLoading}
                >
                  {cancelLoading
                    ? "Cancelling..."
                    : "Cancel Order"}
                </Button>
              )}

              <Button
                component={RouterLink}
                to="/orders"
                variant="text"
              >
                Back to Orders
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}