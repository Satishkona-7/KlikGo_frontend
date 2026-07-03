import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid";
import ErrorState from "../../components/common/ErrorState";
import { productService } from "../../services/productService";

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      description: "",
      brand: "",
      category: "",
      price: "",
      image_url: "",
    },
  });

  const onSubmit = async (values) => {
    setServerError("");
    setIsSubmitting(true);
    try {
      const product = await productService.createProduct({
        ...values,
        price: Number(values.price),
      });
      navigate(`/products/${product._id}`);
    } catch (err) {
      setServerError(
        err.response?.data?.detail || "Could not create the product."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper variant="outlined" sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Create product
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Admin-only. Fields match the Product Service schema.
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
              <TextField
                label="Brand"
                fullWidth
                {...register("brand", { required: "Brand is required" })}
                error={Boolean(errors.brand)}
                helperText={errors.brand?.message}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                label="Category"
                fullWidth
                {...register("category", { required: "Category is required" })}
                error={Boolean(errors.category)}
                helperText={errors.category?.message}
              />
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
          <TextField
            label="Image URL"
            fullWidth
            {...register("image_url")}
          />
          <Button
            type="submit"
            variant="contained"
            color="secondary"
            size="large"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating..." : "Create product"}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
