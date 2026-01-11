<?php
$conn = new mysqli("localhost", "root", "", "memory_game");
if ($conn->connect_error) {
    die("DB Connection Failed");
}
?>
