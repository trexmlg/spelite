# memory_game — Setup Instructions

Quick steps to create the database and test the app locally (Laragon).

1) Start Laragon
   - Open Laragon and start **Apache** and **MySQL** (or click **Start All**).

2) Import the SQL file
   - Open phpMyAdmin: http://localhost/phpmyadmin
   - Click the **SQL** tab, paste the contents of `setup.sql` or use the **Import** feature to upload `setup.sql` from the project directory.

   OR via command line:
   ```sh
   mysql -u root -p < setup.sql
   # (Laragon usually uses an empty password, just press Enter when prompted)
   ```

3) Verify
   - After import, visit: http://localhost/memory_game/
   - Register a new user and play a quick game — the timer & leaderboard should work.

4) Troubleshooting
   - If you get a DB connection error, ensure MySQL is running and check `db.php` credentials.
   - To see PHP errors during development, temporarily enable error display at the top of `index.php`:
     ```php
     ini_set('display_errors', 1);
     ini_set('display_startup_errors', 1);
     error_reporting(E_ALL);
     ```

If you want, I can also insert a test user with a known password so you can log in immediately — would you like that?