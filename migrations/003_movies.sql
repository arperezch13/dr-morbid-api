CREATE TABLE movies (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tmdb_id INT UNSIGNED NOT NULL UNIQUE,
  release_year SMALLINT UNSIGNED,
  runtime_minutes SMALLINT UNSIGNED,
  poster_path VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Título y sinopsis por idioma, igual que las preguntas
CREATE TABLE movie_translations (
  movie_id INT UNSIGNED NOT NULL,
  locale CHAR(2) NOT NULL,
  title VARCHAR(255) NOT NULL,
  overview TEXT,
  PRIMARY KEY (movie_id, locale),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- Puntuación de cada película en cada eje (misma escala que los pesos: -3 a +3)
CREATE TABLE movie_axis_scores (
  movie_id INT UNSIGNED NOT NULL,
  axis_id TINYINT UNSIGNED NOT NULL,
  score TINYINT NOT NULL,
  PRIMARY KEY (movie_id, axis_id),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  FOREIGN KEY (axis_id) REFERENCES axes(id) ON DELETE CASCADE,
  CHECK (score BETWEEN -3 AND 3)
);