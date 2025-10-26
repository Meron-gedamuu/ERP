import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { PaletteMode } from '@mui/material';

interface ThemeContextType {
  mode: PaletteMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useThemeMode = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within a ThemeContextProvider');
  }
  return context;
};

interface ThemeContextProviderProps {
  children: React.ReactNode;
}

export const ThemeContextProvider: React.FC<ThemeContextProviderProps> = ({ children }) => {
  // Get initial theme from localStorage or default to 'light'
  const [mode, setMode] = useState<PaletteMode>(() => {
    const savedMode = localStorage.getItem('themeMode');
    return (savedMode as PaletteMode) || 'light';
  });

  // Save theme preference to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  // Create theme based on current mode
  const theme = createTheme({
    palette: {
      mode,
      primary: {
        main: '#239B56',
      },
      ...(mode === 'dark' && {
        background: {
          default: '#121212',
          paper: '#1e1e1e',
        },
        text: {
          primary: '#ffffff',
          secondary: '#b3b3b3',
        },
      }),
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '::-webkit-scrollbar': {
            width: '8px',
          },
          '::-webkit-scrollbar-track': {
            background: mode === 'dark' ? '#2b2b2b' : '#f1f1f1',
          },
          '::-webkit-scrollbar-thumb': {
            background: mode === 'dark' ? '#6b6b6b' : '#888',
          },
          '::-webkit-scrollbar-thumb:hover': {
            background: mode === 'dark' ? '#959595' : '#555',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            borderBottom: mode === 'dark' ? '1px solid #333' : '1px solid #EEEEEE',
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
            backgroundColor: mode === 'dark' ? '#1e1e1e' : 'white'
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
              backgroundColor: mode === 'dark' ? '#1e1e1e' : 'white',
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
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            ...(mode === 'dark' && {
              backgroundImage: 'none',
            }),
          },
        },
      },
    }
  });

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};