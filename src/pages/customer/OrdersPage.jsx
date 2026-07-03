import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";

import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { orderService } from "../../services/orderService";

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

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      setLoading(true);
      setError("");

      try {
        const data = await orderService.getOrders();

        if (!ignore) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err?.response?.data?.detail ||
              "Unable to load orders."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      ignore = true;
    };
  }, []);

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

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        My Orders
      </Typography>

      {!orders.length ? (
        <Paper
          variant="outlined"
          sx={{ p: 4, borderRadius: 3, mt: 2 }}
        >
          <Typography variant="h6" gutterBottom>
            No orders yet
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            You haven’t placed any orders yet.
          </Typography>

          <Button
            component={RouterLink}
            to="/products"
            variant="contained"
            color="secondary"
          >
            Start Shopping
          </Button>
        </Paper>
      ) : (
        <Stack spacing={2.5} sx={{ mt: 3 }}>
          {orders.map((order) => (
            <Paper
              key={order.order_id}
              variant="outlined"
              sx={{
                p: 3,
                borderRadius: 3,
              }}
            >
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                    flexWrap: "wrap",
                  }}
                >
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      {order.order_number}
                    </Typography>

                    <Typography color="text.secondary">
                      Order ID: {order.order_id}
                    </Typography>
                  </Box>

                  <Stack
                    direction="row"
                    spacing={1}
                    flexWrap="wrap"
                  >
                    <Chip
                      label={order.status}
                      color={getStatusColor(order.status)}
                      size="small"
                    />
                    <Chip
                      label={`Payment: ${order.payment_status}`}
                      color={getPaymentStatusColor(
                        order.payment_status
                      )}
                      size="small"
                      variant="outlined"
                    />
                  </Stack>
                </Box>

                <Typography color="text.secondary">
                  {order.items.length} item
                  {order.items.length > 1 ? "s" : ""}
                </Typography>

                <Typography fontWeight={700}>
                  Total: {formatCurrency(order.grand_total)}
                </Typography>

                <Box>
                  <Button
                    component={RouterLink}
                    to={`/orders/${order.order_id}`}
                    variant="contained"
                    color="secondary"
                  >
                    View Details
                  </Button>
                </Box>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
}