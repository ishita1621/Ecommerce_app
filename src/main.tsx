import React from 'react'
import ReactDOM from 'react-dom/client'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AppProvider } from './context/AppContext'
import './styles.css'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#28352d', contrastText: '#ffffff' },
    secondary: { main: '#bc684b' },
    background: { default: '#f8f7f4', paper: '#ffffff' },
    text: { primary: '#282923', secondary: '#77776e' },
    success: { main: '#55715c' },
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 3 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 2, padding: '12px 20px', boxShadow: 'none' },
        contained: { boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
      },
    },
    MuiTextField: { defaultProps: { variant: 'outlined' } },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
