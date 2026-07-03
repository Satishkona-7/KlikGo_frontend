import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { productService } from "../../services/productService";

export default function UpdateProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    let isCancelled = false;
    async function fetchProduct() {
      setIsLoading(true);
      setLoadError("");
      try {
        const product = await productService.getProductById(id);
        if (!isCancelled) reset(product);
      } catch {
        if (!isCancelled) setLoadError("Could not load this product.");
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }
    fetchProduct();
    return () => {
      isCancelled = true;
    };
  }, [id, reset]);

  const onSubmit = async (values) => {
    setServerError("");
    setIsSubmitting(true);
    try {
      await productService.updateProduct(id, {
        ...values,
        price: Number(values.price),
      });
      navigate(`/products/${id}`);
    } catch (err) {
      setServerError(
        err.response?.data?.detail || "Could not update the product."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Soft-delete this product?")) return;
    try {
      await productService.deleteProduct(id);
      navigate("/products");
    } catch {
      setServerError("Could not delete the product.");
    }
  };

  if (isLoading) return <LoadingState minHeight="60vh" />;
  if (loadError) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <ErrorState message={loadError} />
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper variant="outlined" sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Update product
        </Typography>

        {serverError && <ErrorState message={serverError} />}

        <Stack
          component="form"
          spacing={2.5}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <TextField
            label="Name"
            fullWidth
            {...register("name", { required: "Name is required" })}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
          <TextField
            label="Description"
            fullWidth
            multiline
            minRows={3}
            {...register("description")}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 6 }}>
              <TextField label="Brand" fullWidth {...register("brand")} />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField label="Category" fullWidth {...register("category")} />
            </Grid>
          </Grid>
          <TextField
            label="Price"
            type="number"
            fullWidth
            inputProps={{ min: 0, step: "0.01" }}
            {...register("price", {
              required: "Price is required",
              min: { value: 0, message: "Price must be positive" },
            })}
            error={Boolean(errors.price)}
            helperText={errors.price?.message}
          />
          <TextField label="Image URL" fullWidth {...register("image_url")} />

          <Stack direction="row" spacing={2}>
            <Button
              type="submit"
              variant="contained"
              color="secondary"
              size="large"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
            <Button
              type="button"
              variant="outlined"
              color="error"
              size="large"
              onClick={handleDelete}
            >
              Delete product
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Container>
  );
}
