import { Box, CircularProgress, IconButton, Stack, Typography, useTheme } from "@mui/material";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { useDropzone } from "react-dropzone";
import { useMutation } from "@tanstack/react-query";
import uploadAttachment from "../../api/common/uploadAttachment";
import toast, { Toaster } from 'react-hot-toast'
import deleteAttachment from "../../api/common/deleteAttachment";
import { ImageType } from "./itemDetail";
interface ImageUploaderPops {
  selectedImages: { file: File | null, preview: string, key?: string, id: string }[];
  activeImage: ImageType | null;
  openImages: (acceptedImages: File[]) => void;
  removeImage: (index: string) => void;
  setActiveImage: (image: ImageType | null) => void;
  itemCode?: string
}
export default function ImageUploader(props: ImageUploaderPops) {
  const {
    selectedImages,
    activeImage,
    openImages,
    removeImage,
    setActiveImage,
    itemCode
  } = props
  const theme = useTheme();
  const [openLightbox, setOpenLightbox] = useState(false);
  const [index, setIndex] = useState(0);
  const imageUploadMutation = useMutation({
    mutationFn: uploadAttachment,
    mutationKey: ['upload_item_image'],
    onSuccess: () => {
      //  toast.success('Imgage uploaded successfully')
    },
    onError: (error) => {
      toast.error(`Image upload failed : ${error.message}`)
    },
  })
  const handleAttachmentUpload = (images: File[]) => {
    const formData = new FormData()
    if (itemCode) {
      formData.append('code', itemCode)
    }
    images?.forEach((file) => {
      formData.append('image', file)
    })
    imageUploadMutation.mutate(formData)

  }
  //preview images on Drop
  const onDrop = (acceptedFiles: File[]) => {
    openImages(acceptedFiles)
    if (itemCode) {
      handleAttachmentUpload(acceptedFiles)
    }
  };
  //image dropzone initialization
  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".gif", ".jpeg", ".jpg", ".svg"],
    },
    noClick: selectedImages?.length > 0,
    noKeyboard: selectedImages?.length > 0,
  })
  const deleteAttachmentMutation = useMutation({
    mutationFn: deleteAttachment,
    mutationKey: ['delete_attachment'],
    onSuccess: () => {
      if (activeImage) {
        removeImage(activeImage.id)
        setActiveImage(null)
      }
    },
    onError: (e) => {
      toast.error(e.message);
    },

  })
  return (
    <>
      <Stack
        spacing={1}
      >
        {
          (selectedImages?.length > 0 && activeImage) ?
            (
              <div
                style={{
                  height: 180,
                  width: 190,
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid black',
                  position: 'relative',
                  cursor: 'pointer'
                }}
                onClick={() => {
                  const currentIndex = selectedImages.findIndex(img => img.id === activeImage?.id);
                  setIndex(currentIndex >= 0 ? currentIndex : 0);
                  setOpenLightbox(true);
                }}
              >
                <img
                  src={activeImage?.preview}
                  width={'100%'}
                  height={100}
                  style={{ objectFit: 'contain', marginTop: '32px' }}
                />
                {
                  deleteAttachmentMutation.isPending ? (
                    <CircularProgress
                      size={20}
                      sx={{
                        position: 'absolute',
                        right: .5,
                        bottom: .5,
                        //  p:1,
                      }}
                    />
                  ) :
                    (
                      <IconButton
                        size='small'
                        sx={{
                          position: 'absolute',
                          right: .5,
                          bottom: .5,
                          p: 1,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!activeImage?.file || activeImage?.key) {
                            deleteAttachmentMutation.mutate({
                              code: itemCode!,
                              key: activeImage?.key || activeImage?.preview
                            });
                            return;
                          }
                          removeImage(activeImage.id)
                        }}
                      >
                        <DeleteIcon fontSize='small' sx={{ fontSize: '1rem' }} />
                      </IconButton>
                    )
                }

              </div>
            )
            :
            (
              <div
                {...getRootProps({ className: 'dropzone' })}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid black',
                  padding: '8px',
                  cursor: 'pointer',
                  height: 180,
                  width: 190
                }}>
                <div
                  style={{ alignSelf: 'center', marginTop: '32px' }}
                >
                  <input {...getInputProps()} />

                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                    }}
                  >
                    <img style={{ alignSelf: 'center' }} width={30} src="/fallbackPic.svg" />
                    <Stack>
                      <Typography variant='body2'>Drag Or Select Images</Typography>
                    </Stack>
                  </Box>
                </div>
              </div>
            )
        }
        {
          selectedImages?.length > 0 && (
            <Stack
              direction={'row'}
              sx={{ overflowX: 'auto' }}
              spacing={1}
              alignItems={'center'}
            >
              {
                selectedImages?.map((selecteImage, index) => (
                  <Box
                    sx={{
                      position: 'relative',
                      border: selecteImage.id === activeImage?.id ? `1px solid ${theme.palette.primary.main}` : '',
                      borderRadius: 1,
                      animation: imageUploadMutation.isPending && index === selectedImages?.length - 1 ? "spin 1s linear infinite" : "none",
                      p: .5,
                      cursor: "pointer",
                    }}
                    onClick={() => setActiveImage(selecteImage)}
                  >
                    <img src={selecteImage.preview} width={40} height={20} style={{ objectFit: 'contain' }} />
                  </Box>
                ))
              }
              <IconButton
                size='small'
                onClick={open}
              >
                <AddIcon />
              </IconButton>
            </Stack>
          )
        }
      </Stack>
      <Lightbox
        open={openLightbox}
        close={() => setOpenLightbox(false)}
        index={index}
        slides={selectedImages.map((img) => ({ src: img.preview }))}
        on={{
          view: ({ index }) => setIndex(index),
        }}
      />
      {/* <Toaster /> */}
    </>
  )
}