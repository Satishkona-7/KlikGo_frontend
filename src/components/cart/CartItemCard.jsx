import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";

import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";

const FALLBACK_IMAGE =
  "https://placehold.co/200x200/FAF7F2/1F2A44?text=No+Image";

export default function CartItemCard({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  isUpdating = false,
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 3,
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems={{ xs: "flex-start", sm: "center" }}
      >
        <Box
          component="img"
          src={item.product_image || FALLBACK_IMAGE}
          alt={item.product_name}
          sx={{
            width: 96,
            height: 96,
            borderRadius: 2,
            objectFit: "cover",
            bgcolor: "#F5F5F5",
            flexShrink: 0,
          }}
        />

        <Box sx={{ flexGrow: 1, width: "100%" }}>
          <Typography variant="h6" fontWeight={600}>
            {item.product_name}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            ₹{item.price.toLocaleString()} each
          </Typography>

          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ mt: 2, flexWrap: "wrap" }}
          >
            <IconButton
              size="small"
              onClick={onDecrease}
              disabled={isUpdating || item.quantity <= 1}
            >
              <RemoveIcon fontSize="small" />
            </IconButton>

            <Typography
              variant="body1"
              sx={{
                minWidth: 28,
                textAlign: "center",
                fontWeight: 600,
              }}
            >
              {item.quantity}
            </Typography>

            <IconButton
              size="small"
              onClick={onIncrease}
              disabled={isUpdating}
            >
              <AddIcon fontSize="small" />
            </IconButton>

            <Button
              color="error"
              startIcon={<DeleteIcon />}
              onClick={onRemove}
              disabled={isUpdating}
              sx={{ ml: { sm: 2 } }}
            >
              Remove
            </Button>
          </Stack>
        </Box>

        <Box
          sx={{
            minWidth: { xs: "100%", sm: 120 },
            textAlign: { xs: "left", sm: "right" },
          }}
        >
          <Typography variant="subtitle2" color="text.secondary">
            Total
          </Typography>

          <Typography
            variant="h6"
            color="primary.main"
            fontWeight={700}
          >
            ₹{item.total.toLocaleString()}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}