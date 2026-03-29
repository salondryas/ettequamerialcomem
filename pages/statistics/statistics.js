// pages/statistics/statistics.js

// ─── DONNÉES PATIENTS ───────────────────────────────────────────────────────
const PATIENTS = {
    marcel: {
        sessions: [
            {
                date: "23/03/2026", time: "10h15", duration: 12,
                game: "Mémoire & Réminiscence",
                score: { correct: 4, total: 6 },
                errors: [
                    { label: "Hélène confondue avec Isabelle", category: "faces" },
                    { label: "Photo de mariage non reconnue",   category: "souvenirs" }
                ],
                anxiety: "Apaisé",   anxietyLevel: 1,
                assistance: false
            },
            {
                date: "22/03/2026", time: "14h30", duration: 5,
                game: "Associations du Quotidien",
                score: { correct: 2, total: 4 },
                errors: [
                    { label: "Bouilloire confondue avec Cafetière", category: "objects" },
                    { label: "Sousplat confondu avec Assiette",     category: "objects" }
                ],
                anxiety: "Agité",    anxietyLevel: 4,
                assistance: true
            },
            {
                date: "20/03/2026", time: "10h00", duration: 15,
                game: "Mémoire & Réminiscence",
                score: { correct: 7, total: 10 },
                errors: [
                    { label: "Tante Hélène non reconnue",           category: "faces" },
                    { label: "Lieu de vacances non identifié",       category: "souvenirs" },
                    { label: "Poêle confondue avec Casserole",       category: "objects" }
                ],
                anxiety: "Très apaisé", anxietyLevel: 1,
                assistance: false
            },
            {
                date: "18/03/2026", time: "10h30", duration: 10,
                game: "Mémoire & Réminiscence",
                score: { correct: 3, total: 6 },
                errors: [
                    { label: "Cousin Pierre non reconnu",           category: "faces" },
                    { label: "Cousin Pierre confondu avec Bernard",  category: "faces" },
                    { label: "Maison d'enfance non reconnue",        category: "souvenirs" }
                ],
                anxiety: "Légèrement agité", anxietyLevel: 3,
                assistance: true
            },
            {
                date: "16/03/2026", time: "09h45", duration: 14,
                game: "Associations du Quotidien",
                score: { correct: 3, total: 4 },
                errors: [
                    { label: "Cafetière confondue avec Bouilloire",  category: "objects" }
                ],
                anxiety: "Calme",    anxietyLevel: 2,
                assistance: false
            }
        ]
    },
    jean: {
        sessions: [
            {
                date: "23/03/2026", time: "09h00", duration: 18,
                game: "Associations du Quotidien",
                score: { correct: 6, total: 8 },
                errors: [
                    { label: "Bouilloire confondue avec Cafetière",  category: "objects" },
                    { label: "Sousplat confondu avec Soucoupe",       category: "objects" }
                ],
                anxiety: "Calme",    anxietyLevel: 1,
                assistance: false
            },
            {
                date: "21/03/2026", time: "09h30", duration: 20,
                game: "Mémoire & Réminiscence",
                score: { correct: 5, total: 8 },
                errors: [
                    { label: "Tante Marie non reconnue",             category: "faces" },
                    { label: "Tante Marie confondue avec voisine",    category: "faces" },
                    { label: "Lieu de mariage non identifié",         category: "souvenirs" }
                ],
                anxiety: "Légèrement préoccupé", anxietyLevel: 2,
                assistance: true
            },
            {
                date: "19/03/2026", time: "10h00", duration: 22,
                game: "Associations du Quotidien",
                score: { correct: 8, total: 10 },
                errors: [
                    { label: "Casserole confondue avec Poêle",        category: "objects" },
                    { label: "Verre confondu avec Tasse",              category: "objects" }
                ],
                anxiety: "Très apaisé", anxietyLevel: 1,
                assistance: false
            }
        ]
    },
    paul: {
        sessions: [
            {
                date: "22/03/2026", time: "16h00", duration: 25,
                game: "Mémoire & Réminiscence",
                score: { correct: 11, total: 12 },
                errors: [
                    { label: "Photo de vacances lieu imprécis",       category: "souvenirs" }
                ],
                anxiety: "Très enthousiaste", anxietyLevel: 1,
                assistance: false
            },
            {
                date: "19/03/2026", time: "15h30", duration: 28,
                game: "Associations du Quotidien",
                score: { correct: 13, total: 14 },
                errors: [
                    { label: "Poêle confondue avec Casserole",        category: "objects" }
                ],
                anxiety: "Calme",    anxietyLevel: 1,
                assistance: false
            }
        ]
    }
};

// ─── CONSTANTES SVG DONUT ───────────────────────────────────────────────────
const R   = 50;
const C   = 2 * Math.PI * R; // ≈ 314.16

// ─── INIT ────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('patient-select');
    sel.addEventListener('change', e => loadPatient(e.target.value));
    loadPatient('marcel');
});

// ─── CHARGEMENT PATIENT ──────────────────────────────────────────────────────
function loadPatient(id) {
    const { sessions } = PATIENTS[id];
    renderDonuts(sessions);
    renderSessions(sessions);
}

// ─── DONUTS ──────────────────────────────────────────────────────────────────
function renderDonuts(sessions) {

    // ── Donut 1 : Taux de réussite ──
    const totalCorrect = sessions.reduce((s, x) => s + x.score.correct, 0);
    const totalQ       = sessions.reduce((s, x) => s + x.score.total,   0);
    const successPct   = totalQ ? Math.round((totalCorrect / totalQ) * 100) : 0;

    setDonut('donut-success-fill', successPct, '#6B8F71');
    document.getElementById('donut-success-pct').textContent = successPct;
    document.getElementById('donut-success-sub').textContent =
        `${totalCorrect} bonnes réponses sur ${totalQ}`;

    // ── Donut 2 : Répartition des erreurs ──
    const allErrors = sessions.flatMap(s => s.errors);
    const total     = allErrors.length || 1;
    const faces     = allErrors.filter(e => e.category === 'faces').length;
    const objects   = allErrors.filter(e => e.category === 'objects').length;
    const souvenirs = allErrors.filter(e => e.category === 'souvenirs').length;

    const pFaces = Math.round((faces     / total) * 100);
    const pObj   = Math.round((objects   / total) * 100);
    const pSouv  = Math.round((souvenirs / total) * 100);

    setMultiDonut([
        { id: 'donut-err-faces',     pct: pFaces, color: '#E07070' },
        { id: 'donut-err-objects',   pct: pObj,   color: '#D4A96A' },
        { id: 'donut-err-souvenirs', pct: pSouv,  color: '#7B9FD4' }
    ]);
    document.getElementById('donut-err-total').textContent = allErrors.length;
    document.getElementById('leg-faces').textContent     = `Proches ${pFaces} %`;
    document.getElementById('leg-objects').textContent   = `Objets ${pObj} %`;
    document.getElementById('leg-souvenirs').textContent = `Souvenirs ${pSouv} %`;

    // ── Donut 3 : Répartition par jeu ──
    const totalSess = sessions.length;
    const sessA     = sessions.filter(s => s.game === 'Associations du Quotidien').length;
    const sessB     = sessions.filter(s => s.game === 'Mémoire & Réminiscence').length;
    const pA        = Math.round((sessA / totalSess) * 100);
    const pB        = Math.round((sessB / totalSess) * 100);

    setMultiDonut([
        { id: 'donut-game-a', pct: pA, color: '#D4A96A' },
        { id: 'donut-game-b', pct: pB, color: '#6B8F71'  }
    ]);
    document.getElementById('donut-sessions-total').textContent = totalSess;
    document.getElementById('leg-gameA').textContent = `Associations ${pA} %`;
    document.getElementById('leg-gameB').textContent = `Mémoire ${pB} %`;
}

// Donut simple (1 arc)
function setDonut(id, pct, color) {
    const el  = document.getElementById(id);
    const arc = (pct / 100) * C;
    el.style.stroke           = color;
    el.style.strokeDasharray  = `${arc} ${C}`;
    el.style.strokeDashoffset = C * 0.25; // départ à 12h
}

// Donut multi-segments
function setMultiDonut(segments) {
    let offset = C * 0.25; // départ à 12h
    segments.forEach(seg => {
        const el  = document.getElementById(seg.id);
        const arc = (seg.pct / 100) * C;
        el.style.stroke           = seg.color;
        el.style.strokeDasharray  = `${arc} ${C}`;
        el.style.strokeDashoffset = -offset + C * 0.25;
        offset += arc;
    });
}

// ─── LISTE DES SESSIONS ──────────────────────────────────────────────────────
function renderSessions(sessions) {
    const list = document.getElementById('sessions-list');
    const count = document.getElementById('sessions-count');
    list.innerHTML = '';
    count.textContent = `(${sessions.length})`;

    sessions.forEach(session => {
        const pct      = Math.round((session.score.correct / session.score.total) * 100);
        const scoreClass = pct >= 70 ? 'score-good' : pct >= 50 ? 'score-mid' : 'score-low';
        const anxClass   = anxietyClass(session.anxietyLevel);

        const errorsHtml = session.errors.length
            ? session.errors.map(e => `
                <li class="error-item error-${e.category}">
                    <span class="error-dot"></span>
                    ${e.label}
                </li>`).join('')
            : '<li class="error-none">Aucune erreur ✓</li>';

        const card = document.createElement('div');
        card.className = 'session-card';
        card.innerHTML = `
            <div class="session-card-header">
                <div class="session-meta">
                    <span class="session-date">${session.date} à ${session.time}</span>
                    <span class="session-game">${session.game}</span>
                </div>
                <div class="session-badges">
                    <span class="badge-duration">${session.duration} min</span>
                    <span class="badge-score ${scoreClass}">${session.score.correct}/${session.score.total} — ${pct} %</span>
                </div>
            </div>

            <div class="session-card-body">
                <div class="session-col">
                    <h4 class="col-title">Erreurs fréquentes</h4>
                    <ul class="errors-list">${errorsHtml}</ul>
                </div>
                <div class="session-col">
                    <h4 class="col-title">Aide apportée</h4>
                    <p class="assistance-val ${session.assistance ? 'asst-yes' : 'asst-no'}">
                        ${session.assistance ? 'Oui — guidage requis' : 'Non — autonome'}
                    </p>
                    <p class="anxiety-mention">État observé : ${session.anxiety}</p>
                </div>
            </div>
        `;
        list.appendChild(card);
    });
}

function anxietyClass(level) {
    return ['', 'anx-1', 'anx-2', 'anx-3', 'anx-4', 'anx-5'][level] || 'anx-2';
}
