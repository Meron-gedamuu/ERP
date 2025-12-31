import { Box, Button, Divider, Typography, IconButton } from '@mui/material';
import Modal from '@mui/material/Modal';
import { useTheme } from '@mui/material/styles'
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import CloseIcon from '@mui/icons-material/Close'
import { useState } from 'react';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import Lightbox from "yet-another-react-lightbox";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Inline from "yet-another-react-lightbox/plugins/inline";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";

type image = {
    src: string
}
interface imagePreviewProps {
    open: boolean;
    itemName: string,
    itemCode: string,
    images: image[]
    onClose: () => void;

}

export default function ImagePreview(props: imagePreviewProps) {
    const { smallScreen } = useSmallScreen()
    const { open, onClose, itemName, itemCode, images } = props
    const theme = useTheme()
    const [imageIndex, setImageIndex] = useState(0)
    const handlePreviousClick = () => {
        if (imageIndex === 0) {
            return
        }
        setImageIndex(imageIndex - 1)
    }
    const handleNextClick = () => {
        if (imageIndex === images?.length - 1) {
            setImageIndex(0)
            return
        }
        setImageIndex(imageIndex + 1)
    }
    const slides = images?.map((image: any) => (
        {
            src: image.src
        }
    ))
    const [openLightBox, setOpenLightBox] = useState(true)
    return (
        <Modal
            open={open}
            onClose={onClose}
        >
            <Box
                sx={{
                    width: smallScreen ? '100%' : 900,
                    position: 'absolute' as 'absolute',
                    mt: 2,
                    top: '40%',
                    left: '50%',
                    height: 500,
                    transform: 'translate(-50%, -50%)',
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >

                <Box
                    sx={{
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between',
                        background: theme.palette.primary.main,
                        color: 'white',
                        p: 1
                    }}
                >
                    <Typography >
                        Item Pictures
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Typography >
                            {
                                `${itemCode}/${itemName}`
                            }
                        </Typography>
                        <IconButton
                            onClick={onClose}
                            sx={{ color: 'white' }}
                        >
                            <CloseIcon fontSize='small' />
                        </IconButton>
                    </Box>
                </Box>
                <Box
                    sx={{ height: '100%', m: 1 }}
                >
                    <Box
                        sx={{
                            height: '100%',
                            background: `url(${images?.at(imageIndex)?.src?.replace(/ /g, "%20")})`,
                            backgroundSize: 'contain',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'center',
                            cursor: 'pointer',
                        }}
                    />
                </Box>
                <Box
                    sx={{
                        display: 'flex', gap: 2,
                        alignItems: 'center',
                        alignSelf: 'center',
                    }}
                >
                    <Button
                        color='inherit'
                        variant='text'
                        size='small'
                        disabled={imageIndex === 0}
                        sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                        onClick={handlePreviousClick}
                    >
                        <ArrowBackIosIcon fontSize='small' />
                        <Typography>
                            Previous
                        </Typography>
                    </Button>
                    <Divider orientation='vertical' flexItem />
                    <Button
                        color='inherit'
                        variant='text'
                        size='small'
                        disabled={imageIndex === images?.length - 1}
                        onClick={handleNextClick}
                        sx={{ display: 'flex', alignItems: 'center', gap: .5 }}>
                        <Typography>Next</Typography>
                        <ArrowForwardIosIcon fontSize='small' />
                    </Button>
                </Box>
                {/* <Lightbox
        open={openLightBox}
        close={() => setOpenLightBox(false)}
        slides={slides}
        plugins={[Fullscreen, Slideshow, Thumbnails, Zoom]}
      /> */}
            </Box>
        </Modal>
    )
}