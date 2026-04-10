import { query } from '../config/database.js';

export const getTournaments = async (req, res) => {
  const { status, sport_type, limit = 20, offset = 0 } = req.query;
  const params = [];
  const conditions = [];
  let paramCount = 1;

  if (status) {
    conditions.push(`t.status = $${paramCount++}`);
    params.push(status);
  }
  if (sport_type) {
    conditions.push(`t.sport_type = $${paramCount++}`);
    params.push(sport_type);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(parseInt(limit), parseInt(offset));

  const result = await query(
    `SELECT t.*, u.first_name || ' ' || u.last_name AS organizer_name
     FROM tournaments t
     LEFT JOIN users u ON t.organizer_id = u.id
     ${where}
     ORDER BY t.start_date DESC
     LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
    params
  );
  res.json(result.rows);
};

export const getTournament = async (req, res) => {
  const result = await query(
    `SELECT t.*, u.first_name || ' ' || u.last_name AS organizer_name
     FROM tournaments t
     LEFT JOIN users u ON t.organizer_id = u.id
     WHERE t.id = $1`,
    [req.params.id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Tournoi introuvable' });
  res.json(result.rows[0]);
};

export const createTournament = async (req, res) => {
  const {
    name, description, sport_type, location, venue,
    start_date, end_date, registration_deadline,
    max_participants, entry_fee, status, rules_url
  } = req.body;

  if (!name || !sport_type || !start_date || !end_date || !registration_deadline) {
    return res.status(400).json({ error: 'Champs obligatoires manquants' });
  }

  const validTypes = ['bjj_gi', 'bjj_nogi', 'grappling', 'luta_livre'];
  if (!validTypes.includes(sport_type)) {
    return res.status(400).json({ error: 'Type de sport invalide' });
  }

  const result = await query(
    `INSERT INTO tournaments
       (organizer_id, name, description, sport_type, location, venue,
        start_date, end_date, registration_deadline, max_participants,
        entry_fee, status, rules_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     RETURNING *`,
    [req.user.id, name, description, sport_type, location, venue,
     start_date, end_date, registration_deadline, max_participants,
     entry_fee || 0, status || 'draft', rules_url]
  );
  res.status(201).json(result.rows[0]);
};

export const updateTournament = async (req, res) => {
  const { id } = req.params;

  const existing = await query('SELECT * FROM tournaments WHERE id = $1', [id]);
  if (!existing.rows[0]) return res.status(404).json({ error: 'Tournoi introuvable' });

  if (req.user.role !== 'admin' && existing.rows[0].organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }

  const allowed = ['name','description','sport_type','location','venue','start_date',
                   'end_date','registration_deadline','max_participants','entry_fee','status','rules_url'];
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
    `UPDATE tournaments SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
    values
  );
  res.json(result.rows[0]);
};

export const deleteTournament = async (req, res) => {
  const existing = await query('SELECT * FROM tournaments WHERE id = $1', [req.params.id]);
  if (!existing.rows[0]) return res.status(404).json({ error: 'Tournoi introuvable' });

  if (req.user.role !== 'admin' && existing.rows[0].organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }

  await query('DELETE FROM tournaments WHERE id = $1', [req.params.id]);
  res.json({ message: 'Tournoi supprimé' });
};
