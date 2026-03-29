// pages/games/game-a.js

document.addEventListener('DOMContentLoaded', () => {

    const profiles = {
        marcel: {
            name: "Marcel", stage: "Stade Avancé", instruction: "Quel objet va avec la tasse ?", choicesLayout: "choices-grid-2",
            choices: [
                { label: "Soucoupe", file: "choix_soucoupe.png", isCorrect: true },
                { label: "Sous-plat", file: "choix_sousplat.png", isCorrect: false }
            ]
        },
        jean: {
            name: "Jean", stage: "Stade Modéré", instruction: "Avec quoi sert-on le café ?", choicesLayout: "choices-grid-3",
            choices: [
                { label: "Verre", file: "choix_verre.png", isCorrect: false },
                { label: "Soucoupe", file: "choix_soucoupe.png", isCorrect: true },
                { label: "Assiette", file: "choix_assiette.png", isCorrect: false }
            ]
        },
        paul: {
            name: "Paul", stage: "Stade Léger", instruction: "Quel objet utilise-t-on pour préparer cette boisson ?", choicesLayout: "choices-grid-4",
            choices: [
                { label: "Cafetière", file: "choix_cafetiere.png", isCorrect: true },
                { label: "Bouilloire", file: "choix_bouilloire.png", isCorrect: false },
                { label: "Casserole", file: "choix_casserole.png", isCorrect: false },
                { label: "Poêle", file: "choix_poele.png", isCorrect: false }
            ]
        }
    };

    let activePatientId = sessionStorage.getItem('activePatient') || 'marcel';
    const instructionEl = document.getElementById('game-instruction');
    const choicesContainer = document.getElementById('choices-container');
    const feedbackEl = document.getElementById('feedback');
    const counterEl = document.getElementById('question-counter');

    const TOTAL_QUESTIONS = 3;
    let currentQuestion = 1;

    // NOUVEAU : Deux minuteurs distincts (Indice puis Résolution)
    let hintTimer;
    let autoResolveTimer;

    function startTimers() {
        clearTimeout(hintTimer);
        clearTimeout(autoResolveTimer);

        // 1. L'INDICE : Se déclenche après 10 secondes
        hintTimer = setTimeout(() => {
            showHint();
        }, 10000);

        // 2. L'AUTO-RÉSOLUTION : Se déclenche après 20 secondes
        autoResolveTimer = setTimeout(() => {
            handleTimeOut();
        }, 20000);
    }

    function showHint() {
        // Ajouter un effet de clignotement doux (pulse) sur la bonne réponse
        const correctBtn = document.querySelector('.choice-btn[data-correct="true"]');
        if (correctBtn) correctBtn.classList.add('hint-pulse');

        // Afficher le message d'aide
        showFeedback("Indice : regardez bien cet objet... 💡");
    }

    function handleTimeOut() {
        // Bloquer les clics
        const allBtns = document.querySelectorAll('.choice-btn');
        allBtns.forEach(b => b.style.pointerEvents = 'none');

        // Mettre en surbrillance forte la bonne réponse
        const correctBtn = document.querySelector('.choice-btn[data-correct="true"]');
        if (correctBtn) {
            correctBtn.classList.remove('hint-pulse');
            correctBtn.classList.add('correct-highlight');
        }

        showFeedback("Prenons notre temps... c'était bien cet objet. 🌿");

        // Passer à la question suivante
        setTimeout(nextQuestion, 3000);
    }

    function nextQuestion() {
        currentQuestion++;
        if (currentQuestion > TOTAL_QUESTIONS) {
            window.location.href = 'game-end.html';
        } else {
            counterEl.textContent = `Question ${currentQuestion} / ${TOTAL_QUESTIONS}`;
            loadLevel(activePatientId);
        }
    }

    function loadLevel(profileId) {
        const data = profiles[profileId];
        if (!data) return;

        feedbackEl.hidden = true;
        instructionEl.textContent = data.instruction;

        choicesContainer.innerHTML = '';
        choicesContainer.className = `choices ${data.choicesLayout}`;

        const shuffledChoices = data.choices.sort(() => Math.random() - 0.5);

        shuffledChoices.forEach(choice => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.setAttribute('data-correct', choice.isCorrect);

            btn.innerHTML = `
                <img src="../../assets/pictuers/game_daily/${choice.file}" alt="${choice.label}" class="choice-btn__img">
                <span class="choice-label">${choice.label}</span>
            `;

            btn.addEventListener('click', function() {
                if (document.querySelector('.choice-btn.correct-highlight')) return;

                // IMPORTANT : Si le patient clique, on annule les minuteurs d'aide
                clearTimeout(hintTimer);
                clearTimeout(autoResolveTimer);

                const isCorrect = this.getAttribute('data-correct') === 'true';

                // On enlève l'effet d'indice si on a cliqué
                this.classList.remove('hint-pulse');

                if (isCorrect) {
                    this.classList.add('correct-highlight');
                    showFeedback("Très bien ! C'est exactement ça. 🌿");
                } else {
                    const correctBtn = document.querySelector('.choice-btn[data-correct="true"]');
                    if(correctBtn) {
                        correctBtn.classList.remove('hint-pulse');
                        correctBtn.classList.add('correct-highlight');
                    }
                    showFeedback("D'accord, regardons ensemble : c'était plutôt ceci. 🌿");
                }

                setTimeout(nextQuestion, 3000);
            });

            choicesContainer.appendChild(btn);
        });

        // Lancer les minuteurs d'aide en arrière-plan
        startTimers();
    }

    function showFeedback(msg) {
        feedbackEl.textContent = msg;
        feedbackEl.hidden = false;
    }

    loadLevel(activePatientId);
});