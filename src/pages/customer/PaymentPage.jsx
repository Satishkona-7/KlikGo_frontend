import { useEffect, useMemo, useState } from "react";
import {
  useNavigate,
  useSearchParams,
  Link as RouterLink,
} from "react-router-dom";

import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";

import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { orderService } from "../../services/orderService";
import { paymentService } from "../../services/paymentService";

const PAYMENT_METHOD_LABELS = {
  CREDIT_CARD: "Credit Card",
  DEBIT_CARD: "Debit Card",
  UPI: "UPI",
  NET_BANKING: "Net Banking",
  WALLET: "Wallet",
  CASH_ON_DELIVERY: "Cash on Delivery",
};

const PAYMENT_STATUS = {
  SUCCESS: "SUCCESS",
  FAILED: "FAILED",
};

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function getPaymentChipColor(status) {
  switch (status) {
    case "SUCCESS":
      return "success";
    case "FAILED":
      return "error";
    case "PENDING":
    default:
      return "warning";
  }
}

export default function PaymentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState(null);
  const [simulateStatus, setSimulateStatus] =
    useState(PAYMENT_STATUS.SUCCESS);

  const [pageLoading, setPageLoading] = useState(true);
  const [retryLoading, setRetryLoading] = useState(false);

  const [pageError, setPageError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [latestPayment, setLatestPayment] = useState(null);

  useEffect(() => {
    if (!orderId) {
      setPageError("Order id is missing.");
      setPageLoading(false);
      return;
    }

    let ignore = false;

    async function loadOrderAndPayments() {
      setPageLoading(true);
      setPageError("");

      try {
        const [orderData, payments] = await Promise.all([
          orderService.getOrderById(orderId),
          paymentService.getPaymentsByOrderId(orderId),
        ]);

        if (ignore) return;

        setOrder(orderData);

        if (Array.isArray(payments) && payments.length > 0) {
          setLatestPayment(payments[payments.length - 1]);
        } else {
          setLatestPayment(null);
        }
      } catch (error) {
        if (ignore) return;

        setPageError(
          error?.response?.data?.detail ||
            "Unable to load payment page."
        );
      } finally {
        if (!ignore) {
          setPageLoading(false);
        }
      }
    }

    loadOrderAndPayments();

    return () => {
      ignore = true;
    };
  }, [orderId]);

  const isPaymentSuccessful =
    order?.payment_status === "SUCCESS";

  const isCod =
    latestPayment?.payment_method ===
    "CASH_ON_DELIVERY";

  const canRetry = useMemo(() => {
    if (!latestPayment) return false;
    if (isPaymentSuccessful) return false;
    if (isCod) return false;

    return latestPayment.status === "FAILED";
  }, [latestPayment, isPaymentSuccessful, isCod]);

  const handleRetryPayment = async () => {
    if (!latestPayment?.payment_id) {
      return;
    }

    setSubmitError("");

    try {
      setRetryLoading(true);

      const updatedPayment =
        await paymentService.retryPayment(
          latestPayment.payment_id,
          {
            simulate_status: simulateStatus,
          }
        );

      setLatestPayment(updatedPayment);

      const refreshedOrder =
        await orderService.getOrderById(orderId);
      setOrder(refreshedOrder);

      if (updatedPayment.status === "SUCCESS") {
        navigate(`/orders/${orderId}?payment=success`);
        return;
      }

      setSubmitError(
        "Payment retry failed again. Try another retry."
      );
    } catch (error) {
      setSubmitError(
        error?.response?.data?.detail ||
          "Payment retry failed."
      );
    } finally {
      setRetryLoading(false);
    }
  };

  if (pageLoading) {
    return <LoadingState minHeight="60vh" />;
  }

  if (pageError) {
    return (
      <Container maxWidth="md" sx={{ py: 5 }}>
        <ErrorState message={pageError} />
      </Container>
    );
  }

  if (!order) {
    return (
      <Container maxWidth="md" sx={{ py: 5 }}>
        <ErrorState message="Order not found." />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Payment Details
      </Typography>

      <Grid container spacing={4} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Order Summary
            </Typography>

            <Stack spacing={2} sx={{ mt: 2 }}>
              {order.items.map((item) => (
                <Box
                  key={item.product_id}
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
                  </Box>

                  <Typography fontWeight={700}>
                    {formatCurrency(item.total)}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Divider sx={{ my: 3 }} />

            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <Typography color="text.secondary">
                  Order Number
                </Typography>
                <Typography fontWeight={600}>
                  {order.order_number}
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
                <Chip
                  label={order.payment_status}
                  color={getPaymentChipColor(order.payment_status)}
                  size="small"
                />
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

              <Divider />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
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
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              gutterBottom
            >
              Payment Status
            </Typography>

            {isPaymentSuccessful && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Payment already completed successfully for this order.
              </Alert>
            )}

            {!isPaymentSuccessful && isCod && (
              <Alert severity="info" sx={{ mt: 2 }}>
                This order was placed with Cash on Delivery. Payment will be
                collected at delivery time.
              </Alert>
            )}

            {!isPaymentSuccessful &&
              latestPayment?.status === "FAILED" && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  Your last payment attempt failed. You can retry the payment
                  below.
                </Alert>
              )}

            {!latestPayment && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                No payment record found for this order.
              </Alert>
            )}

            {latestPayment && (
              <Box
                sx={{
                  mt: 3,
                  p: 2,
                  borderRadius: 2,
                  bgcolor: "grey.50",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  gutterBottom
                >
                  Latest Payment Attempt
                </Typography>

                <Stack spacing={1.5} sx={{ mt: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Typography color="text.secondary">
                      Transaction ID
                    </Typography>
                    <Typography fontWeight={600}>
                      {latestPayment.transaction_id}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Typography color="text.secondary">
                      Method
                    </Typography>
                    <Typography fontWeight={600}>
                      {PAYMENT_METHOD_LABELS[
                        latestPayment.payment_method
                      ] || latestPayment.payment_method}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Typography color="text.secondary">
                      Amount
                    </Typography>
                    <Typography fontWeight={600}>
                      {formatCurrency(latestPayment.amount)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Typography color="text.secondary">
                      Status
                    </Typography>
                    <Chip
                      label={latestPayment.status}
                      color={getPaymentChipColor(latestPayment.status)}
                      size="small"
                    />
                  </Box>
                </Stack>
              </Box>
            )}

            {submitError && (
              <Alert severity="error" sx={{ mt: 3 }}>
                {submitError}
              </Alert>
            )}

            {canRetry && (
              <>
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  sx={{ mt: 4, mb: 1 }}
                >
                  Retry Payment Simulation
                </Typography>

                <RadioGroup
                  value={simulateStatus}
                  onChange={(event) =>
                    setSimulateStatus(event.target.value)
                  }
                >
                  <FormControlLabel
                    value={PAYMENT_STATUS.SUCCESS}
                    control={<Radio />}
                    label="Simulate Success"
                  />
                  <FormControlLabel
                    value={PAYMENT_STATUS.FAILED}
                    control={<Radio />}
                    label="Simulate Failure"
                  />
                </RadioGroup>
              </>
            )}

            <Stack spacing={2} sx={{ mt: 4 }}>
              {canRetry && (
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={handleRetryPayment}
                  disabled={retryLoading}
                >
                  {retryLoading
                    ? "Retrying..."
                    : "Retry Payment"}
                </Button>
              )}

              <Button
                component={RouterLink}
                to={`/orders/${orderId}`}
                variant="outlined"
              >
                View Order Details
              </Button>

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