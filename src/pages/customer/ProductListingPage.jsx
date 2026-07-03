import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import Box from "@mui/material/Box";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import ProductCard from "../../components/product/ProductCard";
import { productService } from "../../services/productService";

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("q") || "";

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCancelled = false;

    async function fetchProducts() {
      setIsLoading(true);
      setError("");
      try {
        // Product Service is expected to support an optional search param;
        // if it doesn't yet, this simply returns the full catalog and we
        // filter client-side below as a graceful fallback.
        const data = await productService.getProducts(
          searchTerm ? { search: searchTerm } : {}
        );
        if (!isCancelled) setProducts(data);
      } catch {
        if (!isCancelled) setError("Could not load products right now.");
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    fetchProducts();
    return () => {
      isCancelled = true;
    };
  }, [searchTerm]);

  const visibleProducts = searchTerm
    ? products.filter((p) =>
        `${p.name} ${p.brand} ${p.category}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      )
    : products;

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" gutterBottom>
        All products
      </Typography>

      <Box sx={{ mb: 4, maxWidth: 420 }}>
        <TextField
          fullWidth
          placeholder="Search by name, brand, or category"
          value={searchTerm}
          onChange={(e) => {
            const value = e.target.value;
            setSearchParams(value ? { q: value } : {});
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {isLoading && <LoadingState />}
      {!isLoading && error && <ErrorState message={error} />}

      {!isLoading && !error && visibleProducts.length === 0 && (
        <Typography color="text.secondary">
          No products match your search.
        </Typography>
      )}

      {!isLoading && !error && visibleProducts.length > 0 && (
        <Grid container spacing={3}>
          {visibleProducts.map((product) => (
            <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
