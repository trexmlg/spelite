<?php
session_start();
require "db.php";

if (isset($_POST['save_score']) && isset($_SESSION['username'])) {
    header('Content-Type: application/json');
    $moves = isset($_POST['moves']) ? (int)$_POST['moves'] : null;
    $difficulty = isset($_POST['difficulty']) ? $_POST['difficulty'] : '';
    $time = isset($_POST['time']) ? (int)$_POST['time'] : null;

    // check if column exists
    $colCheck = $conn->prepare("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'scores' AND COLUMN_NAME = 'time_seconds'");
    $colExists = false;
    if ($colCheck) {
        $colCheck->execute();
        $colCheck->store_result();
        $colExists = $colCheck->num_rows > 0;
        $colCheck->close();
    }

    if ($time !== null && $colExists) {
        $stmt = $conn->prepare("INSERT INTO scores (player_name, moves, difficulty, time_seconds) VALUES (?, ?, ?, ?)");
        if ($stmt) {
            $stmt->bind_param("sisi", $_SESSION['username'], $moves, $difficulty, $time);
            if ($stmt->execute()) {
                echo json_encode(['success' => true]);
            } else {
                echo json_encode(['success' => false, 'message' => 'DB insert failed']);
            }
            $stmt->close();
            exit;
        }
    }

    // Try to insert without time or attempt to add column if missing
    if ($time !== null && !$colExists) {
        // try to add column, ignore errors
        @$conn->query("ALTER TABLE scores ADD COLUMN time_seconds INT DEFAULT NULL");
        // recheck
        $colCheck = $conn->prepare("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'scores' AND COLUMN_NAME = 'time_seconds'");
        if ($colCheck) {
            $colCheck->execute();
            $colCheck->store_result();
            $colExists = $colCheck->num_rows > 0;
            $colCheck->close();
        }
        if ($colExists) {
            $stmt = $conn->prepare("INSERT INTO scores (player_name, moves, difficulty, time_seconds) VALUES (?, ?, ?, ?)");
            if ($stmt) {
                $stmt->bind_param("sisi", $_SESSION['username'], $moves, $difficulty, $time);
                if ($stmt->execute()) {
                    echo json_encode(['success' => true]);
                } else {
                    echo json_encode(['success' => false, 'message' => 'DB insert failed after adding column']);
                }
                $stmt->close();
                exit;
            }
        }
    }

    // fallback insert without time
    $stmt = $conn->prepare("INSERT INTO scores (player_name, moves, difficulty) VALUES (?, ?, ?)");
    if ($stmt) {
        $stmt->bind_param("sis", $_SESSION['username'], $moves, $difficulty);
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'DB insert failed']);
        }
        $stmt->close();
    } else {
        echo json_encode(['success' => false, 'message' => 'Could not prepare statement']);
    }
    exit;
} else {
    // unauthorized
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Not authenticated']);
    exit;
}
