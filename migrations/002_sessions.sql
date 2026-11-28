-- Una sesión = una persona respondiendo el cuestionario
CREATE TABLE sessions (
  id CHAR(36) PRIMARY KEY,
  locale CHAR(2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Una respuesta = la opción elegida para una pregunta dentro de una sesión
CREATE TABLE answers (
  session_id CHAR(36) NOT NULL,
  question_id SMALLINT UNSIGNED NOT NULL,
  option_id INT UNSIGNED NOT NULL,
  answered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (session_id, question_id),
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id),
  FOREIGN KEY (option_id) REFERENCES options(id)
);