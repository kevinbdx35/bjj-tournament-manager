import api from './api'
import { Tournament, Division, Registration } from '../types'

export const tournamentsService = {
  getAll: async (params?: Record<string, string | number | undefined>): Promise<Tournament[]> => {
    const response = await api.get('/tournaments', { params })
    return response.data
  },

  getById: async (id: string): Promise<Tournament> => {
    const response = await api.get(`/tournaments/${id}`)
    return response.data
  },

  create: async (data: Partial<Tournament>): Promise<Tournament> => {
    const response = await api.post('/tournaments', data)
    return response.data
  },

  update: async (id: string, data: Partial<Tournament>): Promise<Tournament> => {
    const response = await api.put(`/tournaments/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/tournaments/${id}`)
  },
}

export const divisionsService = {
  getByTournament: async (tournamentId: string): Promise<Division[]> => {
    const response = await api.get(`/tournaments/${tournamentId}/divisions`)
    return response.data
  },

  getById: async (id: string): Promise<Division> => {
    const response = await api.get(`/divisions/${id}`)
    return response.data
  },

  create: async (data: Partial<Division>): Promise<Division> => {
    const response = await api.post('/divisions', data)
    return response.data
  },

  update: async (id: string, data: Partial<Division>): Promise<Division> => {
    const response = await api.put(`/divisions/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/divisions/${id}`)
  },

  generateBracket: async (divisionId: string): Promise<any> => {
    const response = await api.post(`/brackets/${divisionId}/generate`)
    return response.data
  },
}

export const bracketsService = {
  getByDivision: async (divisionId: string): Promise<any> => {
    const response = await api.get(`/brackets/${divisionId}`)
    return response.data
  },
}

export const registrationsService = {
  register: async (data: Partial<Registration>): Promise<Registration> => {
    const response = await api.post('/registrations', data)
    return response.data
  },

  getMy: async (): Promise<Registration[]> => {
    const response = await api.get('/registrations/my')
    return response.data
  },

  cancel: async (id: string): Promise<void> => {
    await api.delete(`/registrations/${id}`)
  },
}
