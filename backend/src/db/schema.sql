-- BJJ Tournament Manager Database Schema
-- PostgreSQL Database for managing BJJ, Grappling, and Luta Livre tournaments

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('athlete', 'coach', 'referee', 'organizer', 'admin')),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'other')),
    phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- Athlete profiles
CREATE TABLE athlete_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    club_name VARCHAR(200),
    belt_rank VARCHAR(50) CHECK (belt_rank IN ('white', 'blue', 'purple', 'brown', 'black', 'red')),
    weight_kg DECIMAL(5,2),
    weight_class VARCHAR(50),
    gi_size VARCHAR(10),
    no_gi_experience_years INTEGER,
    gi_experience_years INTEGER,
    achievements TEXT,
    bio TEXT,
    profile_photo_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Tournaments
CREATE TABLE tournaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organizer_id UUID REFERENCES users(id),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    sport_type VARCHAR(50) NOT NULL CHECK (sport_type IN ('bjj_gi', 'bjj_nogi', 'grappling', 'luta_livre')),
    location VARCHAR(300),
    venue VARCHAR(200),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    registration_deadline TIMESTAMP NOT NULL,
    max_participants INTEGER,
    entry_fee DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled')),
    rules_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Divisions (categories within tournaments)
CREATE TABLE divisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    gender VARCHAR(20) CHECK (gender IN ('male', 'female', 'mixed')),
    min_age INTEGER,
    max_age INTEGER,
    belt_rank VARCHAR(50),
    weight_class VARCHAR(50),
    min_weight_kg DECIMAL(5,2),
    max_weight_kg DECIMAL(5,2),
    bracket_type VARCHAR(50) DEFAULT 'single_elimination' CHECK (bracket_type IN ('single_elimination', 'double_elimination', 'round_robin')),
    max_participants INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tournament_id, name)
);

-- Registrations
CREATE TABLE registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
    division_id UUID REFERENCES divisions(id) ON DELETE CASCADE,
    athlete_id UUID REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'checked_in')),
    weight_at_registration DECIMAL(5,2),
    payment_status VARCHAR(50) DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(division_id, athlete_id)
);

-- Brackets (tournament brackets)
CREATE TABLE brackets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    division_id UUID REFERENCES divisions(id) ON DELETE CASCADE,
    bracket_type VARCHAR(50) NOT NULL,
    total_rounds INTEGER,
    status VARCHAR(50) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(division_id)
);

-- Matches
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bracket_id UUID REFERENCES brackets(id) ON DELETE CASCADE,
    round_number INTEGER NOT NULL,
    match_number INTEGER NOT NULL,
    position_in_round INTEGER,
    athlete1_id UUID REFERENCES users(id),
    athlete2_id UUID REFERENCES users(id),
    winner_id UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'walkover', 'cancelled')),
    scheduled_time TIMESTAMP,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    mat_number INTEGER,
    referee_id UUID REFERENCES users(id),
    next_match_id UUID REFERENCES matches(id),
    is_losers_bracket BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Match scores
CREATE TABLE match_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    athlete_id UUID REFERENCES users(id),
    points INTEGER DEFAULT 0,
    advantages INTEGER DEFAULT 0,
    penalties INTEGER DEFAULT 0,
    submission_attempts INTEGER DEFAULT 0,
    sweeps INTEGER DEFAULT 0,
    takedowns INTEGER DEFAULT 0,
    guard_passes INTEGER DEFAULT 0,
    mount_points INTEGER DEFAULT 0,
    back_control_points INTEGER DEFAULT 0,
    victory_type VARCHAR(50) CHECK (victory_type IN ('points', 'submission', 'disqualification', 'walkover', NULL)),
    submission_technique VARCHAR(100),
    time_of_finish INTEGER,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(match_id, athlete_id)
);

-- Match events (for real-time scoring)
CREATE TABLE match_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    athlete_id UUID REFERENCES users(id),
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('points', 'advantage', 'penalty', 'submission_attempt', 'sweep', 'takedown', 'guard_pass', 'mount', 'back_control', 'submission', 'start', 'pause', 'resume', 'end')),
    points_value INTEGER DEFAULT 0,
    timestamp_in_match INTEGER,
    referee_id UUID REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_athlete_profiles_user ON athlete_profiles(user_id);
CREATE INDEX idx_tournaments_organizer ON tournaments(organizer_id);
CREATE INDEX idx_tournaments_status ON tournaments(status);
CREATE INDEX idx_tournaments_dates ON tournaments(start_date, end_date);
CREATE INDEX idx_divisions_tournament ON divisions(tournament_id);
CREATE INDEX idx_registrations_tournament ON registrations(tournament_id);
CREATE INDEX idx_registrations_athlete ON registrations(athlete_id);
CREATE INDEX idx_registrations_division ON registrations(division_id);
CREATE INDEX idx_brackets_division ON brackets(division_id);
CREATE INDEX idx_matches_bracket ON matches(bracket_id);
CREATE INDEX idx_matches_athletes ON matches(athlete1_id, athlete2_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_match_scores_match ON match_scores(match_id);
CREATE INDEX idx_match_events_match ON match_events(match_id);

-- Update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply update triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_athlete_profiles_updated_at BEFORE UPDATE ON athlete_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tournaments_updated_at BEFORE UPDATE ON tournaments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_registrations_updated_at BEFORE UPDATE ON registrations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_brackets_updated_at BEFORE UPDATE ON brackets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_match_scores_updated_at BEFORE UPDATE ON match_scores FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
