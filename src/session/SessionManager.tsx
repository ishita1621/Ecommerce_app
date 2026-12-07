import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import {
  logoutUser,
  refreshAccessToken,
} from '../services/auth'

const INACTIVITY_TIME = 60 * 1000
const WARNING_TIME = 150 * 1000
const ACCESS_TOKEN_TIME = 180 * 1000

export function SessionManager() {
  const {
    customer,
    accessToken,
    setAccessToken,
    logout,
  } = useApp()

  const [showWarning, setShowWarning] = useState(false)

  const inactivityTimer = useRef<number | null>(null)
  const warningTimer = useRef<number | null>(null)
  const expiryTimer = useRef<number | null>(null)

  // -----------------------------
  // Clear all timers
  // -----------------------------

  function clearTimers() {
    if (inactivityTimer.current !== null) {
      window.clearTimeout(inactivityTimer.current)
      inactivityTimer.current = null
    }

    if (warningTimer.current !== null) {
      window.clearTimeout(warningTimer.current)
      warningTimer.current = null
    }

    if (expiryTimer.current !== null) {
      window.clearTimeout(expiryTimer.current)
      expiryTimer.current = null
    }
  }

  // -----------------------------
  // Logout
  // -----------------------------

  async function handleLogout() {
    clearTimers()
    setShowWarning(false)

    try {
      await logoutUser()
    } catch (error) {
      console.error('Logout request failed:', error)
    }

    logout()
  }

  // -----------------------------
  // Start inactivity timer
  // -----------------------------

  function resetInactivityTimer() {
    if (inactivityTimer.current !== null) {
      window.clearTimeout(inactivityTimer.current)
    }

    inactivityTimer.current = window.setTimeout(() => {
      handleLogout()
    }, INACTIVITY_TIME)
  }

  // -----------------------------
  // Start token timers
  // -----------------------------

  function startTokenTimers() {
    if (warningTimer.current !== null) {
      window.clearTimeout(warningTimer.current)
    }

    if (expiryTimer.current !== null) {
      window.clearTimeout(expiryTimer.current)
    }

    // Warning after 2.5 minutes
    warningTimer.current = window.setTimeout(() => {
      setShowWarning(true)
    }, WARNING_TIME)

    // Logout after 3 minutes
    expiryTimer.current = window.setTimeout(() => {
      handleLogout()
    }, ACCESS_TOKEN_TIME)
  }

  // -----------------------------
  // User activity
  // -----------------------------

  function handleUserActivity() {
    if (!customer || !accessToken) {
      return
    }

    // User interacted, so restart ONLY
    // the 1-minute inactivity timer.
    resetInactivityTimer()
  }

  // -----------------------------
  // Continue session
  // -----------------------------

  async function handleContinue() {
    try {
      const newAccessToken =
        await refreshAccessToken()

      setAccessToken(newAccessToken)

      setShowWarning(false)

      // New access token = new 3-minute lifetime
      startTokenTimers()

      // User just interacted
      resetInactivityTimer()
    } catch (error) {
      console.error(
        'Could not refresh access token:',
        error,
      )

      await handleLogout()
    }
  }

  // -----------------------------
  // Start session
  // -----------------------------

  useEffect(() => {
    if (!customer || !accessToken) {
      clearTimers()
      setShowWarning(false)
      return
    }

    // Start inactivity countdown
    resetInactivityTimer()

    // Start 3-minute access-token countdown
    startTokenTimers()

    const events = [
      'mousemove',
      'mousedown',
      'keydown',
      'scroll',
      'touchstart',
    ]

    events.forEach((event) => {
      window.addEventListener(
        event,
        handleUserActivity,
      )
    })

    return () => {
      clearTimers()

      events.forEach((event) => {
        window.removeEventListener(
          event,
          handleUserActivity,
        )
      })
    }
  }, [customer, accessToken])

  // -----------------------------
  // No warning
  // -----------------------------

  if (!showWarning) {
    return null
  }

  // -----------------------------
  // Warning popup
  // -----------------------------

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '12px',
          width: '90%',
          maxWidth: '420px',
          textAlign: 'center',
        }}
      >
        <h2>Session Expiring</h2>

        <p>
          The session is going to expire in
          next 30sec. Do you want to continue
          the session?
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            marginTop: '20px',
          }}
        >
          <button onClick={handleContinue}>
            Yes
          </button>

          <button onClick={handleLogout}>
            No
          </button>
        </div>
      </div>
    </div>
  )
}