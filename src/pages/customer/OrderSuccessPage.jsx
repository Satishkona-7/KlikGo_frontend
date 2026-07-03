import { useEffect, useState } from "react";
import {
  Link as RouterLink,
  useSearchParams,
} from "react-router-dom";

import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { orderService } from "../../services/orderService";
import { paymentService } from "../../services/paymentService";

export default function OrderSuccessPage() {
  const [searchParams] = useSearchParams();

  const orderId = searchParams.get("orderId");
  const paymentId = searchParams.get("paymentId");

  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCancelled = false;

    async function fetchData() {
      if (!orderId) {
        setError("Order ID is missing.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const orderData = await orderService.getOrderById(
          orderId
        );

        let paymentData = null;

        if (paymentId) {
          paymentData =
            await paymentService.getPaymentById(paymentId);
        }

        if (!isCancelled) {
          setOrder(orderData);
          setPayment(paymentData);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(
            err?.response?.data?.detail ||
              "Could not load order details."
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      isCancelled = true;
    };
  }, [orderId, paymentId]);

  if (isLoading) {
    return <LoadingState minHeight="60vh" />;
  }

  if (error || !order) {
    return (
      <Container maxWidth="md" sx={{ py: 5 }}>
        <ErrorState
          message={error || "Could not load order details."}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Paper
        variant="outlined"
        sx={{
          p: 4,
          borderRadius: 3,
          textAlign: "center",
        }}
      >
        <CheckCircleOutlineIcon
          color="success"
          sx={{ fontSize: 72, mb: 2 }}
        />

        <Typography
          variant="h4"
          fontWeight={700}
          gutterBottom
        >
          Order placed successfully
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Your order has been created and the payment flow is
          completed.
        </Typography>

        <Stack spacing={1.5} sx={{ mb: 3 }}>
          <Typography>
            <strong>Order ID:</strong> {order.order_id}
          </Typography>

          <Typography>
            <strong>Order Number:</strong>{" "}
            {order.order_number}
          </Typography>

          <Typography>
            <strong>Order Status:</strong> {order.status}
          </Typography>

          <Typography>
            <strong>Payment Status:</strong>{" "}
            {order.payment_status}
          </Typography>

          {payment && (
            <>
              <Typography>
                <strong>Payment ID:</strong>{" "}
                {payment.payment_id}
              </Typography>

              <Typography>
                <strong>Transaction ID:</strong>{" "}
                {payment.transaction_id}
              </Typography>

              <Typography>
                <strong>Payment Method:</strong>{" "}
                {payment.payment_method}
              </Typography>
            </>
          )}
        </Stack>

        {order.payment_status === "FAILED" && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Payment failed for this order. You can retry payment
            from the orders page once we add that UI flow.
          </Alert>
        )}

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          justifyContent="center"
        >
          <Button
            component={RouterLink}
            to="/orders"
            variant="contained"
          >
            View My Orders
          </Button>

          <Button
            component={RouterLink}
            to="/products"
            variant="outlined"
          >
            Continue Shopping
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}