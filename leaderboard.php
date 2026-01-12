<?php
function getTop5($conn, $diff) {
    // Prefer ordering by time_seconds when available, fallback to moves
    $colCheck = $conn->prepare("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'scores' AND COLUMN_NAME = 'time_seconds'");
    $colExists = false;
    if ($colCheck) {
        $colCheck->execute();
        $colCheck->store_result();
        $colExists = $colCheck->num_rows > 0;
        $colCheck->close();
    }

    if ($colExists) {
        // Order by time_seconds when present, else put them after (large value) then fallback to moves
        $stmt = $conn->prepare("SELECT player_name, moves, time_seconds FROM scores WHERE difficulty = ? ORDER BY (CASE WHEN time_seconds IS NOT NULL THEN time_seconds ELSE 999999 END) ASC, moves ASC LIMIT 5");
    } else {
        $stmt = $conn->prepare("SELECT player_name, moves FROM scores WHERE difficulty = ? ORDER BY moves ASC LIMIT 5");
    }

    if (!$stmt) return false;
    $stmt->bind_param("s", $diff);
    $stmt->execute();
    $res = $stmt->get_result();
    $stmt->close();
    return $res;
}
?>
