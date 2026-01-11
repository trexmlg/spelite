<?php
session_start();
require "db.php";

if (isset($_POST['save_score']) && isset($_SESSION['username'])) {
    $stmt = $conn->prepare("INSERT INTO scores (player_name, moves, difficulty) VALUES (?, ?, ?)");
    $stmt->bind_param("sis", $_SESSION['username'], $_POST['moves'], $_POST['difficulty']);
    $stmt->execute();
}
