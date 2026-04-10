import { query } from '../config/database.js';

export const getRegistrations = async (req, res) => {
  const { tournament_id, division_id, status } = req.query;
  const conditions = [];
  const params = [];
  let paramCount = 1;

  if (tournament_id) { conditions.push(`r.tournament_id = $${paramCount++}`); params.push(tournament_id); }
  if (division_id)   { conditions.push(`r.division_id = $${paramCount++}`);   params.push(division_id); }
  if (status)        { conditions.push(`r.status = $${paramCount++}`);         params.push(status); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(
    `SELECT r.*, u.first_name, u.last_name, u.email, d.name AS division_name
     FROM registrations r
     JOIN users u ON r.athlete_id = u.id
     JOIN divisions d ON r.division_id = d.id
     ${where}
     ORDER BY r.created_at DESC`,
    params
  );
  res.json(result.rows);
};

export const getMyRegistrations = async (req, res) => {
  const result = await query(
    `SELECT r.*, t.name AS tournament_name, t.start_date, d.name AS division_name
     FROM registrations r
     JOIN tournaments t ON r.tournament_id = t.id
     JOIN divisions d ON r.division_id = d.id
     WHERE r.athlete_id = $1
     ORDER BY r.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
};

export const createRegistration = async (req, res) => {
  const { tournament_id, division_id, weight_at_registration, notes } = req.body;

  if (!tournament_id || !division_id) {
    return res.status(400).json({ error: 'tournament_id et division_id sont obligatoires' });
  }

  // Check tournament is open
  const tournament = await query('SELECT * FROM tournaments WHERE id = $1', [tournament_id]);
  if (!tournament.rows[0]) return res.status(404).json({ error: 'Tournoi introuvable' });
  if (!['registration_open', 'published'].includes(tournament.rows[0].status)) {
    return res.status(400).json({ error: 'Les inscriptions ne sont pas ouvertes' });
  }
  if (tournament.rows[0].registration_deadline && new Date(tournament.rows[0].registration_deadline) < new Date()) {
    return res.status(400).json({ error: 'La date limite d\'inscription est dépassée' });
  }

  // Check division exists and belongs to tournament
  const division = await query('SELECT * FROM divisions WHERE id = $1 AND tournament_id = $2', [division_id, tournament_id]);
  if (!division.rows[0]) return res.status(404).json({ error: 'Division introuvable' });

  // Check max participants
  if (division.rows[0].max_participants) {
    const count = await query(
      `SELECT COUNT(*) FROM registrations WHERE division_id = $1 AND status != 'cancelled'`,
      [division_id]
    );
    if (parseInt(count.rows[0].count) >= division.rows[0].max_participants) {
      return res.status(400).json({ error: 'Cette division est complète' });
    }
  }

  const result = await query(
    `INSERT INTO registrations (tournament_id, division_id, athlete_id, weight_at_registration, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [tournament_id, division_id, req.user.id, weight_at_registration, notes]
  );
  res.status(201).json(result.rows[0]);
};

export const updateRegistration = async (req, res) => {
  const { id } = req.params;
  const reg = await query('SELECT * FROM registrations WHERE id = $1', [id]);
  if (!reg.rows[0]) return res.status(404).json({ error: 'Inscription introuvable' });

  // Only admin or organizer can confirm/update status
  const allowed = ['weight_at_registration', 'notes'];
  if (['admin', 'organizer'].includes(req.user.role)) allowed.push('status', 'payment_status');

  const fields = [];
  const values = [];
  let paramCount = 1;
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      fields.push(`${key} = $${paramCount++}`);
      values.push(req.body[key]);
    }
  }

  if (!fields.length) return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
  values.push(id);
  const result = await query(
    `UPDATE registrations SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
    values
  );
  res.json(result.rows[0]);
};

export const cancelRegistration = async (req, res) => {
  const reg = await query('SELECT * FROM registrations WHERE id = $1', [req.params.id]);
  if (!reg.rows[0]) return res.status(404).json({ error: 'Inscription introuvable' });
  if (req.user.role !== 'admin' && reg.rows[0].athlete_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }
  await query(`UPDATE registrations SET status = 'cancelled' WHERE id = $1`, [req.params.id]);
  res.json({ message: 'Inscription annulée' });
};

export const checkIn = async (req, res) => {
  const { id } = req.params;
  const result = await query(
    `UPDATE registrations SET status = 'checked_in' WHERE id = $1 RETURNING *`,
    [id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Inscription introuvable' });
  res.json(result.rows[0]);
};
