import { z } from 'zod'

/**
 * Tournament creation/edit validation schema
 */
export const tournamentSchema = z.object({
  name: z.string()
    .min(3, 'Le nom doit contenir au moins 3 caractères')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères'),

  sport_type: z.enum(['bjj_gi', 'bjj_nogi', 'judo', 'wrestling', 'submission_grappling']),

  date: z.string()
    .min(1, 'La date est requise')
    .refine((date) => new Date(date) > new Date(), {
      message: 'La date doit être dans le futur'
    }),

  location: z.string()
    .min(3, 'Le lieu doit contenir au moins 3 caractères')
    .max(200, 'Le lieu ne peut pas dépasser 200 caractères'),

  description: z.string()
    .min(10, 'La description doit contenir au moins 10 caractères')
    .max(1000, 'La description ne peut pas dépasser 1000 caractères')
    .optional(),

  entry_fee: z.number()
    .min(0, 'Le tarif ne peut pas être négatif')
    .max(1000, 'Le tarif ne peut pas dépasser 1000€')
    .optional(),

  max_participants: z.number()
    .min(2, 'Il faut au moins 2 participants')
    .max(1000, 'Le nombre maximum de participants ne peut pas dépasser 1000')
    .optional(),

  registration_deadline: z.string().optional()
})

export type TournamentFormData = z.infer<typeof tournamentSchema>

/**
 * Division creation/edit validation schema
 */
export const divisionSchema = z.object({
  name: z.string()
    .min(3, 'Le nom doit contenir au moins 3 caractères')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères'),

  gender: z.enum(['male', 'female', 'mixed']),

  beltRank: z.string()
    .min(1, 'La ceinture est requise'),

  weightClass: z.string()
    .min(1, 'La catégorie de poids est requise'),

  minAge: z.number()
    .min(4, 'L\'âge minimum doit être au moins 4 ans')
    .max(100, 'L\'âge minimum ne peut pas dépasser 100 ans')
    .optional(),

  maxAge: z.number()
    .min(4, 'L\'âge maximum doit être au moins 4 ans')
    .max(100, 'L\'âge maximum ne peut pas dépasser 100 ans')
    .optional(),

  minWeight: z.number()
    .min(20, 'Le poids minimum doit être au moins 20kg')
    .max(200, 'Le poids minimum ne peut pas dépasser 200kg')
    .optional(),

  maxWeight: z.number()
    .min(20, 'Le poids maximum doit être au moins 20kg')
    .max(200, 'Le poids maximum ne peut pas dépasser 200kg')
    .optional(),

  bracketType: z.enum(['single_elimination', 'double_elimination', 'round_robin']),

  maxParticipants: z.number()
    .min(2, 'Il faut au moins 2 participants')
    .max(128, 'Le nombre maximum de participants ne peut pas dépasser 128')
    .optional()
}).refine(
  (data) => {
    if (data.minAge && data.maxAge) {
      return data.minAge <= data.maxAge
    }
    return true
  },
  {
    message: 'L\'âge minimum doit être inférieur ou égal à l\'âge maximum',
    path: ['maxAge']
  }
).refine(
  (data) => {
    if (data.minWeight && data.maxWeight) {
      return data.minWeight <= data.maxWeight
    }
    return true
  },
  {
    message: 'Le poids minimum doit être inférieur ou égal au poids maximum',
    path: ['maxWeight']
  }
)

export type DivisionFormData = z.infer<typeof divisionSchema>

/**
 * User registration validation schema
 */
export const registerSchema = z.object({
  username: z.string()
    .min(3, 'Le nom d\'utilisateur doit contenir au moins 3 caractères')
    .max(30, 'Le nom d\'utilisateur ne peut pas dépasser 30 caractères')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres, tirets et underscores'),

  email: z.string()
    .email('Email invalide'),

  password: z.string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),

  confirmPassword: z.string(),

  firstName: z.string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères'),

  lastName: z.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères'),

  dateOfBirth: z.string()
    .min(1, 'La date de naissance est requise')
    .refine((date) => {
      const birthDate = new Date(date)
      const age = new Date().getFullYear() - birthDate.getFullYear()
      return age >= 4 && age <= 120
    }, {
      message: 'Vous devez avoir entre 4 et 120 ans'
    })
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword']
})

export type RegisterFormData = z.infer<typeof registerSchema>

/**
 * Login validation schema
 */
export const loginSchema = z.object({
  username: z.string()
    .min(1, 'Le nom d\'utilisateur est requis'),

  password: z.string()
    .min(1, 'Le mot de passe est requis')
})

export type LoginFormData = z.infer<typeof loginSchema>

/**
 * Athlete registration validation schema
 */
export const athleteRegistrationSchema = z.object({
  firstName: z.string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères'),

  lastName: z.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères'),

  dateOfBirth: z.string()
    .min(1, 'La date de naissance est requise'),

  gender: z.enum(['male', 'female']),

  beltRank: z.string()
    .min(1, 'La ceinture est requise'),

  weight: z.number()
    .min(20, 'Le poids doit être au moins 20kg')
    .max(200, 'Le poids ne peut pas dépasser 200kg'),

  team: z.string()
    .max(100, 'Le nom de l\'équipe ne peut pas dépasser 100 caractères')
    .optional(),

  divisionId: z.string()
    .min(1, 'La division est requise')
})

export type AthleteRegistrationFormData = z.infer<typeof athleteRegistrationSchema>
