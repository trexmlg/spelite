-- memory_game setup SQL
-- Run this in phpMyAdmin (SQL tab) or via mysql CLI

CREATE DATABASE IF NOT EXISTS `memory_game` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `memory_game`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `scores` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `player_name` VARCHAR(100),
  `moves` INT,
  `difficulty` VARCHAR(20),
  `time_seconds` INT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Optional: sample data (uncomment to use)
-- INSERT INTO users (username, password) VALUES ('test', '$2y$10$examplehashplaceholder');
-- INSERT INTO scores (player_name, moves, difficulty, time_seconds) VALUES ('test', 12, 'easy', 45);
