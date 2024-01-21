import { createTheme } from '@mui/material/styles';
export const theme = createTheme({
    palette: {
        primary: {
            main: '#2ca01c',}
    },
    components:{
        MuiCssBaseline: {
            styleOverrides: {
              body: {
                scrollbarColor: '#6b6b6b #2b2b2b',
                '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
                  backgroundColor: '#2b2b2b',
                  width:'8px',
                },
                '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
                  borderRadius: 8,
                  backgroundColor: '#6b6b6b',
                  minHeight: 24,
                  border: '3px solid #2b2b2b',
                },
                '&::-webkit-scrollbar-thumb:focus, & *::-webkit-scrollbar-thumb:focus': {
                  backgroundColor: '#959595',
                },
                '&::-webkit-scrollbar-thumb:active, & *::-webkit-scrollbar-thumb:active': {
                  backgroundColor: '#959595',
                },
              },
            },
          },
        MuiAppBar:{
            styleOverrides:{
                root:{
                    boxShadow:'none',
                    borderBottom:'1px solid #EEEEEE'
                }
            }
        },
        MuiButton:{
            defaultProps:{
                variant:'contained'
            },
            styleOverrides:{
                root:{
                    textTransform:'none',
                }
            }
        },
        MuiAutocomplete:{
            defaultProps:{
                size:'small',
                clearOnEscape:true,
            },
            styleOverrides:{
                root:{
                    // width:210,
                }
            }

        },
        MuiDrawer:{
        defaultProps:{
            hideBackdrop:true
        }
        },
        MuiSelect:{
            defaultProps:{
                size:'small'
            },
          styleOverrides:{
            root:{
                backgroundColor:'white'
            }
          }
        },
        MuiTextField:{
            defaultProps:{
                size:'small',
                autoComplete:'off'
            },
            styleOverrides:{
                root:{
                    '& .MuiOutlinedInput-root': {
                        backgroundColor:'white',
                       '&.Mui-focused fieldset': {
                         borderColor: '#239B56',
                         borderWidth:'thin',
                       },
                     },
                }
            }
        },
        MuiTooltip:{
            defaultProps:{
                arrow:false
            }
        },
        MuiTab:{
            styleOverrides:{
                root:{
                    textTransform:'none'
                }
            }
        },
        MuiSkeleton:{
            defaultProps:{
                animation:'wave'
            }
        },
        MuiCircularProgress:{
            defaultProps:{
                size:'1.5rem'
            }
        }
    }
})
