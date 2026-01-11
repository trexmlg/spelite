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
<br><br>
<button type="submit" name="login">LOGIN</button>
<button type="submit" name="register">REGISTER</button>
</form>
</div>

<?php else: ?>

<p>Welcome, <b><?php echo htmlspecialchars($_SESSION['username']); ?></b>
 | <a href="logout.php">LOGOUT</a></p>

<div id="setup">
<button onclick="startGame('easy')">Easy</button>
<button onclick="startGame('medium')">Medium</button>
<button onclick="startGame('hard')">Hard</button>
</div>

<div id="stats" style="display:none;">
<h2>MOVES: <span id="move-count">0</span></h2>
</div>

<div id="game-grid" class="grid"></div>

<?php endif; ?>

</div>

<script src="assets/game.js"></script>
</body>
</html>
