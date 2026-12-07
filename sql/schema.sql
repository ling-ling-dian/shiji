CREATE TABLE IF NOT EXISTS settings (
  id TINYINT PRIMARY KEY,
  city VARCHAR(64) NOT NULL,
  latitude DOUBLE NOT NULL,
  longitude DOUBLE NOT NULL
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
  sort_order INT NOT NULL
);

CREATE TABLE IF NOT EXISTS specimens (
  id CHAR(36) PRIMARY KEY,
  species_id VARCHAR(32) NOT NULL,
  nickname VARCHAR(64) NOT NULL,
  location ENUM('indoor', 'window', 'balcony', 'outdoor') NOT NULL,
  tightness ENUM('normal', 'dry_fast', 'dry_slow') NOT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_specimen_species FOREIGN KEY (species_id) REFERENCES species (id)
);

CREATE TABLE IF NOT EXISTS care_events (
  id CHAR(36) PRIMARY KEY,
  specimen_id CHAR(36) NOT NULL,
  action ENUM('water', 'skip', 'feed', 'bring_in', 'protect', 'snooze') NOT NULL,
  subject VARCHAR(16) NULL,
  happened_on DATE NOT NULL,
  created_at DATETIME NOT NULL,
  CONSTRAINT fk_event_specimen FOREIGN KEY (specimen_id) REFERENCES specimens (id) ON DELETE CASCADE,
  INDEX idx_event_specimen (specimen_id, happened_on)
);

CREATE TABLE IF NOT EXISTS weather_cache (
  id TINYINT PRIMARY KEY,
  payload JSON NOT NULL,
  fetched_at DATETIME NOT NULL
);
