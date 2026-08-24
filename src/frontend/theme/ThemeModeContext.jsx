import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material'
import { lightPalette, darkPalette } from './palette'

const STORAGE_KEY = 'tourism-explorer-theme-mode'
const ThemeModeContext = createContext(null)

function getSystemPreference() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getInitialMode() {
  if (typeof window === 'undefined') return 'light'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : getSystemPreference()
}

export function ThemeModeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode)
  const [hasManualPreference, setHasManualPreference] = useState(
    () => typeof window !== 'undefined' && !!window.localStorage.getItem(STORAGE_KEY)
  )

  // Track the OS-level preference live, but only until the user makes an
  // explicit choice -- after that, their toggle wins and we stop following
  // system changes.
  useEffect(() => {
    if (hasManualPreference || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => setMode(e.matches ? 'dark' : 'light')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [hasManualPreference])

  const toggleMode = () => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light'
      window.localStorage.setItem(STORAGE_KEY, next)
      setHasManualPreference(true)
      return next
    })
  }

  const theme = useMemo(
    () =>
      createTheme({
        palette: mode === 'dark' ? darkPalette : lightPalette,
        shape: { borderRadius: 12 },
        typography: {
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif',
          h1: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.01em' },
          h2: { fontSize: '1.375rem', fontWeight: 700, letterSpacing: '-0.01em' },
          h3: { fontSize: '1.125rem', fontWeight: 600 },
          body1: { fontSize: '0.9375rem' },
          body2: { fontSize: '0.8125rem' },
          caption: { fontSize: '0.75rem' },
          button: { textTransform: 'none', fontWeight: 600 },
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: ({ theme: t }) => ({
                transition: 'transform 160ms ease, box-shadow 160ms ease',
                boxShadow:
                  t.palette.mode === 'dark'
                    ? '0 1px 2px rgba(0,0,0,0.4)'
                    : '0 1px 2px rgba(15,23,25,0.06)',
              }),
            },
          },
        },
      }),
    [mode]
  )

  return (
    <ThemeModeContext.Provider value={{ mode, toggleMode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}

export function useThemeMode() {
  const ctx = useContext(ThemeModeContext)
  if (!ctx) throw new Error('useThemeMode must be used within ThemeModeProvider')
  return ctx
}
