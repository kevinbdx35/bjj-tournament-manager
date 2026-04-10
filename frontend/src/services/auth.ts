import api from './api'
import { User, AuthResponse } from '../types'

export const register = async (userData: any): Promise<AuthResponse> => {
  const response = await api.post('/auth/register', userData)
  return response.data
}

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get('/auth/me')
  return response.data
}

export const updateProfile = async (userId: string, updates: Partial<User>): Promise<User> => {
  const response = await api.put(`/users/${userId}`, updates)
  return response.data
}
