import api from './client'
import type { User, Token } from '../types'

export const register = (data: {
  name: string
  email: string
  password: string
  role: string
}) => api.post<User>('/auth/register', data).then((r) => r.data)

export const login = (email: string, password: string) =>
  api.post<Token>('/auth/login', { email, password }).then((r) => r.data)

export const getMe = () => api.get<User>('/auth/me').then((r) => r.data)
