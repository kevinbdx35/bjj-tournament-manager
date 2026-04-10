import api from './api'
import { Match, MatchEvent } from '../types'

export const matchesService = {
  getById: async (id: string): Promise<Match & { scores: any[]; events: MatchEvent[] }> => {
    const response = await api.get(`/matches/${id}`)
    return response.data
  },

  start: async (id: string): Promise<Match> => {
    const response = await api.post(`/matches/${id}/start`)
    return response.data
  },

  recordEvent: async (
    id: string,
    data: {
      athlete_id?: string
      event_type: MatchEvent['event_type']
      points_value?: number
      timestamp_in_match?: number
      notes?: string
    }
  ): Promise<MatchEvent> => {
    const response = await api.post(`/matches/${id}/events`, data)
    return response.data
  },

  finish: async (
    id: string,
    data: { winner_id: string; victory_type: string; submission_technique?: string; notes?: string }
  ): Promise<Match> => {
    const response = await api.post(`/matches/${id}/finish`, data)
    return response.data
  },
}
