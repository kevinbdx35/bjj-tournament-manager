import pg from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'bjj_tournament',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const hash = await bcrypt.hash('password123', 10);

    // Admin
    const admin = await client.query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name, gender)
       VALUES ('admin@bjj.com', $1, 'admin', 'Admin', 'System', 'male')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1
       RETURNING id`,
      [hash]
    );

    // Organizer
    const organizer = await client.query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name, gender)
       VALUES ('organisateur@bjj.com', $1, 'organizer', 'Jean', 'Dupont', 'male')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1
       RETURNING id`,
      [hash]
    );

    // Referee
    await client.query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name, gender)
       VALUES ('arbitre@bjj.com', $1, 'referee', 'Pierre', 'Martin', 'male')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1`,
      [hash]
    );

    // Athletes
    const athleteEmails = [
      ['athlete1@bjj.com', 'João', 'Silva', 'male'],
      ['athlete2@bjj.com', 'Lucas', 'Santos', 'male'],
      ['athlete3@bjj.com', 'Maria', 'Costa', 'female'],
      ['athlete4@bjj.com', 'Ana', 'Oliveira', 'female'],
    ];

    const athleteIds = [];
    for (const [email, first, last, gender] of athleteEmails) {
      const res = await client.query(
        `INSERT INTO users (email, password_hash, role, first_name, last_name, gender)
         VALUES ($1, $2, 'athlete', $3, $4, $5)
         ON CONFLICT (email) DO UPDATE SET password_hash = $2
         RETURNING id`,
        [email, hash, first, last, gender]
      );
      athleteIds.push(res.rows[0].id);
    }

    // Tournament
    const tournament = await client.query(
      `INSERT INTO tournaments
         (organizer_id, name, description, sport_type, location, venue,
          start_date, end_date, registration_deadline, max_participants, entry_fee, status)
       VALUES ($1, 'Open BJJ Paris 2026', 'Tournoi test', 'bjj_gi', 'Paris', 'Salle Championnet',
               NOW() + INTERVAL '30 days', NOW() + INTERVAL '31 days', NOW() + INTERVAL '20 days',
               100, 30.00, 'registration_open')
       RETURNING id`,
      [organizer.rows[0].id]
    );

    const tid = tournament.rows[0].id;

    // Divisions
    const div1 = await client.query(
      `INSERT INTO divisions (tournament_id, name, gender, belt_rank, weight_class, bracket_type, max_participants)
       VALUES ($1, 'Adulte - Blanc - Léger (-70kg)', 'male', 'white', '-70kg', 'single_elimination', 8)
       RETURNING id`,
      [tid]
    );
    const div2 = await client.query(
      `INSERT INTO divisions (tournament_id, name, gender, belt_rank, weight_class, bracket_type, max_participants)
       VALUES ($1, 'Adulte - Blanc - Féminin (-60kg)', 'female', 'white', '-60kg', 'single_elimination', 8)
       RETURNING id`,
      [tid]
    );

    // Registrations
    await client.query(
      `INSERT INTO registrations (tournament_id, division_id, athlete_id, status, payment_status)
       VALUES ($1, $2, $3, 'confirmed', 'paid'),
              ($1, $2, $4, 'confirmed', 'paid')
       ON CONFLICT DO NOTHING`,
      [tid, div1.rows[0].id, athleteIds[0], athleteIds[1]]
    );
    await client.query(
      `INSERT INTO registrations (tournament_id, division_id, athlete_id, status, payment_status)
       VALUES ($1, $2, $3, 'confirmed', 'paid'),
              ($1, $2, $4, 'confirmed', 'paid')
       ON CONFLICT DO NOTHING`,
      [tid, div2.rows[0].id, athleteIds[2], athleteIds[3]]
    );

    await client.query('COMMIT');
    console.log('✅ Seed terminé');
    console.log('   admin@bjj.com / password123');
    console.log('   organisateur@bjj.com / password123');
    console.log('   arbitre@bjj.com / password123');
    console.log('   athlete1@bjj.com ... athlete4@bjj.com / password123');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur seed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
};

seed();
