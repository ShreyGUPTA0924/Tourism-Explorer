import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ThemeModeProvider } from '../theme/ThemeModeContext'
import { ResultsProvider } from './ResultsContext'
import ResultsPage from './ResultsPage'
import DetailPage from './DetailPage'

// withHD (see @hyperdart/frontend) already wraps this component in a
// single BrowserRouter -- these Routes render inside its wildcard Route,
// so this must not mount a second BrowserRouter of its own.
export default function TourismExplorerApp(props) {
  const { searchData, messageHandlers } = props

  useEffect(() => {
    // Tells the hyperDart sandbox/host we've rendered -- without this it
    // shows a "component did not signal componentLoaded" warning.
    messageHandlers?.componentLoaded?.()
  }, [])

  return (
    <ThemeModeProvider>
      <ResultsProvider searchData={searchData}>
        <Routes>
          <Route path="/" element={<ResultsPage />} />
          <Route path="/details/:id" element={<DetailPage />} />
        </Routes>
      </ResultsProvider>
    </ThemeModeProvider>
  )
}
