import { query } from '../config/database.js';
import { generateBracket } from '../services/bracketService.js';

export const getBracket = async (req, res) => {
  const { divisionId } = req.params;

  const bracketRes = await query('SELECT * FROM brackets WHERE division_id = $1', [divisionId]);
  if (!bracketRes.rows[0]) return res.status(404).json({ error: 'Bracket non trouvé' });

  const bracket = bracketRes.rows[0];
  const matchesRes = await query(
    `SELECT m.*,
      a1.first_name || ' ' || a1.last_name AS athlete1_name,
      a2.first_name || ' ' || a2.last_name AS athlete2_name,
      w.first_name  || ' ' || w.last_name  AS winner_name
     FROM matches m
     LEFT JOIN users a1 ON a1.id = m.athlete1_id
     LEFT JOIN users a2 ON a2.id = m.athlete2_id
     LEFT JOIN users w  ON w.id  = m.winner_id
     WHERE m.bracket_id = $1
     ORDER BY m.round_number, m.position_in_round`,
    [bracket.id]
  );

  res.json({ ...bracket, matches: matchesRes.rows });
};

export const generate = async (req, res) => {
  const { divisionId } = req.params;

  // Check organizer ownership
  const divRes = await query(
    `SELECT d.*, t.organizer_id FROM divisions d JOIN tournaments t ON t.id = d.tournament_id WHERE d.id = $1`,
    [divisionId]
  );
  if (!divRes.rows[0]) return res.status(404).json({ error: 'Division introuvable' });
  if (req.user.role !== 'admin' && divRes.rows[0].organizer_id !== req.user.id) {
    return res.status(403).json({ error: 'Non autorisé' });
  }

  const bracket = await generateBracket(divisionId, req.user.id);
  res.status(201).json(bracket);
};
