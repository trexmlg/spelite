const allEmojis = [
    '💎','🏆','⚡','🔥','🌑','🔱','👁️','🗝️','🪐','⚔️','🎭','🩸',
    '🔮','👺','🐉','🌌','🛰️','🧬','🛸','🧪','🛡️','👑','🌀','🧿',
    '🧨','✨','☄️','👾','🤖','🦾','🧠','🧤','🧊','🌋'
];

let flipped = [];
let matched = 0;
let moves = 0;
let currentDiff = '';
let currentEmojiSet = [];

let locked = false; // prevent interactions while checking

// Timer
let timerInterval = null;
let elapsedSeconds = 0;

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function startTimer() {
    stopTimer();
    elapsedSeconds = 0;
    const td = document.getElementById('timer-display');
    if (td) td.innerText = formatTime(elapsedSeconds);
    timerInterval = setInterval(() => {
        elapsedSeconds++;
        if (td) td.innerText = formatTime(elapsedSeconds);
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function startGame(difficulty) {
    currentDiff = difficulty;

    document.getElementById('setup').style.display = 'none';
    document.getElementById('stats').style.display = 'block';

    const grid = document.getElementById('game-grid');
    grid.innerHTML = '';

    moves = 0;
    matched = 0;
    flipped = [];

    document.getElementById('move-count').innerText = moves;

    let pairCount = (difficulty === 'easy') ? 4 : (difficulty === 'medium') ? 8 : 12;

    let shuffledPool = [...allEmojis].sort(() => 0.5 - Math.random());
    let selected = shuffledPool.slice(0, pairCount);

    currentEmojiSet = [...selected, ...selected].sort(() => 0.5 - Math.random());

    // set min card size and gap per difficulty so the cards scale proportionally
    let minSize, gap;
    // tune sizes: make Easy significantly larger, Medium slightly larger than before
    if (difficulty === 'easy') { minSize = '140px'; gap = '20px'; }
    else if (difficulty === 'medium') { minSize = '111px'; gap = '11px'; }
    else { minSize = '72px'; gap = '10px'; }

    grid.style.setProperty('--card-min', minSize);
    grid.style.setProperty('--card-gap', gap);

    // compute an appropriate number of columns so the grid doesn't leave exactly 2 cards on the last row
    const totalCards = currentEmojiSet.length;
    const minPx = parseInt(minSize, 10);
    const gapPx = parseInt(gap, 10);

    // If medium difficulty, enforce a fixed 4x4 layout (4 columns)
    if (difficulty === 'medium') {
        const cols = 4;
        grid.style.gridTemplateColumns = `repeat(${cols}, minmax(${minPx}px, 1fr))`;
    } else if (difficulty === 'hard') {
        // enforce 6 columns (6x4 for 24 cards)
        const cols = 6;
        grid.style.gridTemplateColumns = `repeat(${cols}, minmax(${minPx}px, 1fr))`;
    } else {
        // estimate how many columns fit in the current grid width
        const containerWidth = grid.clientWidth || grid.offsetWidth || (minPx * 4);
        let cols = Math.floor((containerWidth + gapPx) / (minPx + gapPx));
        if (cols < 2) cols = 2;
        if (cols > totalCards) cols = totalCards;

        // avoid leaving exactly two cards in last row by reducing columns when necessary
        while (cols > 2 && (totalCards % cols) === 2) cols--;

        grid.style.gridTemplateColumns = `repeat(${cols}, minmax(${minPx}px, 1fr))`;
    }

    currentEmojiSet.forEach(emoji => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.emoji = emoji;

        // build flip inner structure
        card.innerHTML = `
            <div class="inner">
                <div class="front"></div>
                <div class="back"><div class="emoji-badge">${emoji}</div></div>
            </div>
        `;

        const onFlip = (ev) => {
            ev.preventDefault();
            if (locked) return;
            if (flipped.length < 2 && !card.classList.contains('flipped') && !card.classList.contains('matched')) {
                card.classList.add('flipped');
                flipped.push(card);
                console.debug('Card flipped', emoji, 'flipped count', flipped.length);

                if (flipped.length === 2) {
                    locked = true;
                    moves++;
                    document.getElementById('move-count').innerText = moves;
                    // shorter delay for responsiveness
                    setTimeout(check, 400);
                }
            }
        };

        // support both mouse click and touch/pointer interactions
        card.addEventListener('click', onFlip);
        card.addEventListener('pointerdown', onFlip);


        grid.appendChild(card);
    });

    // start/reset timer when a new game starts
    startTimer();
}

function check() {
    const c1 = flipped[0];
    const c2 = flipped[1];

    if (!c1 || !c2) { locked = false; flipped = []; return; }

    if (c1.dataset.emoji === c2.dataset.emoji) {
        // match
        c1.classList.add('matched');
        c2.classList.add('matched');
        matched++;
        console.debug('Match found', c1.dataset.emoji);

        // allow further interactions
        locked = false;

        if (matched === currentEmojiSet.length / 2) {
            setTimeout(() => {
                // game finished
                stopTimer();

                // show the difficulty buttons again and hide stats
                const setupEl = document.getElementById('setup');
                const statsEl = document.getElementById('stats');
                if (setupEl) setupEl.style.display = 'flex';
                if (statsEl) statsEl.style.display = 'none';

                saveScore(moves, elapsedSeconds);
            }, 400);
        }
    } else {
        // mismatch: give a short moment for player to see, then flip back
        console.debug('No match', c1.dataset.emoji, c2.dataset.emoji);
        setTimeout(() => {
            c1.classList.remove('flipped');
            c2.classList.remove('flipped');
            locked = false;
        }, 350);
    }

    // clear flipped array
    flipped = [];
}

function saveScore(score, timeSeconds=null) {
    const fd = new FormData();
    fd.append('save_score', '1');
    fd.append('moves', score);
    fd.append('difficulty', currentDiff);
    if (timeSeconds !== null) fd.append('time', timeSeconds);

    fetch("save_score.php", {
        method: "POST",
        body: fd
    }).then(r => r.json().catch(() => ({success:false, message:'Invalid JSON'}))).then(res => {
        console.log('save_score response:', res);
        if (res && res.success) {
            // show small confirmation and update leaderboard without reload
            const el = document.createElement('div');
            el.innerText = 'Score saved';
            el.style.position = 'fixed';
            el.style.right = '16px';
            el.style.bottom = '16px';
            el.style.background = 'var(--gold)';
            el.style.color = '#000';
            el.style.padding = '8px 12px';
            el.style.borderRadius = '8px';
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 1200);

            // ensure leaderboard shows current difficulty
            setActiveTab(currentDiff);
            fetchLeaderboard(currentDiff).then(() => {
                // highlight current user if present
                const lb = document.querySelector('#leaderboard');
                const username = lb ? lb.dataset.username : null;
                if (username) {
                    document.querySelectorAll('.lb-list .lb-row').forEach(r => r.classList.remove('highlight'));
                    document.querySelectorAll('.lb-list .lb-row').forEach(r => {
                        if (r.dataset && r.dataset.player === username) r.classList.add('highlight');
                    });
                }
            });
        } else {
            alert('Could not save score: ' + (res && res.message ? res.message : 'unknown'));
        }
    }).catch(e => {
        console.error(e);
        alert('Save request failed');
    });
}

// leaderboard helpers and AJAX
async function fetchLeaderboard(diff) {
    try {
        const res = await fetch(`leaderboard_api.php?difficulty=${encodeURIComponent(diff)}`);
        const j = await res.json();
        if (!j.success) return;
        const listEl = document.querySelector(`.lb-list[data-diff="${diff}"]`);
        if (!listEl) return;
        listEl.innerHTML = '';
        if (!j.data || j.data.length === 0) {
            listEl.innerHTML = '<p style="opacity:.8;">No scores yet.</p>';
            return;
        }
        const username = document.querySelector('#leaderboard') ? document.querySelector('#leaderboard').dataset.username : null;
        j.data.forEach(row => {
            const rr = document.createElement('div');
            rr.className = 'lb-row';
            rr.dataset.player = row.player_name;
            if (username && username === row.player_name) rr.classList.add('highlight');
            const left = document.createElement('div');
            left.className = 'lb-player';
            left.innerText = row.player_name;
            const right = document.createElement('div');
            right.className = 'lb-moves';
            if (row.time_seconds !== null && row.time_seconds !== undefined) {
                const m = Math.floor(row.time_seconds/60);
                const s = row.time_seconds % 60;
                right.innerText = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
            } else {
                right.innerText = (row.moves !== undefined ? row.moves + ' moves' : '—');
            }
            rr.appendChild(left);
            rr.appendChild(right);
            listEl.appendChild(rr);
        });
    } catch (e) {
        console.error('fetchLeaderboard failed', e);
    }
}

function setActiveTab(diff) {
    document.querySelectorAll('.lb-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === diff));
    document.querySelectorAll('.lb-list').forEach(list => list.classList.toggle('active', list.dataset.diff === diff));
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.lb-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const diff = btn.dataset.diff;
            setActiveTab(diff);
            fetchLeaderboard(diff);
        });
    });

    // populate all diffs on load
    document.querySelectorAll('.lb-btn').forEach(b => fetchLeaderboard(b.dataset.diff));
});
