import { useEffect, useState } from "react";
import {
  useParams,
  Link as RouterLink,
  useNavigate,
} from "react-router-dom";

import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";

import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { productService } from "../../services/productService";
import { useCart } from "../../hooks/useCart";
import { useAuth } from "../../hooks/useAuth";

const FALLBACK_IMAGE =
  "https://placehold.co/600x600/FAF7F2/1F2A44?text=No+Image";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAddingToCart, setIsAddingToCart] =
    useState(false);

  useEffect(() => {
    let isCancelled = false;

    async function fetchProduct() {
      setIsLoading(true);
      setError("");

      try {
        const data = await productService.getProductById(id);

        if (!isCancelled) {
          setProduct(data);
        }
      } catch {
        if (!isCancelled) {
          setError("Product not found.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setIsAddingToCart(true);

      await addToCart({
        product_id: product.id,
        quantity: 1,
      });

      navigate("/cart");
    } finally {
      setIsAddingToCart(false);
    }
  };

  if (isLoading) {
    return <LoadingState minHeight="60vh" />;
  }

  if (error || !product) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <ErrorState
          message={error || "Product not found."}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link
          component={RouterLink}
          to="/products"
          underline="hover"
          color="inherit"
        >
          Products
        </Link>

        <Typography color="text.primary">
          {product.name}
        </Typography>
      </Breadcrumbs>

      <Grid container spacing={5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Box
            component="img"
            src={product.image_url || FALLBACK_IMAGE}
            alt={product.name}
            sx={{
              width: "100%",
              aspectRatio: "1 / 1",
              objectFit: "cover",
              borderRadius: 3,
              bgcolor: "#F5F5F5",
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Typography
            variant="overline"
            color="text.secondary"
          >
            {product.brand}
          </Typography>

          <Typography
            variant="h3"
            fontWeight={700}
            gutterBottom
          >
            {product.name}
          </Typography>

          <Chip
            label={product.category}
            size="small"
            sx={{ mb: 3 }}
          />

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ mb: 1 }}
          >
            <ArrowDownwardIcon
              fontSize="small"
              sx={{
                color: "success.main",
              }}
            />

            <Typography
              variant="h6"
              sx={{
                color: "success.main",
                fontWeight: 700,
              }}
            >
              {product.discount_percentage}% OFF
            </Typography>

            <Typography
              variant="h5"
              sx={{
                textDecoration: "line-through",
                color: "text.secondary",
              }}
            >
              ₹{product.mrp.toLocaleString()}
            </Typography>
          </Stack>

          <Typography
            variant="h3"
            fontWeight={700}
            color="primary.main"
            sx={{ mb: 3 }}
          >
            ₹{product.selling_price.toLocaleString()}
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 5 }}
          >
            {product.description ||
              "No description available."}
          </Typography>

          <Button
            variant="contained"
            size="large"
            color="secondary"
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            sx={{
              px: 5,
              py: 1.5,
            }}
          >
            {isAddingToCart
              ? "Adding..."
              : "Add to Cart"}
          </Button>
        </Grid>
      </Grid>
    </Container>
  );
}