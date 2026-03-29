document.addEventListener('DOMContentLoaded', () => {
    const activePatientId = sessionStorage.getItem('activePatient') || 'marcel';
    const activePatientName = `${activePatientId.charAt(0).toUpperCase()}${activePatientId.slice(1)}`;
    const rounds = [
        {
            sourceLabel: 'Souvenir partage',
            caption: 'Photo de famille',
            question: 'Comment ouvrir ce souvenir sans mettre en echec ?',
            helper: 'Prenez d abord quelques secondes pour regarder ensemble, puis choisissez une posture douce.',
            supportIntro: 'L aidant peut ouvrir la scene sans verifier. Il suffit souvent d un detail concret ou d un silence.',
            patientNote: 'Une personne, un moment ou un simple “on regarde” sont deja des reponses valables.',
            visual: {
                type: 'image',
                src: '../../assets/pictuers/memory/photo_famille.png',
                alt: 'Photo de famille'
            },
            supportActions: [
                { label: 'Laisser quelques secondes de silence', coach: 'Le silence laisse la place au souvenir avant de relancer.' },
                { label: 'Nommer un detail concret de la photo', coach: 'Nommer un seul detail aide a entrer dans l image sans pression.' },
                { label: 'Poser une question tres ouverte', coach: 'Une question large garde la conversation du cote de l evocation.' }
            ],
            patientChoices: [
                { label: 'Cela me rappelle quelqu un', feedback: 'Tres bien. Vous pouvez rester sur cette personne sans chercher a valider le nom exact.' },
                { label: 'Cela me rappelle un moment ancien', feedback: 'Parfait. Restez sur l ambiance, la saison ou le lieu si cela aide.' },
                { label: 'On peut juste regarder ensemble', feedback: 'Tres bien aussi. Regarder la photo ensemble est deja un bon moment duo.' }
            ],
            assistedResponse: 'L aidant peut repondre avec lui en disant par exemple: “On dirait une belle photo de famille.”',
            skipResponse: 'Passer ce souvenir est aussi une bonne facon de proteger le confort de la seance.',
            nudge: 'Si rien ne vient, l aidant peut choisir “Je reponds avec lui” ou passer sans insister.'
        },
        {
            sourceLabel: 'Souvenir musical',
            caption: 'Chanson connue',
            question: 'Comment accompagner ce moment musical a deux ?',
            helper: 'Laissez la musique agir avant de demander quelque chose. L emotion peut venir avant les mots.',
            supportIntro: 'Avec la musique, on peut d abord ecouter, puis seulement ensuite proposer une relance simple.',
            patientNote: 'Une emotion, un lieu, une personne ou le simple plaisir d ecouter ensemble sont deja des reponses utiles.',
            visual: {
                type: 'audio',
                src: '../../assets/audios/la-boheme.mp3',
                title: 'La Boheme',
                text: 'Un souvenir musical peut rouvrir une ambiance ou une epoque.'
            },
            supportActions: [
                { label: 'Ecouter quelques secondes sans parler', coach: 'Laisser la musique exister d abord rend souvent la relance plus douce.' },
                { label: 'Demander si la melodie lui parle', coach: 'Une question simple sur la sensation de familiarite suffit largement.' },
                { label: 'Partager un souvenir commun', coach: 'L aidant peut offrir un repere personnel sans exiger une reponse precise.' }
            ],
            patientChoices: [
                { label: 'Cette musique me parle', feedback: 'Tres bien. Vous pouvez demander ou elle etait souvent entendue, sans corriger.' },
                { label: 'Cela me fait penser a un moment', feedback: 'Parfait. Restez sur le moment evoque plutot que sur les details exacts.' },
                { label: 'On continue juste a ecouter', feedback: 'Excellente option. Le duo peut aussi se vivre dans l ecoute seule.' }
            ],
            assistedResponse: 'L aidant peut dire doucement ce que la musique lui rappelle, pour soutenir sans prendre la place.',
            skipResponse: 'Si la musique ne convient pas aujourd hui, mieux vaut passer a un support plus apaisant.',
            nudge: 'Le mode duo accepte aussi un simple temps d ecoute sans reponse verbale.'
        },
        {
            sourceLabel: 'Repere de reminiscence',
            caption: 'Photo de mariage',
            question: 'Comment faire exister ce souvenir sans le transformer en verification ?',
            helper: 'Preferez ce qui ouvre l evocation: un detail, une ambiance, une fete, une tenue, un lieu.',
            supportIntro: 'L aidant peut decrire ce qu il voit avant de demander ce qui revient, au lieu de tester la reconnaissance.',
            patientNote: 'Se souvenir de l ambiance ou d une fete est deja suffisant. La precision n est pas l objectif.',
            visual: {
                type: 'image',
                src: '../../assets/pictuers/memory/photo_mariage.png',
                alt: 'Photo de mariage'
            },
            supportActions: [
                { label: 'Decrire d abord ce qui est visible', coach: 'La description calme l enjeu de bonne reponse et ouvre l image.' },
                { label: 'Rester sur l ambiance de fete', coach: 'Parler d ambiance ou de tenue peut etre plus accessible que nommer les personnes.' },
                { label: 'Passer si la tension monte', coach: 'Savoir interrompre protege la relation et la dignite du patient.' }
            ],
            patientChoices: [
                { label: 'Je reconnais quelque chose', feedback: 'Tres bien. Laissez venir ce qui est reconnu, meme si cela reste partiel.' },
                { label: 'Cela me fait penser a une fete', feedback: 'C est une tres bonne entree. Restez sur l ambiance et l emotion du moment.' },
                { label: 'On peut changer de souvenir', feedback: 'Tres bien. Changer de support est parfois la meilleure option.' }
            ],
            assistedResponse: 'L aidant peut repondre avec lui en restant sur une phrase douce et descriptive.',
            skipResponse: 'Passer au souvenir suivant est ici une tres bonne facon de proteger le moment partage.',
            nudge: 'Si ce souvenir touche trop, le mode duo doit aider a changer de support rapidement.'
        }
    ];

    const patientNameEl = document.getElementById('duo-patient-name');
    const patientPill = document.getElementById('duo-patient-pill');
    const counterEl = document.getElementById('duo-counter');
    const sourceEl = document.getElementById('duo-source');
    const captionEl = document.getElementById('duo-caption');
    const mediaContainer = document.getElementById('media-container');
    const questionText = document.getElementById('question-text');
    const helperEl = document.getElementById('shared-helper');
    const supportIntro = document.getElementById('support-intro');
    const supportList = document.getElementById('support-list');
    const patientChoices = document.getElementById('choices-accueilli');
    const patientNote = document.getElementById('patient-note');
    const feedbackOverlay = document.getElementById('duo-feedback');
    const feedbackIcon = document.getElementById('feedback-icon');
    const feedbackMessage = document.getElementById('feedback-message');
    const feedbackSubmessage = document.getElementById('feedback-submessage');
    const btnNext = document.getElementById('btn-next');
    const btnAnswerWith = document.getElementById('btn-answer-with');
    const btnPassRound = document.getElementById('btn-pass-round');

    let currentRoundIndex = 0;
    let selectedSupportIndex = null;
    let nudgeTimer = null;

    if (patientNameEl) patientNameEl.textContent = activePatientName;
    if (patientPill) patientPill.textContent = activePatientName;

    localStorage.setItem('selectedPatient', activePatientName);
    sessionStorage.setItem('mc_lastSessionTitle', 'Réminiscence accompagnée en duo');
    sessionStorage.setItem('mc_lastSessionNote', 'Suggestions pour l aidant, relances douces et partage du souvenir sans correction frontale.');
    if (!sessionStorage.getItem('mc_sessionStart')) {
        sessionStorage.setItem('mc_sessionStart', Date.now().toString());
    }

    function loadRound(index) {
        const round = rounds[index];
        selectedSupportIndex = null;

        counterEl.textContent = `Moment ${index + 1} / ${rounds.length}`;
        sourceEl.textContent = round.sourceLabel;
        captionEl.textContent = round.caption;
        questionText.textContent = round.question;
        helperEl.textContent = round.helper;
        supportIntro.textContent = round.supportIntro;
        patientNote.textContent = round.patientNote;

        renderMedia(round.visual);
        renderSupport(round.supportActions);
        renderChoices(round.patientChoices);

        feedbackOverlay.classList.add('hidden');
        startNudge(round.nudge);
    }

    function renderMedia(visual) {
        if (visual.type === 'image') {
            mediaContainer.innerHTML = `<img src="${visual.src}" alt="${visual.alt}" class="duo-media-img">`;
            return;
        }

        mediaContainer.innerHTML = `
            <div class="audio-container">
                <span class="audio-container__icon" aria-hidden="true">🎵</span>
                <h3 class="audio-container__title">${visual.title}</h3>
                <p>${visual.text}</p>
                <audio controls src="${visual.src}"></audio>
            </div>
        `;
    }

    function renderSupport(actions) {
        supportList.innerHTML = '';

        actions.forEach((action, index) => {
            const button = document.createElement('button');
            button.className = 'support-btn';
            button.type = 'button';
            button.textContent = action.label;
            button.addEventListener('click', () => {
                selectedSupportIndex = index;
                [...supportList.querySelectorAll('.support-btn')].forEach((node) => node.classList.remove('selected'));
                button.classList.add('selected');
            });
            supportList.appendChild(button);
        });
    }

    function renderChoices(choices) {
        patientChoices.innerHTML = '';

        choices.forEach((choice, index) => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.type = 'button';
            button.textContent = choice.label;
            button.addEventListener('click', () => {
                [...patientChoices.querySelectorAll('.choice-btn')].forEach((node) => {
                    node.classList.remove('selected');
                    node.disabled = true;
                });
                button.classList.add('selected');
                showFeedback('patient', choice);
            });
            patientChoices.appendChild(button);
        });
    }

    function showFeedback(mode, payload) {
        stopNudge();
        const round = rounds[currentRoundIndex];
        const support = selectedSupportIndex !== null
            ? round.supportActions[selectedSupportIndex]
            : { coach: 'Rester sur une relance tres simple et non evaluative aide souvent davantage qu une correction.' };

        if (mode === 'patient') {
            feedbackIcon.textContent = '💬';
            feedbackMessage.textContent = 'On continue doucement';
            feedbackSubmessage.textContent = `${payload.feedback} ${support.coach}`;
        } else if (mode === 'assist') {
            feedbackIcon.textContent = '🤝';
            feedbackMessage.textContent = 'L aidant peut porter la relance';
            feedbackSubmessage.textContent = `${support.coach} ${round.assistedResponse}`;
        } else {
            feedbackIcon.textContent = '🫶';
            feedbackMessage.textContent = 'On protege le confort du moment';
            feedbackSubmessage.textContent = round.skipResponse;
        }

        btnNext.textContent = currentRoundIndex === rounds.length - 1
            ? 'Terminer la seance'
            : 'Passer au souvenir suivant';
        feedbackOverlay.classList.remove('hidden');
    }

    function startNudge(text) {
        stopNudge();
        nudgeTimer = window.setTimeout(() => {
            patientNote.textContent = text;
        }, 14000);
    }

    function stopNudge() {
        window.clearTimeout(nudgeTimer);
    }

    btnAnswerWith.addEventListener('click', () => {
        showFeedback('assist');
    });

    btnPassRound.addEventListener('click', () => {
        showFeedback('skip');
    });

    btnNext.addEventListener('click', () => {
        currentRoundIndex += 1;

        if (currentRoundIndex < rounds.length) {
            loadRound(currentRoundIndex);
        } else {
            window.location.href = 'game-end.html';
        }
    });

    loadRound(0);
});
