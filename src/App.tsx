import { useEffect, useState } from 'react'
import { parseRoute, type Route } from './lib/route'
import { isDemo } from './services/api'
import { DemoBanner } from './components/DemoBanner'
import { HomePage } from './pages/HomePage'
import { InboxPage } from './pages/InboxPage'
import { RecipientLoginPage } from './pages/RecipientLoginPage'

function renderRoute(route: Route) {
  switch (route.name) {
    case 'home':
      return (
        <HomePage
          key={route.token ?? 'home'}
          token={route.token}
          rawToken={route.rawToken}
        />
      )
    case 'login':
      return <RecipientLoginPage />
    case 'inbox':
      return <InboxPage />
    case 'unknown':
      return <HomePage key="unknown" token={null} rawToken={null} />
  }
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRoute(window.location.hash))
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return (
    <>
      {renderRoute(route)}
      {isDemo && <DemoBanner />}
    </>
  )
}
