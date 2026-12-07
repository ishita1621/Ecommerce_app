import { ArrowForward, ArrowBack } from '@mui/icons-material'
import { Alert, Button, TextField } from '@mui/material'
import { useState, type FormEvent } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import { useApp } from '../context/AppContext'
import {
  loginUser,
  signupUser,
} from '../services/auth'

import type { AuthMode, Customer } from '../types'

function getRedirectPath(state: unknown): string | undefined {
  if (
    typeof state !== 'object' ||
    state === null ||
    !('from' in state)
  ) {
    return undefined
  }

  const source = state.from

  if (
    typeof source !== 'object' ||
    source === null ||
    !('pathname' in source)
  ) {
    return undefined
  }

  return typeof source.pathname === 'string'
    ? source.pathname
    : undefined
}

export function AuthPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()

  const { login } = useApp()

  const mode: AuthMode =
    location.pathname === '/signup' ||
    searchParams.get('mode') === 'signup'
      ? 'signup'
      : 'login'

  const isSignup = mode === 'signup'

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const form = new FormData(event.currentTarget)

      const email = String(
        form.get('email') ?? '',
      )
        .trim()
        .toLowerCase()

      const password = String(
        form.get('password') ?? '',
      )

      const name = isSignup
        ? String(
            form.get('name') ?? '',
          ).trim()
        : (
            email.split('@')[0] ?? 'Friend'
          )
            .replace(/[._-]/g, ' ')
            .replace(
              /\b\w/g,
              (letter) =>
                letter.toUpperCase(),
            )

      // Frontend validation
      if (!email || password.length < 8) {
        setError(
          'Use a valid email address and a password of at least 8 characters.',
        )
        return
      }

      if (isSignup && !name) {
        setError(
          'Please add your name so we know what to call you.',
        )
        return
      }

      // -----------------------------
      // SIGNUP
      // -----------------------------

      if (isSignup) {
        await signupUser(
          name,
          email,
          password,
        )

        // After successful signup,
        // automatically log the user in.
        const response = await loginUser(
          email,
          password,
        )

        const customer: Customer = {
          name: response.user.name,
          email: response.user.email,
        }

        login(
          customer,
          response.accessToken,
        )
      }

      // -----------------------------
      // LOGIN
      // -----------------------------

      else {
        const response = await loginUser(
          email,
          password,
        )

        const customer: Customer = {
          name: response.user.name,
          email: response.user.email,
        }

        login(
          customer,
          response.accessToken,
        )
      }

      navigate(
        getRedirectPath(location.state) ??
          '/orders',
        {
          replace: true,
        },
      )
    } catch (error) {
      console.error(
        'Authentication failed:',
        error,
      )

      if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error
      ) {
        const response = (
          error as {
            response?: {
              data?: {
                message?: string
              }
            }
          }
        ).response

        setError(
          response?.data?.message ??
            'Authentication failed. Please try again.',
        )
      } else {
        setError(
          'Unable to connect to the server.',
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-art">
        <img
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85"
          alt="A considered wardrobe in a sunlit studio"
        />

        <div className="auth-art-copy">
          <span className="eyebrow">
            WELCOME TO YOUR EVERYDAY
          </span>

          <p>
            Good things
            <br />
            look good <em>on you.</em>
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <Link
          className="back-link"
          to="/"
        >
          <ArrowBack fontSize="small" />
          Back to Forma
        </Link>

        <div className="auth-form-content">
          <span className="eyebrow">
            {isSignup
              ? 'A GOOD THING STARTS HERE'
              : 'NICE TO SEE YOU AGAIN'}
          </span>

          <h1>
            {isSignup ? (
              <>
                Make yourself
                <br />
                <em>at home.</em>
              </>
            ) : (
              <>
                Welcome
                <br />
                <em>back.</em>
              </>
            )}
          </h1>

          <p>
            {isSignup
              ? 'A little account makes keeping track of your good finds easy.'
              : 'Sign in to see your orders and the good things you’ve found.'}
          </p>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
            >
              {error}
            </Alert>
          )}

          <form
            className="store-form auth-form"
            onSubmit={handleSubmit}
          >
            {isSignup && (
              <TextField
                name="name"
                label="Your name"
                autoComplete="name"
                required
                fullWidth
              />
            )}

            <TextField
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              required
              fullWidth
            />

            <TextField
              name="password"
              label="Password"
              type="password"
              autoComplete={
                isSignup
                  ? 'new-password'
                  : 'current-password'
              }
              inputProps={{
                minLength: 8,
              }}
              helperText="At least 8 characters"
              required
              fullWidth
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              endIcon={<ArrowForward />}
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isSignup
                  ? 'Create your account'
                  : 'Sign in'}
            </Button>
          </form>

          <p className="auth-switch">
            {isSignup
              ? 'Already have an account?'
              : 'New around here?'}{' '}

            <Link
              to={
                isSignup
                  ? '/login'
                  : '/signup'
              }
            >
              {isSignup
                ? 'Sign in'
                : 'Create an account'}
            </Link>
          </p>

          <div className="demo-auth-note">
            Authentication is handled by the
            Node.js backend. Your password is
            never stored in the frontend.
          </div>
        </div>
      </div>
    </section>
  )
}