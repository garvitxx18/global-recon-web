import { Outlet } from 'react-router-dom'
import { ErrorBoundary } from './error-boundary'

/**
 * COMPANY: wrap with the existing DWS Header / Nav / MainView.
 * This local stand-in renders only the page so Global Recon keeps its original workspace chrome.
 */
export function Main() {
  return (
    <ErrorBoundary>
      <Outlet />
    </ErrorBoundary>
  )
}
