// User types
export interface User {
  id: string
  email: string
  role: 'athlete' | 'coach' | 'referee' | 'organizer' | 'admin'
  first_name: string
  last_name: string
  date_of_birth?: string
  gender?: 'male' | 'female' | 'other'
  phone?: string
  is_active: boolean
  created_at: string
}

// Athlete Profile
export interface AthleteProfile {
  id: string
  user_id: string
  club_name?: string
  belt_rank?: 'white' | 'blue' | 'purple' | 'brown' | 'black' | 'red'
  weight_kg?: number
  weight_class?: string
  gi_size?: string
  no_gi_experience_years?: number
  gi_experience_years?: number
  achievements?: string
  bio?: string
  profile_photo_url?: string
}

// Tournament
export interface Tournament {
  id: string
  organizer_id: string
  name: string
  description?: string
  sport_type: 'bjj_gi' | 'bjj_nogi' | 'grappling' | 'luta_livre'
  location?: string
  venue?: string
  start_date: string
  end_date: string
  registration_deadline: string
  max_participants?: number
  entry_fee?: number
  status: 'draft' | 'published' | 'registration_open' | 'registration_closed' | 'in_progress' | 'completed' | 'cancelled'
  rules_url?: string
  created_at: string
}

// Division
export interface Division {
  id: string
  tournament_id: string
  name: string
  gender?: 'male' | 'female' | 'mixed'
  min_age?: number
  max_age?: number
  belt_rank?: string
  weight_class?: string
  min_weight_kg?: number
  max_weight_kg?: number
  bracket_type: 'single_elimination' | 'double_elimination' | 'round_robin'
  max_participants?: number
}

// Registration
export interface Registration {
  id: string
  tournament_id: string
  division_id: string
  athlete_id: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'checked_in'
  weight_at_registration?: number
  payment_status: 'unpaid' | 'paid' | 'refunded'
  notes?: string
  created_at: string
}

// Match
export interface Match {
  id: string
  bracket_id: string
  round_number: number
  match_number: number
  position_in_round?: number
  athlete1_id?: string
  athlete2_id?: string
  winner_id?: string
  status: 'pending' | 'in_progress' | 'completed' | 'walkover' | 'cancelled'
  scheduled_time?: string
  start_time?: string
  end_time?: string
  mat_number?: number
  referee_id?: string
  next_match_id?: string
  is_losers_bracket: boolean
  athlete1?: User
  athlete2?: User
  referee?: User
}

// Match Score
export interface MatchScore {
  id: string
  match_id: string
  athlete_id: string
  points: number
  advantages: number
  penalties: number
  submission_attempts: number
  sweeps: number
  takedowns: number
  guard_passes: number
  mount_points: number
  back_control_points: number
  victory_type?: 'points' | 'submission' | 'disqualification' | 'walkover'
  submission_technique?: string
  time_of_finish?: number
  notes?: string
}

// Match Event
export interface MatchEvent {
  id: string
  match_id: string
  athlete_id?: string
  event_type: 'points' | 'advantage' | 'penalty' | 'submission_attempt' | 'sweep' | 'takedown' |
               'guard_pass' | 'mount' | 'back_control' | 'submission' | 'start' | 'pause' | 'resume' | 'end'
  points_value: number
  timestamp_in_match?: number
  referee_id?: string
  notes?: string
  created_at: string
}

// Bracket
export interface Bracket {
  id: string
  division_id: string
  bracket_type: string
  total_rounds: number
  status: 'not_started' | 'in_progress' | 'completed'
  matches?: Match[]
}

// API Response
export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

// Auth Response
export interface AuthResponse {
  user: User
  token: string
}
