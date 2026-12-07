import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from './Footer'
import { Header } from './Header'

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])
  return null
}

export function StoreLayout() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main className="page-main"><Outlet /></main>
      <Footer />
    </>
  )
}
