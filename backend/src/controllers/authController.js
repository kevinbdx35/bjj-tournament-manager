import jwt from 'jsonwebtoken';
import Joi from 'joi';
import { User } from '../models/User.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const registerSchema = Joi.object({
  email: Joi.string().email().lowercase().required().messages({
    'string.email': 'Format d\'email invalide',
    'any.required': 'Email requis',
  }),
  password: Joi.string().min(8).required().messages({
    'string.min': 'Le mot de passe doit contenir au moins 8 caractères',
    'any.required': 'Mot de passe requis',
  }),
  role: Joi.string().valid('athlete', 'coach', 'referee', 'organizer').required().messages({
    'any.only': 'Rôle invalide',
  }),
  first_name: Joi.string().min(1).max(100).required(),
  last_name: Joi.string().min(1).max(100).required(),
  date_of_birth: Joi.string().isoDate().optional().allow(null, ''),
  gender: Joi.string().valid('male', 'female', 'other').optional().allow(null, ''),
  phone: Joi.string().max(20).optional().allow(null, ''),
});

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

export const register = async (req, res) => {
  const { error, value } = registerSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ error: error.details.map((d) => d.message).join(', ') });
  }

  const { email, password, role, first_name, last_name, date_of_birth, gender, phone } = value;

  const existing = await User.findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'Cet email est déjà utilisé' });
  }

  const user = await User.create({ email, password, role, first_name, last_name, date_of_birth, gender, phone });
  const token = generateToken(user.id);

  res.status(201).json({ user, token });
};

export const login = async (req, res) => {
  const { error, value } = loginSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }

  const { email, password } = value;

  const user = await User.findByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  }

  if (!user.is_active) {
    return res.status(401).json({ error: 'Compte désactivé' });
  }

  const isMatch = await User.verifyPassword(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
  }

  const { password_hash, ...userWithoutPassword } = user;
  const token = generateToken(user.id);

  res.json({ user: userWithoutPassword, token });
};

export const getMe = async (req, res) => {
  const { password_hash, ...user } = req.user;
  res.json(user);
};
