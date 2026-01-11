<?php
function getTop5($conn, $diff) {
    $stmt = $conn->prepare("SELECT player_name, moves FROM scores WHERE difficulty = ? ORDER BY moves ASC LIMIT 5");
    $stmt->bind_param("s", $diff);
    $stmt->execute();
    return $stmt->get_result();
}
?>
