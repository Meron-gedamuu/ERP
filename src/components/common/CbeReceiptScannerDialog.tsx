import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Stack,
  Box,
  Tabs,
  Tab,
  Typography,
  Alert,
  CircularProgress,
  useTheme,
  styled,
  keyframes,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import VideocamIcon from '@mui/icons-material/Videocam';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RefreshIcon from '@mui/icons-material/Refresh';
import jsQR from 'jsqr';

// Animation for the scanning line in camera mode
const scanAnimation = keyframes`
  0% { top: 0%; }
  50% { top: 100%; }
  100% { top: 0%; }
`;

const PulsingScanLine = styled('div')({
  position: 'absolute',
  left: 0,
  right: 0,
  height: '3px',
  background: 'linear-gradient(90deg, rgba(30, 144, 255, 0) 0%, #1e90ff 50%, rgba(30, 144, 255, 0) 100%)',
  boxShadow: '0 0 10px #1e90ff, 0 0 20px #1e90ff',
  animation: `${scanAnimation} 2.5s ease-in-out infinite`,
  zIndex: 10,
});

const ScannerOverlay = styled('div')({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  border: '2px solid rgba(255, 255, 255, 0.2)',
  borderRadius: '8px',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 5,
});

const TargetFrame = styled('div')({
  width: '240px',
  height: '240px',
  border: '2px dashed #1e90ff',
  borderRadius: '16px',
  position: 'relative',
  boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
});

interface CbeReceiptScannerDialogProps {
  open: boolean;
  onClose: () => void;
}

export const CbeReceiptScannerDialog: React.FC<CbeReceiptScannerDialogProps> = ({ open, onClose }) => {
  const theme = useTheme();
  const [tabIndex, setTabIndex] = React.useState(0);
  
  // Upload Mode States
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [uploadLoading, setUploadLoading] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);

  // Camera Mode States
  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraLoading, setCameraLoading] = React.useState(false);

  // Shared Result States
  const [scanResult, setScanResult] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Refs for camera handling
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const requestRef = React.useRef<number | null>(null);

  // Clean up references and stop camera
  const stopCamera = React.useCallback(() => {
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setCameraLoading(false);
  }, []);

  // Play successful scan sound
  const playSuccessSound = React.useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(audioContext.destination);

      const now = audioContext.currentTime;
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

      osc.frequency.setValueAtTime(1174.66, now + 0.15);
      gain.gain.setValueAtTime(0.2, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch (err) {
      console.warn('Audio feedback failed or not supported:', err);
    }
  }, []);

  // Scan Success Handler
  const handleScanSuccess = React.useCallback((resultUrl: string) => {
    playSuccessSound();
    setScanResult(resultUrl);
    stopCamera();

    if (resultUrl.startsWith('http://') || resultUrl.startsWith('https://')) {
      window.open(resultUrl, '_blank', 'noopener,noreferrer');
    } else {
      setError(`QR Code scanned successfully, but the content is not a web link: "${resultUrl}"`);
    }
  }, [playSuccessSound, stopCamera]);

  // Video frame scan loop
  const scanVideoFrame = React.useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !cameraActive) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    if (ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });
      
      if (code && code.data) {
        handleScanSuccess(code.data);
        return;
      }
    }
    
    requestRef.current = requestAnimationFrame(scanVideoFrame);
  }, [cameraActive, handleScanSuccess]);

  // Start Camera Feed
  const startCamera = async () => {
    setError(null);
    setScanResult(null);
    setCameraLoading(true);
    
    try {
      const constraints = {
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
      }
      
      setCameraActive(true);
      setCameraLoading(false);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setError('Could not access camera. Please check permissions or try uploading an image instead.');
      setCameraLoading(false);
    }
  };

  // React hook to handle camera animation loop
  React.useEffect(() => {
    if (cameraActive) {
      requestRef.current = requestAnimationFrame(scanVideoFrame);
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [cameraActive, scanVideoFrame]);

  // Tab switch handler
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue);
    setError(null);
    setScanResult(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    stopCamera();
  };

  // Image Selection Handler
  const handleImageFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid receipt image file.');
      return;
    }

    setError(null);
    setSelectedFile(file);
    
    // Revoke old URL if it exists
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
  };

  // Scan selected image file on button click
  const scanSelectedImage = () => {
    if (!selectedFile) return;

    setUploadLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Canvas initialization failed.');
          setUploadLoading(false);
          return;
        }

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        try {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);

          if (code && code.data) {
            handleScanSuccess(code.data);
          } else {
            setError(
              'No QR code could be detected in this receipt image. Please ensure the QR code is fully visible, well-lit, and not cropped.'
            );
          }
        } catch (err) {
          setError('Decoding QR code failed. Please check file format.');
        } finally {
          setUploadLoading(false);
        }
      };
      img.onerror = () => {
        setError('Error loading the receipt image.');
        setUploadLoading(false);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setError('Failed to read the image file.');
      setUploadLoading(false);
    };
    reader.readAsDataURL(selectedFile);
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Clear dialog state
  const handleDialogClose = () => {
    stopCamera();
    setTabIndex(0);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    setScanResult(null);
    setError(null);
    onClose();
  };

  // Reset to scan another
  const handleReset = () => {
    setScanResult(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    if (tabIndex === 1) {
      startCamera();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleDialogClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: '16px',
          backgroundImage: 'none',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        },
      }}
    >
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight="bold">
          Scan CBE Bank Receipt
        </Typography>
        <IconButton aria-label="close" onClick={handleDialogClose} sx={{ color: theme.palette.grey[500] }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2, minHeight: '300px' }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {scanResult ? (
          // SUCCESS PANEL
          <Box
            sx={{
              p: 3,
              width: '100%',
              borderRadius: '12px',
              bgcolor: 'rgba(76, 175, 80, 0.1)',
              border: '1px solid rgba(76, 175, 80, 0.3)',
              textAlign: 'center',
            }}
          >
            <CheckCircleIcon color="success" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="subtitle1" fontWeight="bold" color="success.main" gutterBottom>
              QR Code Successfully Scanned!
            </Typography>
            <Typography variant="body2" sx={{ wordBreak: 'break-all', mb: 2, color: 'text.secondary' }}>
              {scanResult}
            </Typography>
            <Stack direction="row" spacing={1} justifyContent="center">
              {scanResult.startsWith('http') && (
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<OpenInNewIcon />}
                  href={scanResult}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Link Again
                </Button>
              )}
              <Button variant="outlined" color="primary" onClick={handleReset}>
                Scan Another Receipt
              </Button>
            </Stack>
          </Box>
        ) : (
          // SCANNING MODE (TABS)
          <>
            <Tabs value={tabIndex} onChange={handleTabChange} variant="fullWidth" sx={{ mb: 2 }}>
              <Tab icon={<CloudUploadIcon />} label="Upload Image" />
              <Tab icon={<VideocamIcon />} label="Use Camera" />
            </Tabs>

            {/* Tab 0: Upload Image */}
            {tabIndex === 0 && (
              <Stack spacing={2} alignItems="center">
                <Box
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  sx={{
                    width: '100%',
                    height: '240px',
                    border: '2px dashed',
                    borderColor: dragOver ? 'primary.main' : 'divider',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: dragOver ? 'action.hover' : 'background.paper',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'action.hover',
                    },
                  }}
                  onClick={() => document.getElementById('receipt-file-input')?.click()}
                >
                  <input
                    type="file"
                    id="receipt-file-input"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleImageFileSelect(e.target.files[0]);
                      }
                    }}
                  />

                  {uploadLoading ? (
                    <Stack spacing={2} alignItems="center">
                      <CircularProgress size={40} />
                      <Typography variant="body2" color="text.secondary">
                        Scanning receipt and decoding QR code...
                      </Typography>
                    </Stack>
                  ) : previewUrl ? (
                    <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
                      <Box
                        component="img"
                        src={previewUrl}
                        alt="Receipt Preview"
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          p: 1,
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          bgcolor: 'rgba(0,0,0,0.6)',
                          color: 'white',
                          px: 1.5,
                          py: 0.5,
                          borderRadius: '4px',
                        }}
                      >
                        <Typography variant="caption">Click or drop to replace image</Typography>
                      </Box>
                    </Box>
                  ) : (
                    <Stack spacing={1.5} alignItems="center" sx={{ px: 3, textAlign: 'center' }}>
                      <CloudUploadIcon sx={{ fontSize: 52, color: 'text.secondary' }} />
                      <Typography variant="subtitle1" fontWeight="medium">
                        Drag & Drop Bank Receipt Here
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        or click to browse from your computer / capture a photo
                      </Typography>
                    </Stack>
                  )}
                </Box>

                {previewUrl && !uploadLoading && (
                  <Stack direction="row" spacing={2} sx={{ width: '100%' }}>
                    <Button
                      variant="contained"
                      color="primary"
                      fullWidth
                      onClick={scanSelectedImage}
                      startIcon={<CheckCircleIcon />}
                    >
                      Scan Receipt QR Code
                    </Button>
                    <Button
                      variant="outlined"
                      color="secondary"
                      onClick={handleReset}
                      startIcon={<RefreshIcon />}
                    >
                      Clear
                    </Button>
                  </Stack>
                )}
              </Stack>
            )}

            {/* Tab 1: Live Camera Scan */}
            {tabIndex === 1 && (
              <Stack spacing={2} alignItems="center">
                {cameraActive ? (
                  <Box
                    sx={{
                      width: '100%',
                      height: '320px',
                      bgcolor: 'black',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      position: 'relative',
                      boxShadow: theme.shadows[4],
                    }}
                  >
                    <video
                      ref={videoRef}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    
                    <PulsingScanLine />
                    
                    <ScannerOverlay>
                      <TargetFrame />
                    </ScannerOverlay>
                    
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 12,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        bgcolor: 'rgba(0, 0, 0, 0.7)',
                        px: 2,
                        py: 0.5,
                        borderRadius: '20px',
                        zIndex: 15,
                      }}
                    >
                      <Typography variant="caption" color="white" fontWeight="medium">
                        Align the receipt QR code in the target area
                      </Typography>
                    </Box>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      width: '100%',
                      height: '240px',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'background.paper',
                      p: 3,
                      textAlign: 'center',
                    }}
                  >
                    {cameraLoading ? (
                      <Stack spacing={2} alignItems="center">
                        <CircularProgress size={40} />
                        <Typography variant="body2" color="text.secondary">
                          Accessing device camera...
                        </Typography>
                      </Stack>
                    ) : (
                      <Stack spacing={2} alignItems="center">
                        <VideocamIcon sx={{ fontSize: 52, color: 'text.secondary' }} />
                        <Typography variant="subtitle1" fontWeight="medium">
                          Use Device Camera to Scan
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ maxWidth: '80%', mb: 1 }}>
                          Grant camera permissions to scan your paper CBE bank receipts in real-time.
                        </Typography>
                        <Button variant="contained" color="primary" onClick={startCamera}>
                          Start Camera Scan
                        </Button>
                      </Stack>
                    )}
                  </Box>
                )}
                
                {cameraActive && (
                  <Button variant="outlined" color="error" onClick={stopCamera}>
                    Stop Camera Feed
                  </Button>
                )}
              </Stack>
            )}

            {/* Hidden Canvas for QR decoding */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleDialogClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};
