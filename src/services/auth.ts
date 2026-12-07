import axios from 'axios'

const authApi = axios.create({
  baseURL: 'http://localhost:5000/api/auth',
  withCredentials: true,
})

export interface AuthUser {
  id: number
  name: string
  email: string
}

interface LoginResponse {
  message: string
  user: AuthUser
  accessToken: string
}

interface SignupResponse {
  message: string
  user: AuthUser
}

interface RefreshResponse {
  accessToken: string
}

export async function signupUser(
  name: string,
  email: string,
  password: string,
): Promise<SignupResponse> {
  const response = await authApi.post<SignupResponse>(
    '/signup',
    {
      name,
      email,
      password,
    },
  )

  return response.data
}

export async function loginUser(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const response = await authApi.post<LoginResponse>(
    '/login',
    {
      email,
      password,
    },
  )

  return response.data
}

export async function refreshAccessToken(): Promise<string> {
  const response =
    await authApi.post<RefreshResponse>(
      '/refresh',
    )

  return response.data.accessToken
}

export async function logoutUser(): Promise<void> {
  await authApi.post('/logout')
}