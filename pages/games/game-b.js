// pages/games/game-b.js

document.addEventListener('DOMContentLoaded', () => {

    // On récupère le patient actif pour adapter les choix personnels
    let activePatientId = sessionStorage.getItem('activePatient') || 'marcel';
    const activePatientName = activePatientId.charAt(0).toUpperCase() + activePatientId.slice(1);

    // --- 1. BASE DE DONNÉES (Images .png dans assets/pictuers/memory/) ---
    const questions = [
        {
            imageSrc: "../../assets/pictuers/memory/photo_chien.png",
            question: "Quel est cet animal familier ?",
            choices: [
                { label: "Un chien", isCorrect: true },
                { label: "Un chat", isCorrect: false }
            ]
        },
        {
            imageSrc: "../../assets/pictures/memory/photo_radio.png",
            question: "Avec quoi écoutiez-vous les nouvelles autrefois ?",
            choices: [
                { label: "Une radio", isCorrect: true },
                { label: "Une télévision", isCorrect: false }
            ]
        },
        {
            imageSrc: "../../assets/pictures/memory/photo_mariage.png",
            question: "C'est le mariage de qui ?",
            choices: [
                { label: `Moi (${activePatientName})`, isCorrect: true },
                { label: "Ma fille Isabelle", isCorrect: false }
            ]
        }
    ];

    const TOTAL_QUESTIONS = questions.length;
    let currentQuestionIndex = 0;

    // --- 2. SÉLECTION DES ÉLÉMENTS HTML (Par leurs classes, sans toucher au HTML) ---
    const photoFrame = document.querySelector('.photo-frame');
    const questionEl = document.querySelector('.game-question');
    const choicesContainer = document.querySelector('.choices');
    const feedbackEl = document.getElementById('feedback'); // Celui-ci a bien un ID dans le HTML

    // --- 3. CRÉATION DU COMPTEUR DYNAMIQUE ---
    let counterEl = document.querySelector('.dynamic-counter');
    if (!counterEl) {
        counterEl = document.createElement('div');
        counterEl.className = 'dynamic-counter';
        // On lui donne le même style que le compteur du Jeu A
        counterEl.style.fontSize = '1.2rem';
        counterEl.style.fontWeight = 'bold';
        counterEl.style.color = 'var(--color-primary-dark)';
        counterEl.style.backgroundColor = 'var(--color-primary-bg)';
        counterEl.style.padding = '0.5rem 1.5rem';
        counterEl.style.borderRadius = '20px';
        counterEl.style.border = '2px solid var(--color-primary-mid)';
        counterEl.style.marginBottom = '1.5rem';

        // On l'insère juste au-dessus de la photo
        photoFrame.parentNode.insertBefore(counterEl, photoFrame);
    }

    // --- 4. GESTION DES MINUTEURS (10s Indice / 20s Résolution) ---
    let hintTimer;
    let autoResolveTimer;

    function startTimers() {
        clearTimeout(hintTimer);
        clearTimeout(autoResolveTimer);

        // Indice visuel après 10 secondes
        hintTimer = setTimeout(() => { showHint(); }, 10000);

        // Auto-résolution après 20 secondes
        autoResolveTimer = setTimeout(() => { handleTimeOut(); }, 20000);
    }

    function showHint() {
        const correctBtn = document.querySelector('.choice-btn[data-correct="true"]');
        if (correctBtn) correctBtn.classList.add('hint-pulse');
        showFeedback("Indice : un petit effort, regardez bien... 💡");
    }

    function handleTimeOut() {
        const allBtns = document.querySelectorAll('.choice-btn');
        allBtns.forEach(b => b.style.pointerEvents = 'none');

        const correctBtn = document.querySelector('.choice-btn[data-correct="true"]');
        if (correctBtn) {
            correctBtn.classList.remove('hint-pulse');
            correctBtn.classList.add('correct'); // Utilise la classe CSS existante
        }

        showFeedback("Prenons notre temps... c'était cette réponse. 🌿");
        setTimeout(nextQuestion, 3000);
    }

    // --- 5. LOGIQUE DU JEU ---
    function loadQuestion(index) {
        const data = questions[index];

        feedbackEl.hidden = true;

        // Remplacement du SVG par l'image PNG dynamique
        photoFrame.innerHTML = `<img src="${data.imageSrc}" alt="Souvenir" style="width: 100%; height: 100%; object-fit: contain; border-radius: 8px;">`;

        questionEl.textContent = data.question;
        counterEl.textContent = `Question ${index + 1} / ${TOTAL_QUESTIONS}`;

        choicesContainer.innerHTML = '';

        const shuffledChoices = data.choices.sort(() => Math.random() - 0.5);

        shuffledChoices.forEach(choice => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.setAttribute('data-correct', choice.isCorrect);
            btn.textContent = choice.label;

            btn.addEventListener('click', function() {
                if (document.querySelector('.choice-btn.correct')) return;

                clearTimeout(hintTimer);
                clearTimeout(autoResolveTimer);
                this.classList.remove('hint-pulse');

                const isCorrect = this.getAttribute('data-correct') === 'true';

                if (isCorrect) {
                    this.classList.add('correct');
                    showFeedback("Très bien ! C'est la bonne réponse. 🌿");
                } else {
                    const correctBtn = document.querySelector('.choice-btn[data-correct="true"]');
                    if(correctBtn) {
                        correctBtn.classList.remove('hint-pulse');
                        correctBtn.classList.add('correct');
                    }
                    showFeedback("D'accord, regardons ensemble : c'était plutôt ceci. 🌿");
                }

                setTimeout(nextQuestion, 3000);
            });

            choicesContainer.appendChild(btn);
        });

        startTimers();
    }

    function showFeedback(msg) {
        feedbackEl.textContent = msg;
        feedbackEl.hidden = false;
    }

    function nextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex >= TOTAL_QUESTIONS) {
            window.location.href = 'game-end.html';
        } else {
            loadQuestion(currentQuestionIndex);
        }
    }

    // Lancement
    loadQuestion(0);
});