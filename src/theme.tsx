import { createTheme } from '@mui/material/styles';
export const theme = createTheme({
    palette: {
        primary: {
            main: '#239B56',}
    },
    components:{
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
        MuiSelect:{
            defaultProps:{
                size:'small'
            }
        },
        MuiTextField:{
            defaultProps:{
                size:'small',
                autoComplete:'off'
            },
            styleOverrides:{
                root:{
                    // width:200
                }
            }
        },
        MuiTooltip:{
            defaultProps:{
                arrow:true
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
        }
    }
})
