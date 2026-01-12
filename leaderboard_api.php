<?php
header('Content-Type: application/json');
require "db.php";
require "leaderboard.php";

$diff = isset($_GET['difficulty']) ? $_GET['difficulty'] : '';
if (!$diff) {
    echo json_encode(['success' => false, 'message' => 'Missing difficulty']);
    exit;
}

$res = getTop5($conn, $diff);
if (!$res) {
    echo json_encode(['success' => false, 'message' => 'Query failed']);
    exit;
}

$out = [];
while ($row = $res->fetch_assoc()) {
    $out[] = $row; // contains player_name, moves and maybe time_seconds
}

echo json_encode(['success' => true, 'data' => $out]);
exit;

?>
