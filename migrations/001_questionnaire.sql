-- Ejes de gusto sobre los que puntúan las respuestas y las películas
CREATE TABLE axes (
id TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
code VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE questions (
id SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
code VARCHAR(40) NOT NULL UNIQUE,
position TINYINT UNSIGNED NOT NULL UNIQUE
);

-- El texto vive aparte para poder tener ES y EN sin duplicar preguntas
CREATE TABLE question_translations (
question_id SMALLINT UNSIGNED NOT NULL,
locale CHAR(2) NOT NULL,
text VARCHAR(500) NOT NULL,
PRIMARY KEY (question_id, locale),
FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE options (
id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
question_id SMALLINT UNSIGNED NOT NULL,
code VARCHAR(60) NOT NULL,
position TINYINT UNSIGNED NOT NULL,
UNIQUE (question_id, code),
FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE option_translations (
option_id INT UNSIGNED NOT NULL,
locale CHAR(2) NOT NULL,
text VARCHAR(500) NOT NULL,
PRIMARY KEY (option_id, locale),
FOREIGN KEY (option_id) REFERENCES options(id) ON DELETE CASCADE
);

-- Cuánto empuja cada opción a cada eje (por ejemplo de -3 a +3)
CREATE TABLE option_axis_weights (
option_id INT UNSIGNED NOT NULL,
axis_id TINYINT UNSIGNED NOT NULL,
weight SMALLINT NOT NULL,
PRIMARY KEY (option_id, axis_id),
FOREIGN KEY (option_id) REFERENCES options(id) ON DELETE CASCADE,
FOREIGN KEY (axis_id) REFERENCES axes(id) ON DELETE CASCADE
);