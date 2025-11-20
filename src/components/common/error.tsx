import { Box, Button, Collapse, Divider, Paper, Stack, Typography } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import ReportGmailerrorredIcon from "@mui/icons-material/ReportGmailerrorred";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import * as React from "react";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router-dom";

export default function Error() {
  const error = useRouteError() as any;
  const navigate = useNavigate();
  const [showDetails, setShowDetails] = React.useState(false);

  const isRrdError = isRouteErrorResponse(error);
  const status = isRrdError ? error.status : error?.status;
  const statusText = isRrdError ? error.statusText : error?.statusText;
  const message = error?.message || error?.data || statusText || "Unexpected error";

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#f8fafc", p: 2 }}>
      <Paper elevation={1} sx={{ maxWidth: 720, width: "100%", p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={1} alignItems="center">
            <ReportGmailerrorredIcon color="error" />
            <Typography variant="h5" fontWeight={700}>Something went wrong</Typography>
          </Stack>

          <Typography variant="body1" color="text.secondary">
            Sorry, an unexpected error has occurred. You can try going back, reloading the page, or returning to the home screen.
          </Typography>

          <Box sx={{ bgcolor: "#fff5f5", border: "1px solid #ffdada", p: 2, borderRadius: 1 }}>
            <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} spacing={1} justifyContent="space-between">
              <Stack direction="row" spacing={1} alignItems="center">
                {status && (
                  <Typography variant="body2" sx={{ fontWeight: 700, color: "error.main" }}>
                    {status}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ color: "error.main" }}>
                  {String(message)}
                </Typography>
              </Stack>
              <Button
                size="small"
                color="error"
                endIcon={showDetails ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                onClick={() => setShowDetails((s) => !s)}
              >
                {showDetails ? "Hide details" : "Show details"}
              </Button>
            </Stack>
            <Collapse in={showDetails} unmountOnExit>
              <Divider sx={{ my: 1 }} />
              <Box component="pre" sx={{ m: 0, p: 1, bgcolor: "#fff", borderRadius: 1, overflow: "auto", maxHeight: 260, fontSize: 12 }}>
                {safeStringify(error)}
              </Box>
            </Collapse>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="contained" color="primary" startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
              Go Back
            </Button>
            <Button variant="outlined" color="primary" startIcon={<HomeIcon />} onClick={() => navigate("/")}> 
              Home
            </Button>
            <Button variant="text" color="inherit" startIcon={<RefreshIcon />} onClick={() => window.location.reload()}>
              Reload
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}

function safeStringify(value: unknown) {
  try {
    return JSON.stringify(value, Object.getOwnPropertyNames(value || {}), 2);
  } catch {
    try {
      return JSON.stringify(serializeError(value), null, 2);
    } catch {
      return String(value);
    }
  }
}

function serializeError(err: any) {
  if (!err) return err;
  const plain: Record<string, any> = {};
  Object.getOwnPropertyNames(err).forEach((key) => {
    plain[key] = err[key];
  });
  return plain;
}