const MEMORY_ASSET_PATH = '../../assets/pictuers/memory/';

document.addEventListener('DOMContentLoaded', () => {
    const activePatientId = sessionStorage.getItem('activePatient') || 'marcel';
    const activePatientName = `${activePatientId.charAt(0).toUpperCase()}${activePatientId.slice(1)}`;
    const themes = loadPatientThemes(activePatientName);
    const personalItems = buildPersonalItems(activePatientName, themes);
    const sessionItems = buildSessionItems(personalItems, buildGenericItems(themes));

    localStorage.setItem('selectedPatient', activePatientName);
    sessionStorage.setItem('mc_lastSessionTitle', 'Mémoire & Réminiscence');
    sessionStorage.setItem('mc_lastSessionNote', 'Souvenirs personnels ou generiques, relances douces et aucune verification brutale.');
    if (!sessionStorage.getItem('mc_sessionStart')) {
        sessionStorage.setItem('mc_sessionStart', Date.now().toString());
    }

    const patientPill = document.getElementById('patient-pill');
    const frameEl = document.getElementById('memory-frame');
    const captionEl = document.getElementById('memory-caption');
    const questionEl = document.getElementById('memory-question');
    const helperEl = document.getElementById('memory-helper');
    const promptsEl = document.getElementById('memory-prompts');
    const supportBoxEl = document.getElementById('memory-support-box');
    const choicesContainer = document.getElementById('choices-container');
    const feedbackEl = document.getElementById('feedback');
    const counterEl = document.getElementById('memory-counter');
    const sourceEl = document.getElementById('memory-source');
    const hintButton = document.getElementById('btn-soft-hint');
    const skipButton = document.getElementById('btn-passer');

    let currentIndex = 0;
    let currentHintIndex = 0;
    let reminderTimer = null;
    let settleTimer = null;

    if (patientPill) patientPill.textContent = activePatientName;

    function renderItem(index) {
        const item = sessionItems[index];
        feedbackEl.hidden = true;
        currentHintIndex = 0;

        counterEl.textContent = `Souvenir ${index + 1} / ${sessionItems.length}`;
        sourceEl.textContent = item.sourceLabel;
        captionEl.textContent = item.caption;
        questionEl.textContent = item.question;
        helperEl.textContent = item.helper;
        supportBoxEl.textContent = item.supportText;
        promptsEl.innerHTML = item.prompts
            .map((prompt, promptIndex) => `<span class="memory-prompt${promptIndex === 0 ? ' is-active' : ''}">${prompt}</span>`)
            .join('');

        renderVisual(item);
        renderChoices(item);
        startTimers(item);
    }

    function renderVisual(item) {
        if (item.visual.type === 'image') {
            frameEl.innerHTML = `<img src="${item.visual.src}" alt="${item.visual.alt}" class="memory-photo">`;
            return;
        }

        if (item.visual.type === 'audio') {
            frameEl.innerHTML = `
                <div class="memory-audio">
                    <span class="memory-audio__icon" aria-hidden="true">🎵</span>
                    <h3 class="memory-audio__title">${item.visual.title}</h3>
                    <p class="memory-audio__text">${item.visual.text}</p>
                    <audio controls src="${item.visual.src}"></audio>
                </div>
            `;
            return;
        }

        frameEl.innerHTML = `
            <div class="memory-tile${item.source === 'personal' ? ' memory-tile--personal' : ''}">
                <span class="memory-tile__icon" aria-hidden="true">${item.visual.icon}</span>
                <span class="memory-tile__label">${item.visual.title}</span>
            </div>
        `;
    }

    function renderChoices(item) {
        choicesContainer.innerHTML = '';

        item.choices.forEach((choice) => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.type = 'button';
            button.textContent = choice.label;
            button.addEventListener('click', () => handleChoice(choice, button));
            choicesContainer.appendChild(button);
        });
    }

    function handleChoice(choice, button) {
        stopTimers();
        [...choicesContainer.querySelectorAll('.choice-btn')].forEach((node) => {
            node.disabled = true;
            node.classList.remove('selected');
        });
        button.classList.add('selected');
        showFeedback(choice.feedback);
        window.setTimeout(nextItem, 2200);
    }

    function showSoftHint() {
        const item = sessionItems[currentIndex];
        const prompts = [...promptsEl.querySelectorAll('.memory-prompt')];
        const hint = item.softHints[currentHintIndex] || item.softHints[item.softHints.length - 1];

        prompts.forEach((node, index) => {
            node.classList.toggle('is-active', index <= currentHintIndex);
        });
        supportBoxEl.textContent = hint;

        if (currentHintIndex < item.softHints.length - 1) {
            currentHintIndex += 1;
        }
    }

    function startTimers(item) {
        stopTimers();
        reminderTimer = window.setTimeout(() => {
            showSoftHint();
        }, 12000);
        settleTimer = window.setTimeout(() => {
            supportBoxEl.textContent = item.settleText;
        }, 24000);
    }

    function stopTimers() {
        window.clearTimeout(reminderTimer);
        window.clearTimeout(settleTimer);
    }

    function showFeedback(message) {
        feedbackEl.textContent = message;
        feedbackEl.hidden = false;
    }

    function nextItem() {
        currentIndex += 1;
        if (currentIndex >= sessionItems.length) {
            window.location.href = 'game-end.html';
            return;
        }
        renderItem(currentIndex);
    }

    hintButton.addEventListener('click', () => {
        showSoftHint();
    });

    skipButton.addEventListener('click', () => {
        stopTimers();
        showFeedback('Tres bien. On laisse ce souvenir et on passe au suivant sans insister.');
        window.setTimeout(nextItem, 1700);
    });

    renderItem(0);
});

function loadPatientThemes(patientName) {
    try {
        const raw = localStorage.getItem(`mc_profile_${patientName}`);
        const profile = raw ? JSON.parse(raw) : null;
        return profile?.themes?.length ? profile.themes : ['famille', 'quotidien'];
    } catch (error) {
        return ['famille', 'quotidien'];
    }
}

function buildGenericItems(themes) {
    const items = [
        {
            source: 'generic',
            sourceLabel: 'Repere generique',
            caption: 'Photo de famille',
            question: 'Qu est-ce qui revient en premier quand vous regardez cette scene ?',
            helper: 'Une personne, un moment ancien, une impression ou simplement un sourire suffisent.',
            supportText: 'On peut commencer par nommer un visage, une ambiance ou juste dire que cette scene semble familiere.',
            settleText: 'Si rien ne vient, on peut rester encore quelques secondes sur la photo ou passer doucement.',
            prompts: ['Une personne connue', 'Un moment de reunion', 'Une ambiance de maison'],
            softHints: [
                'Vous pouvez simplement dire si cette photo semble chaleureuse ou familiere.',
                'On peut aussi nommer un seul detail visible, sans chercher plus loin.',
                'Rester avec l image quelques secondes est deja une bonne reponse.'
            ],
            visual: {
                type: 'image',
                src: `${MEMORY_ASSET_PATH}photo_famille.png`,
                alt: 'Photo de famille'
            },
            choices: [
                { label: 'Une personne ou un proche me vient', feedback: 'Tres bien. On peut rester sur cette personne sans chercher a etre plus precis.' },
                { label: 'Un moment ancien ou une reunion me revient', feedback: 'D accord. Restons sur ce moment et voyons ce que l ambiance fait revenir.' },
                { label: 'Je prefere regarder encore un peu', feedback: 'Tres bien. Regarder ensemble est deja une facon d habiter le souvenir.' }
            ]
        },
        {
            source: 'generic',
            sourceLabel: 'Repere generique',
            caption: 'Ancienne radio',
            question: 'Ce support vous fait penser a quoi en premier ?',
            helper: 'Vous pouvez dire si cela rappelle une musique, une habitude ou un moment de la journee.',
            supportText: 'Le souvenir peut venir par une sensation, pas seulement par un nom precis.',
            settleText: 'On peut aussi se contenter d imaginer la voix, la musique ou la piece ou cet objet se trouvait.',
            prompts: ['Une chanson connue', 'Les nouvelles', 'Une piece de la maison'],
            softHints: [
                'Pensez simplement a une voix, une melodie ou un bruit familier.',
                'Vous pouvez aussi imaginer ou cet objet etait pose chez vous.',
                'S il ne parle pas tout de suite, on peut rester sur l ambiance.'
            ],
            visual: {
                type: 'image',
                src: `${MEMORY_ASSET_PATH}photo_radio.png`,
                alt: 'Ancienne radio'
            },
            choices: [
                { label: 'Une musique ou une voix me revient', feedback: 'Tres bien. On peut rester sur cette voix ou cette musique sans la nommer precisement.' },
                { label: 'Une habitude de la maison me revient', feedback: 'D accord. Cela peut suffire pour ouvrir un souvenir de piece, d heure ou de rituel.' },
                { label: 'Je prefere rester sur l objet', feedback: 'Tres bien. Regarder cet objet calmement peut deja faire travailler la reminiscence.' }
            ]
        },
        {
            source: 'generic',
            sourceLabel: 'Repere generique',
            caption: 'Souvenir musical connu',
            question: 'Qu est-ce que cette musique peut ouvrir comme souvenir ?',
            helper: 'Laissez simplement venir une emotion, un lieu ou une personne si quelque chose se presente.',
            supportText: 'Avec la musique, l emotion peut arriver avant les mots. C est deja utile.',
            settleText: 'On peut aussi ecouter quelques secondes de plus, sans rien demander de plus pour le moment.',
            prompts: ['Une emotion', 'Un lieu', 'Une personne'],
            softHints: [
                'Vous pouvez juste dire si cette musique semble douce, joyeuse ou connue.',
                'On peut penser a un lieu ou a quelqu un sans chercher le bon mot.',
                'Le simple fait d ecouter ensemble est deja un bon moment de seance.'
            ],
            visual: {
                type: 'audio',
                src: '../../assets/audios/la-boheme.mp3',
                title: 'La Boheme',
                text: 'Un appui sonore peut faire revenir une ambiance ou un moment de vie.'
            },
            choices: [
                { label: 'Une emotion ou une ambiance me vient', feedback: 'Tres bien. Restons sur cette emotion, meme si le souvenir reste flou.' },
                { label: 'Un lieu ou une epoque me revient', feedback: 'Parfait. Cela peut suffire pour ouvrir une conversation douce.' },
                { label: 'Je prefere encore ecouter', feedback: 'Tres bien. Continuer a ecouter peut deja porter le souvenir.' }
            ]
        },
        {
            source: 'generic',
            sourceLabel: 'Repere generique',
            caption: 'Animal familier',
            question: 'Que vous evoque cette presence ?',
            helper: 'Une promenade, un jardin, une maison ou simplement une impression de compagnie suffisent.',
            supportText: 'Les souvenirs passent parfois par l ambiance ou le mouvement plus que par le nom exact.',
            settleText: 'On peut aussi rester sur l idee de compagnie ou de promenade, sans aller plus loin.',
            prompts: ['Une promenade', 'Un jardin', 'Une presence rassurante'],
            softHints: [
                'Pensez a un lieu ou cet animal aurait pu etre present.',
                'Une simple idee de compagnie ou de promenade est deja une bonne entree.',
                'Si ce n est pas le bon support aujourd hui, on pourra en changer.'
            ],
            visual: {
                type: 'image',
                src: `${MEMORY_ASSET_PATH}photo_chien.png`,
                alt: 'Animal familier'
            },
            choices: [
                { label: 'Une promenade ou un lieu me vient', feedback: 'Tres bien. Le lieu ou le mouvement peuvent suffire a porter le souvenir.' },
                { label: 'Une presence connue me revient', feedback: 'D accord. Restons sur cette presence rassurante sans chercher a nommer davantage.' },
                { label: 'Je prefere juste regarder', feedback: 'Tres bien. Regarder ce support doucement reste une bonne facon de rester engage.' }
            ]
        }
    ];

    if (themes.includes('musique')) {
        return [items[2], items[0], items[1]];
    }

    return [items[0], items[1], items[3]];
}

function buildPersonalItems(patientName, themes) {
    const saved = localStorage.getItem(`media_${patientName}`);
    if (!saved) return [];

    try {
        const items = JSON.parse(saved);
        return items.slice(0, 2).map((item) => {
            const isAudio = item.type === 'audio';
            const themePrompt = themes.includes('famille')
                ? 'une personne, une scene de famille ou une ambiance connue'
                : themes.includes('lieux')
                    ? 'un lieu, une maison ou un trajet'
                    : 'une impression, un lieu ou une personne';

            return {
                source: 'personal',
                sourceLabel: 'Souvenir personnel',
                caption: isAudio ? 'Repere sonore personnel' : 'Repere visuel personnel',
                question: isAudio
                    ? `Quand vous ecoutez "${item.name}", qu est-ce qui revient d abord ?`
                    : `Quand vous regardez "${item.name}", qu est-ce qui vient en premier ?`,
                helper: `Vous pouvez laisser venir ${themePrompt}, ou simplement dire que cela vous semble proche.`,
                supportText: 'Un souvenir personnel peut ouvrir une emotion, meme si le nom exact ne revient pas.',
                settleText: 'Si ce souvenir demande trop d effort aujourd hui, il est tout a fait possible de le laisser passer.',
                prompts: isAudio
                    ? ['Une musique connue', 'Une emotion', 'Un moment partage']
                    : ['Une personne', 'Un lieu', 'Une ambiance'],
                softHints: isAudio
                    ? [
                        'On peut juste dire si ce son semble connu ou agreable.',
                        'La musique peut rappeler une personne, une fete ou une epoque.',
                        'Si rien ne vient, rester encore quelques secondes a l ecoute suffit.'
                    ]
                    : [
                        'On peut commencer par un detail visible, sans chercher a tout reconnaitre.',
                        'Une personne, un lieu ou une ambiance suffisent pour entrer dans le souvenir.',
                        'Le simple fait de regarder ensemble reste une bonne reponse.'
                    ],
                visual: isAudio
                    ? {
                        type: 'tile',
                        icon: '🎵',
                        title: item.name
                    }
                    : {
                        type: 'tile',
                        icon: '📷',
                        title: item.name
                    },
                choices: isAudio
                    ? [
                        { label: 'Une emotion ou un moment partage me vient', feedback: 'Tres bien. L emotion ou la compagnie suffisent deja pour nourrir ce souvenir.' },
                        { label: 'Une musique connue me revient', feedback: 'Parfait. On peut rester sur ce qui semble familier sans chercher a tout preciser.' },
                        { label: 'Je prefere encore ecouter', feedback: 'Tres bien. Laisser la musique agir est deja utile.' }
                    ]
                    : [
                        { label: 'Une personne ou un proche me vient', feedback: 'Merci. Restons sur cette personne ou sur ce lien sans verifier davantage.' },
                        { label: 'Un lieu ou une activite me revient', feedback: 'Tres bien. Cela peut suffire pour ouvrir la conversation en douceur.' },
                        { label: 'Je prefere regarder encore un peu', feedback: 'Tres bien. Le souvenir peut venir plus tard ou rester juste dans l impression.' }
                    ]
            };
        });
    } catch (error) {
        return [];
    }
}

function buildSessionItems(personalItems, genericItems) {
    if (personalItems.length >= 2) {
        return [personalItems[0], genericItems[0], personalItems[1]];
    }

    if (personalItems.length === 1) {
        return [personalItems[0], ...genericItems.slice(0, 2)];
    }

    return genericItems.slice(0, 3);
}
