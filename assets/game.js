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

    grid.style.gridTemplateColumns = `repeat(${(difficulty === 'hard' ? 6 : 4)}, 85px)`;

    currentEmojiSet.forEach(emoji => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.emoji = emoji;

        card.onclick = () => {
            if (flipped.length < 2 && !card.classList.contains('flipped')) {
                card.classList.add('flipped');
                card.innerText = emoji;
                flipped.push(card);

                if (flipped.length === 2) {
                    moves++;
                    document.getElementById('move-count').innerText = moves;
                    setTimeout(check, 600);
                }
            }
        };

        grid.appendChild(card);
    });
}

function check() {
    const c1 = flipped[0];
    const c2 = flipped[1];

    if (c1.dataset.emoji === c2.dataset.emoji) {
        c1.classList.add('matched');
        c2.classList.add('matched');
        matched++;

        if (matched === currentEmojiSet.length / 2) {
            setTimeout(() => {
                saveScore(moves);
            }, 600);
        }
    } else {
        c1.classList.remove('flipped');
        c2.classList.remove('flipped');
        c1.innerText = '';
        c2.innerText = '';
    }

    flipped = [];
}

function saveScore(score) {
    const fd = new FormData();
    fd.append('save_score', '1');
    fd.append('moves', score);
    fd.append('difficulty', currentDiff);

    fetch("save_score.php", {
        method: "POST",
        body: fd
    }).then(() => location.reload());
}
