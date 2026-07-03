import { Link as RouterLink, useNavigate } from "react-router-dom";

import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardMedia from "@mui/material/CardMedia";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";

import { useCart } from "../../hooks/useCart";
import { useAuth } from "../../hooks/useAuth";

const FALLBACK_IMAGE =
  "https://placehold.co/400x400/FAF7F2/1F2A44?text=No+Image";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const handleAddToCart = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    await addToCart({
      product_id: product.id,
      quantity: 1,
    });
  };

  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderColor: "divider",
        transition: "0.2s",
        "&:hover": {
          boxShadow: 5,
          transform: "translateY(-3px)",
        },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/products/${product.id}`}
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
        }}
      >
        <CardMedia
          component="img"
          image={product.image_url || FALLBACK_IMAGE}
          alt={product.name}
          sx={{
            aspectRatio: "1 / 1",
            objectFit: "cover",
            bgcolor: "#F5F5F5",
          }}
        />

        <CardContent>
          <Typography
            variant="caption"
            color="text.secondary"
          >
            {product.brand}
          </Typography>

          <Typography
            variant="subtitle1"
            fontWeight={600}
            sx={{
              mt: 0.5,
              minHeight: 48,
            }}
          >
            {product.name}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ mt: 1 }}
          >
            <Typography
              variant="h6"
              color="primary.main"
              fontWeight={700}
            >
              ₹{product.selling_price}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                textDecoration: "line-through",
                color: "text.secondary",
              }}
            >
              ₹{product.mrp}
            </Typography>
          </Stack>

          <Box
            sx={{
              mt: 0.5,
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography
              variant="body2"
              color="success.main"
              fontWeight={700}
            >
              {product.discount_percentage}% OFF
            </Typography>

            <Chip
              label={product.category}
              size="small"
              variant="outlined"
            />
          </Box>
        </CardContent>
      </CardActionArea>

      <Box sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          color="secondary"
          onClick={handleAddToCart}
        >
          Add to Cart
        </Button>
      </Box>
    </Card>
  );
}