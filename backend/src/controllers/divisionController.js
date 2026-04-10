import { query } from '../config/database.js';

export const getDivisions = async (req, res) => {
  const result = await query(
    `SELECT d.*, COUNT(r.id) AS registered_count
     FROM divisions d
     LEFT JOIN registrations r ON r.division_id = d.id AND r.status != 'cancelled'
     WHERE d.tournament_id = $1
     GROUP BY d.id
     ORDER BY d.name`,
    [req.params.tournamentId]
  );
  res.json(result.rows);
};

export const getDivision = async (req, res) => {
  const result = await query('SELECT * FROM divisions WHERE id = $1', [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Division introuvable' });
  res.json(result.rows[0]);
};

export const createDivision = async (req, res) => {
  const {
    tournament_id, name, gender, min_age, max_age, belt_rank,
    weight_class, min_weight_kg, max_weight_kg, bracket_type, max_participants
  } = req.body;

  if (!tournament_id || !name) {
    return res.status(400).json({ error: 'tournament_id et name sont obligatoires' });
  }

  // Check tournament ownership
  const tournament = await query('SELECT * FROM tournaments WHERE id = $1', [tournament_id]);
  if (!tournament.rows[0]) return res.status(404).json({ error: 'Tournoi introuvable' });
  if (req.user.role !== 'admin' && tournament.rows[0].organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }

  const result = await query(
    `INSERT INTO divisions
       (tournament_id, name, gender, min_age, max_age, belt_rank,
        weight_class, min_weight_kg, max_weight_kg, bracket_type, max_participants)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING *`,
    [tournament_id, name, gender, min_age, max_age, belt_rank,
     weight_class, min_weight_kg, max_weight_kg, bracket_type || 'single_elimination', max_participants]
  );
  res.status(201).json(result.rows[0]);
};

export const updateDivision = async (req, res) => {
  const { id } = req.params;
  const division = await query('SELECT d.*, t.organizer_id FROM divisions d JOIN tournaments t ON t.id = d.tournament_id WHERE d.id = $1', [id]);
  if (!division.rows[0]) return res.status(404).json({ error: 'Division introuvable' });
  if (req.user.role !== 'admin' && division.rows[0].organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }

  const allowed = ['name','gender','min_age','max_age','belt_rank','weight_class',
                   'min_weight_kg','max_weight_kg','bracket_type','max_participants'];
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
    `UPDATE divisions SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
    values
  );
  res.json(result.rows[0]);
};

export const deleteDivision = async (req, res) => {
  const division = await query('SELECT d.*, t.organizer_id FROM divisions d JOIN tournaments t ON t.id = d.tournament_id WHERE d.id = $1', [req.params.id]);
  if (!division.rows[0]) return res.status(404).json({ error: 'Division introuvable' });
  if (req.user.role !== 'admin' && division.rows[0].organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }
  await query('DELETE FROM divisions WHERE id = $1', [req.params.id]);
  res.json({ message: 'Division supprimée' });
};
