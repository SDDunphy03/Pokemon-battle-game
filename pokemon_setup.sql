DROP TABLE IF EXISTS pokemon;

CREATE TABLE pokemon (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    hp INT NOT NULL,
    attack_power INT NOT NULL,
    type VARCHAR(50) NOT NULL
);

INSERT INTO pokemon (name, image_url, hp, attack_power, type) VALUES
('Charizard', 'images/charizard.png', 100, 30, 'Fire'),
('Blastoise', 'images/blastoise.png', 110, 28, 'Water'),
('Gengar', 'images/gengar.png', 90, 32, 'Ghost'),
('Venusaur', 'images/venusaur.png', 105, 29, 'Grass'),
('Mewtwo', 'images/mewtwo.png', 120, 35, 'Psychic'),
('Machamp', 'images/machamp.png', 95, 33, 'Fighting');
