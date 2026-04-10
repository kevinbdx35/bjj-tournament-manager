import { query, getClient } from '../config/database.js';

/**
 * Fisher-Yates shuffle — deterministic when given a seeded prng,
 * but here we just need fairness so we use Math.random.
 */
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * Returns the number of rounds needed for n participants in single elimination.
 */
const rounds = (n) => Math.ceil(Math.log2(n));

/**
 * Generate a single elimination bracket.
 * Returns array of match objects ready to be inserted into DB.
 */
const buildSingleElimination = (athletes, bracketId) => {
  const n = athletes.length;
  const totalRounds = rounds(n);
  const slots = Math.pow(2, totalRounds);
  const byes = slots - n;

  // Fill slots: real athletes first, then byes (null)
  const seeded = [...athletes, ...Array(byes).fill(null)];
  const matches = [];
  let matchNumber = 1;

  // Round 1: pair them up
  const round1 = [];
  for (let i = 0; i < slots; i += 2) {
    const a1 = seeded[i];
    const a2 = seeded[i + 1];
    const match = {
      bracket_id: bracketId,
      round_number: 1,
      match_number: matchNumber++,
      position_in_round: round1.length,
      athlete1_id: a1?.id || null,
      athlete2_id: a2?.id || null,
      // Walkover if one slot is a bye
      status: (!a1 || !a2) ? 'walkover' : 'pending',
      winner_id: (!a1 && a2) ? a2.id : (!a2 && a1) ? a1.id : null,
    };
    round1.push(match);
    matches.push(match);
  }

  // Subsequent rounds (placeholders — next_match_id wired after insert)
  let previousRound = round1;
  for (let r = 2; r <= totalRounds; r++) {
    const currentRound = [];
    for (let i = 0; i < previousRound.length; i += 2) {
      const match = {
        bracket_id: bracketId,
        round_number: r,
        match_number: matchNumber++,
        position_in_round: currentRound.length,
        athlete1_id: null,
        athlete2_id: null,
        status: 'pending',
        winner_id: null,
      };
      currentRound.push(match);
      matches.push(match);
    }
    previousRound = currentRound;
  }

  return { matches, totalRounds };
};

/**
 * Generate and persist a bracket for a division.
 */
export const generateBracket = async (divisionId, organizerId) => {
  // Get confirmed registrations
  const regs = await query(
    `SELECT r.athlete_id AS id, u.first_name, u.last_name
     FROM registrations r
     JOIN users u ON u.id = r.athlete_id
     WHERE r.division_id = $1 AND r.status IN ('confirmed','checked_in')
     ORDER BY r.created_at`,
    [divisionId]
  );

  if (regs.rows.length < 2) {
    throw new Error('Il faut au moins 2 athlètes confirmés pour générer un bracket');
  }

  const division = await query('SELECT * FROM divisions WHERE id = $1', [divisionId]);
  if (!division.rows[0]) throw new Error('Division introuvable');

  const athletes = shuffle(regs.rows);
  const { matches, totalRounds } = buildSingleElimination(athletes, null /* will fill after bracket insert */);

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Delete existing bracket if any
    await client.query('DELETE FROM brackets WHERE division_id = $1', [divisionId]);

    // Create bracket
    const bracketResult = await client.query(
      `INSERT INTO brackets (division_id, bracket_type, total_rounds, status)
       VALUES ($1, $2, $3, 'not_started') RETURNING *`,
      [divisionId, division.rows[0].bracket_type, totalRounds]
    );
    const bracket = bracketResult.rows[0];

    // Insert matches (without next_match_id first)
    const insertedMatches = [];
    for (const m of matches) {
      m.bracket_id = bracket.id;
      const res = await client.query(
        `INSERT INTO matches
           (bracket_id, round_number, match_number, position_in_round,
            athlete1_id, athlete2_id, status, winner_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [m.bracket_id, m.round_number, m.match_number, m.position_in_round,
         m.athlete1_id, m.athlete2_id, m.status, m.winner_id]
      );
      insertedMatches.push(res.rows[0]);
    }

    // Wire next_match_id: each match in round r feeds into round r+1
    const byRound = {};
    for (const m of insertedMatches) {
      if (!byRound[m.round_number]) byRound[m.round_number] = [];
      byRound[m.round_number].push(m);
    }

    for (const [roundStr, roundMatches] of Object.entries(byRound)) {
      const r = parseInt(roundStr);
      if (!byRound[r + 1]) continue;
      for (let i = 0; i < roundMatches.length; i++) {
        const nextMatchIdx = Math.floor(i / 2);
        const nextMatch = byRound[r + 1][nextMatchIdx];
        if (nextMatch) {
          await client.query(
            'UPDATE matches SET next_match_id = $1 WHERE id = $2',
            [nextMatch.id, roundMatches[i].id]
          );
        }
      }
    }

    await client.query('COMMIT');

    // Return full bracket with matches
    const fullMatches = await query(
      `SELECT m.*,
        a1.first_name || ' ' || a1.last_name AS athlete1_name,
        a2.first_name || ' ' || a2.last_name AS athlete2_name
       FROM matches m
       LEFT JOIN users a1 ON a1.id = m.athlete1_id
       LEFT JOIN users a2 ON a2.id = m.athlete2_id
       WHERE m.bracket_id = $1
       ORDER BY m.round_number, m.position_in_round`,
      [bracket.id]
    );

    return { ...bracket, matches: fullMatches.rows };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

/**
 * Advance the winner of a match to the next match.
 */
export const advanceWinner = async (matchId, winnerId, client) => {
  const matchRes = await client.query('SELECT * FROM matches WHERE id = $1', [matchId]);
  const match = matchRes.rows[0];
  if (!match?.next_match_id) return;

  const nextRes = await client.query('SELECT * FROM matches WHERE id = $1', [match.next_match_id]);
  const nextMatch = nextRes.rows[0];
  if (!nextMatch) return;

  // Place winner in athlete1 or athlete2 slot
  const slot = nextMatch.athlete1_id ? 'athlete2_id' : 'athlete1_id';
  await client.query(
    `UPDATE matches SET ${slot} = $1 WHERE id = $2`,
    [winnerId, nextMatch.id]
  );
};
