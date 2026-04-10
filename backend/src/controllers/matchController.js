import { query, getClient } from '../config/database.js';
import { advanceWinner } from '../services/bracketService.js';

export const getMatch = async (req, res) => {
  const result = await query(
    `SELECT m.*,
      a1.first_name || ' ' || a1.last_name AS athlete1_name,
      a2.first_name || ' ' || a2.last_name AS athlete2_name,
      w.first_name  || ' ' || w.last_name  AS winner_name,
      r.first_name  || ' ' || r.last_name  AS referee_name
     FROM matches m
     LEFT JOIN users a1 ON a1.id = m.athlete1_id
     LEFT JOIN users a2 ON a2.id = m.athlete2_id
     LEFT JOIN users w  ON w.id  = m.winner_id
     LEFT JOIN users r  ON r.id  = m.referee_id
     WHERE m.id = $1`,
    [req.params.id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Match introuvable' });

  // Include scores
  const scores = await query('SELECT * FROM match_scores WHERE match_id = $1', [req.params.id]);
  const events = await query(
    'SELECT * FROM match_events WHERE match_id = $1 ORDER BY created_at',
    [req.params.id]
  );

  res.json({ ...result.rows[0], scores: scores.rows, events: events.rows });
};

export const startMatch = async (req, res) => {
  const result = await query(
    `UPDATE matches SET status = 'in_progress', start_time = NOW() WHERE id = $1 RETURNING *`,
    [req.params.id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Match introuvable' });

  const io = req.app.get('io');
  io.to(`match:${req.params.id}`).emit('match:started', result.rows[0]);

  res.json(result.rows[0]);
};

export const recordEvent = async (req, res) => {
  const { id } = req.params;
  const { athlete_id, event_type, points_value = 0, timestamp_in_match, notes } = req.body;

  if (!event_type) return res.status(400).json({ error: 'event_type est obligatoire' });

  const validEvents = ['points','advantage','penalty','submission_attempt','sweep','takedown',
                       'guard_pass','mount','back_control','submission','start','pause','resume','end'];
  if (!validEvents.includes(event_type)) {
    return res.status(400).json({ error: 'event_type invalide' });
  }

  const event = await query(
    `INSERT INTO match_events (match_id, athlete_id, event_type, points_value, timestamp_in_match, referee_id, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [id, athlete_id, event_type, points_value, timestamp_in_match, req.user.id, notes]
  );

  // Update scores
  if (athlete_id && points_value > 0) {
    await query(
      `INSERT INTO match_scores (match_id, athlete_id, points)
       VALUES ($1,$2,$3)
       ON CONFLICT (match_id, athlete_id)
       DO UPDATE SET points = match_scores.points + $3`,
      [id, athlete_id, points_value]
    );
  }
  if (athlete_id && event_type === 'advantage') {
    await query(
      `INSERT INTO match_scores (match_id, athlete_id, advantages)
       VALUES ($1,$2,1)
       ON CONFLICT (match_id, athlete_id)
       DO UPDATE SET advantages = match_scores.advantages + 1`,
      [id, athlete_id]
    );
  }
  if (athlete_id && event_type === 'penalty') {
    await query(
      `INSERT INTO match_scores (match_id, athlete_id, penalties)
       VALUES ($1,$2,1)
       ON CONFLICT (match_id, athlete_id)
       DO UPDATE SET penalties = match_scores.penalties + 1`,
      [id, athlete_id]
    );
  }

  const io = req.app.get('io');
  io.to(`match:${id}`).emit('match:event', event.rows[0]);

  res.status(201).json(event.rows[0]);
};

export const finishMatch = async (req, res) => {
  const { id } = req.params;
  const { winner_id, victory_type, submission_technique, notes } = req.body;

  if (!winner_id || !victory_type) {
    return res.status(400).json({ error: 'winner_id et victory_type sont obligatoires' });
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const matchResult = await client.query(
      `UPDATE matches SET status = 'completed', winner_id = $1, end_time = NOW() WHERE id = $2 RETURNING *`,
      [winner_id, id]
    );
    if (!matchResult.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Match introuvable' });
    }

    // Update winner score row with victory type
    await client.query(
      `UPDATE match_scores SET victory_type = $1, submission_technique = $2, notes = $3
       WHERE match_id = $4 AND athlete_id = $5`,
      [victory_type, submission_technique, notes, id, winner_id]
    );

    // Advance winner to next match
    await advanceWinner(id, winner_id, client);

    await client.query('COMMIT');

    const io = req.app.get('io');
    io.to(`match:${id}`).emit('match:finished', matchResult.rows[0]);

    res.json(matchResult.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const assignReferee = async (req, res) => {
  const { referee_id, mat_number, scheduled_time } = req.body;
  const result = await query(
    `UPDATE matches SET referee_id = $1, mat_number = $2, scheduled_time = $3 WHERE id = $4 RETURNING *`,
    [referee_id, mat_number, scheduled_time, req.params.id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Match introuvable' });
  res.json(result.rows[0]);
};
