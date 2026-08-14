import { createTheme } from '@mui/material/styles';

// Static theme configuration. 
// Note: Dynamic branding colors (Primary, Secondary, Text) are loaded asynchronously 
// and applied via the ThemeContextProvider in src/contexts/ThemeContext.tsx.
export const theme = createTheme({
    palette: {
        primary: {
            main: '#000000',
            contrastText: '#FFFF00'
        }
    },
    components: {
        MuiCssBaseline: {
            // styleOverrides: {
            //   body: {
            //     scrollbarColor: '#6b6b6b #2b2b2b',
            //     '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
            //       backgroundColor: '#2b2b2b',
            //       width:'8px',
            //     },
            //     '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
            //       borderRadius: 8,
            //       backgroundColor: '#6b6b6b',
            //       minHeight: 24,
            //       border: '3px solid #2b2b2b',
            //     },
            //     '&::-webkit-scrollbar-thumb:focus, & *::-webkit-scrollbar-thumb:focus': {
            //       backgroundColor: '#959595',
            //     },
            //     '&::-webkit-scrollbar-thumb:active, & *::-webkit-scrollbar-thumb:active': {
            //       backgroundColor: '#959595',
            //     },
            //   },
            // },
            styleOverrides: {
                '::-webkit-scrollbar': {
                    width: '8px',
                },
                '::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                    //   borderRadius: '10px',
                },
                '::-webkit-scrollbar-thumb': {
                    background: '#888',
                    //   borderRadius: '10px',
                },
                '::-webkit-scrollbar-thumb:hover': {
                    background: '#555',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    boxShadow: 'none',
                    borderBottom: '1px solid #EEEEEE'
                }
            }
        },
        MuiButton: {
            defaultProps: {
                variant: 'contained'
            },
            styleOverrides: {
                root: {
                    textTransform: 'none',
                }
            }
        },
        MuiAutocomplete: {
            defaultProps: {
                size: 'small',
                clearOnEscape: true,
            },
            styleOverrides: {
                root: {
                    // '& .MuiInputBase-root':{

                    // }
                }
            }

        },
        MuiDrawer: {
            defaultProps: {
                hideBackdrop: false
            }
        },
        MuiSelect: {
            defaultProps: {
                size: 'small'
            },
            styleOverrides: {
                root: {
                    backgroundColor: 'white'
                }
            }
        },
        MuiTextField: {
            defaultProps: {
                size: 'small',
                autoComplete: 'off'
            },
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        backgroundColor: 'white',
                        '&.Mui-focused fieldset': {
                            borderColor: '#239B56',
                            borderWidth: 'thin',
                        },
                    },
                }
            }
        },
        MuiTooltip: {
            defaultProps: {
                arrow: false
            }
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    textTransform: 'none'
                }
            }
        },
        MuiSkeleton: {
            defaultProps: {
                animation: 'wave'
            }
        },
        MuiCircularProgress: {
            defaultProps: {
                size: '1.5rem'
            }
        }
    }
})
