CREATE TABLE IF NOT EXISTS accounts (
  id TINYINT PRIMARY KEY,
  name VARCHAR(32) NOT NULL,
  password_hash VARCHAR(128) NULL,
  UNIQUE KEY uniq_account_name (name)
);

CREATE TABLE IF NOT EXISTS sessions (
  token CHAR(32) PRIMARY KEY,
  account_id TINYINT NOT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_session_account FOREIGN KEY (account_id) REFERENCES accounts (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cities (
  id CHAR(36) PRIMARY KEY,
  account_id TINYINT NOT NULL,
  name VARCHAR(64) NOT NULL,
  latitude DOUBLE NOT NULL,
  longitude DOUBLE NOT NULL,
  current TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_city_account FOREIGN KEY (account_id) REFERENCES accounts (id)
);

CREATE TABLE IF NOT EXISTS species (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(32) NOT NULL,
  kind ENUM('plant', 'fish') NOT NULL,
  summary VARCHAR(255) NOT NULL,
  light_need VARCHAR(128) NOT NULL,
  water_note VARCHAR(255) NOT NULL,
  temp_note VARCHAR(255) NOT NULL,
  humidity_note VARCHAR(128) NOT NULL,
  summer_note VARCHAR(255) NOT NULL,
  winter_note VARCHAR(255) NOT NULL,
  hazard_note VARCHAR(255) NOT NULL,
  toxic_note VARCHAR(128) NOT NULL,
  problem_note VARCHAR(255) NOT NULL,
  interval_days INT NOT NULL,
  summer_factor DOUBLE NOT NULL,
  winter_factor DOUBLE NOT NULL,
  temp_min DOUBLE NOT NULL,
  heat_sensitive TINYINT NOT NULL,
  rain_shelter TINYINT NOT NULL,
  sort_order INT NOT NULL,
  fertilize_days INT NOT NULL DEFAULT 0,
  mist_days INT NOT NULL DEFAULT 0,
  repot_days INT NOT NULL DEFAULT 0,
  prune_days INT NOT NULL DEFAULT 0,
  light_level ENUM('bright', 'medium', 'shade') NOT NULL DEFAULT 'medium',
  difficulty ENUM('easy', 'medium', 'fussy') NOT NULL DEFAULT 'easy',
  pet_safe TINYINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS specimens (
  id CHAR(36) PRIMARY KEY,
  species_id VARCHAR(32) NOT NULL,
  nickname VARCHAR(64) NOT NULL,
  location ENUM('indoor', 'window', 'balcony', 'outdoor') NOT NULL,
  tightness ENUM('normal', 'dry_fast', 'dry_slow') NOT NULL,
  pot ENUM('small', 'medium', 'large') NOT NULL DEFAULT 'medium',
  spot_light ENUM('bright', 'medium', 'shade') NOT NULL DEFAULT 'medium',
  room VARCHAR(24) NOT NULL DEFAULT '',
  photo VARCHAR(80) NULL,
  account_id TINYINT NOT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_specimen_species FOREIGN KEY (species_id) REFERENCES species (id),
  CONSTRAINT fk_specimen_account FOREIGN KEY (account_id) REFERENCES accounts (id)
);

CREATE TABLE IF NOT EXISTS care_events (
  id CHAR(36) PRIMARY KEY,
  specimen_id CHAR(36) NOT NULL,
  action ENUM('water', 'skip', 'feed', 'bring_in', 'protect', 'snooze', 'fertilize', 'mist', 'repot', 'prune') NOT NULL,
  subject VARCHAR(16) NULL,
  happened_on DATE NOT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_event_specimen FOREIGN KEY (specimen_id) REFERENCES specimens (id) ON DELETE CASCADE,
  INDEX idx_event_specimen (specimen_id, happened_on)
);

CREATE TABLE IF NOT EXISTS notes (
  id CHAR(36) PRIMARY KEY,
  specimen_id CHAR(36) NOT NULL,
  body VARCHAR(300) NOT NULL,
  photo VARCHAR(80) NULL,
  happened_on DATE NOT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_note_specimen FOREIGN KEY (specimen_id) REFERENCES specimens (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wishlist (
  account_id TINYINT NOT NULL,
  species_id VARCHAR(32) NOT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (account_id, species_id),
  CONSTRAINT fk_wish_account FOREIGN KEY (account_id) REFERENCES accounts (id),
  CONSTRAINT fk_wish_species FOREIGN KEY (species_id) REFERENCES species (id)
);

CREATE TABLE IF NOT EXISTS weather_cache (
  id TINYINT PRIMARY KEY,
  payload JSON NOT NULL,
  fetched_at DATETIME NOT NULL
);
