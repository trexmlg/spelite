<?php
session_start();
require "db.php";
require "leaderboard.php";
require "auth.php";
?>
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>ORACLE MEMORY</title>
<link rel="stylesheet" href="assets/style.css">
</head>
<body>

<div class="container">
<h1>ORACLE</h1>

<?php if (!isset($_SESSION['username'])): ?>

<div class="glass-panel">
<h2>AUTHENTICATION</h2>

<?php if ($error) echo "<p style='color:red'>$error</p>"; ?>
<?php if ($success) echo "<p style='color:lime'>$success</p>"; ?>

<form method="POST">
	<input name="username" required placeholder="Username">
	<input type="password" name="password" required placeholder="Password">
	<div style="height:12px"></div>
	<button class="btn-action" type="submit" name="login">LOGIN</button>
	<button class="btn-action" type="submit" name="register">REGISTER</button>
</form>
</div>

<?php else: ?>

<div style="display:flex; gap:12px; align-items:center; justify-content:space-between; flex-wrap:wrap;">
    <div id="stats" style="display:none; margin-top:0; order:0;">
        <div class="stat-box">MOVES: <span id="move-count">0</span></div>
    </div>

    <div id="setup" style="display:flex; gap:8px; flex-wrap:wrap; order:1;">
        <button class="btn-action" onclick="startGame('easy')">Easy</button>
        <button class="btn-action" onclick="startGame('medium')">Medium</button>
        <button class="btn-action" onclick="startGame('hard')">Hard</button>
    </div>

    <div class="user-box" style="order:2;">
        <div>Welcome, <b><?php echo htmlspecialchars($_SESSION['username']); ?></b></div>
        <a class="logout-btn" href="logout.php">LOGOUT</a>
    </div>
</div>

<div class="main-grid" style="margin-top:18px;">
	<div id="game-grid" class="grid" aria-live="polite"></div>

	<aside class="leaderboard" id="leaderboard" data-username="<?php echo htmlspecialchars($_SESSION['username']); ?>">
		<h2>LEADERBOARD</h2>
		<div id="timer-display" class="timer-display">00:00</div>
		<div class="lb-tabs">
			<button class="lb-btn active" data-diff="easy">Easy</button>
			<button class="lb-btn" data-diff="medium">Medium</button>
			<button class="lb-btn" data-diff="hard">Hard</button>
		</div>

		<?php foreach (['easy','medium','hard'] as $d): ?>
			<div class="lb-list <?php echo $d==='easy' ? 'active' : ''; ?>" data-diff="<?php echo $d; ?>">
				<?php $res = getTop5($conn, $d); ?>
				<?php if ($res && $res->num_rows > 0): ?>
					<?php while ($row = $res->fetch_assoc()): ?>
						<div class="lb-row">
							<div class="lb-player"><?php echo htmlspecialchars($row['player_name']); ?></div>
							<?php if (isset($row['time_seconds'])): ?>
								<div class="lb-moves"><?php echo sprintf('%02d:%02d', floor($row['time_seconds']/60), $row['time_seconds']%60); ?></div>
							<?php else: ?>
								<div class="lb-moves"><?php echo (int)$row['moves']; ?> moves</div>
							<?php endif; ?>
						</div>
					<?php endwhile; ?>
				<?php else: ?>
					<p style="opacity:.8;">No scores yet.</p>
				<?php endif; ?>
			</div>
		<?php endforeach; ?>
	</aside>
</div>

<?php endif; ?>

</div>


<script src="assets/game.js"></script>
</body>
</html>
