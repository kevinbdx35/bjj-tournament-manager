import { User } from '../models/User.js';

export const getUsers = async (req, res) => {
  const { role, is_active, limit = 50, offset = 0 } = req.query;
  const users = await User.findAll({
    role,
    is_active: is_active !== undefined ? is_active === 'true' : undefined,
    limit: parseInt(limit),
    offset: parseInt(offset),
  });
  res.json(users);
};

export const getUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
  const { password_hash, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
};

export const updateUser = async (req, res) => {
  const { id } = req.params;

  // Only admins can update other users; users can update themselves
  if (req.user.role !== 'admin' && req.user.id !== id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }

  const updated = await User.update(id, req.body);
  if (!updated) return res.status(404).json({ error: 'Utilisateur introuvable' });
  res.json(updated);
};

export const deleteUser = async (req, res) => {
  const deleted = await User.delete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Utilisateur introuvable' });
  res.json({ message: 'Utilisateur supprimé' });
};
