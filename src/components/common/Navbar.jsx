import { useState } from "react";
import {
  Link as RouterLink,
  useNavigate,
} from "react-router-dom";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Badge from "@mui/material/Badge";
import Stack from "@mui/material/Stack";

import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartCount } = useCart();

  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate("/");
  };

  return (
    <AppBar
      position="sticky"
      color="default"
      sx={{ bgcolor: "background.paper" }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2 }}>
          <Typography
            variant="h6"
            component={RouterLink}
            to="/"
            sx={{
              flexGrow: 1,
              textDecoration: "none",
              color: "primary.main",
              fontWeight: 700,
              letterSpacing: 0.2,
            }}
          >
            ShopEase
          </Typography>

          {!isAuthenticated && (
            <>
              <Button
                component={RouterLink}
                to="/login"
                color="inherit"
              >
                Login
              </Button>

              <Button
                component={RouterLink}
                to="/register"
                variant="contained"
                color="secondary"
              >
                Sign up
              </Button>
            </>
          )}

          {isAuthenticated && (
            <>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <IconButton
                  component={RouterLink}
                  to="/orders"
                  color="inherit"
                >
                  <ReceiptLongOutlinedIcon />
                </IconButton>

                <IconButton
                  component={RouterLink}
                  to="/cart"
                  color="inherit"
                >
                  <Badge
                    badgeContent={cartCount}
                    color="secondary"
                    max={99}
                  >
                    <ShoppingCartOutlinedIcon />
                  </Badge>
                </IconButton>
              </Stack>

              <Box>
                <IconButton
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                  size="small"
                >
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: "primary.main",
                    }}
                  >
                    {user?.email?.[0]?.toUpperCase() ?? "U"}
                  </Avatar>
                </IconButton>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                >
                  <MenuItem disabled>
                    {user?.email}
                  </MenuItem>

                  <MenuItem
                    component={RouterLink}
                    to="/cart"
                    onClick={() => setAnchorEl(null)}
                  >
                    My Cart
                  </MenuItem>

                  <MenuItem
                    component={RouterLink}
                    to="/orders"
                    onClick={() => setAnchorEl(null)}
                  >
                    My Orders
                  </MenuItem>

                  {user?.role === "admin" && (
                    <MenuItem
                      component={RouterLink}
                      to="/admin/products/new"
                      onClick={() => setAnchorEl(null)}
                    >
                      Create product
                    </MenuItem>
                  )}

                  <MenuItem onClick={handleLogout}>
                    Logout
                  </MenuItem>
                </Menu>
              </Box>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}