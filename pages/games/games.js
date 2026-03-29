// pages/games/games.js

document.addEventListener('DOMContentLoaded', () => {
    // On cible les éléments générés par la carte <mc-game-card duo>
    const duoToggle = document.getElementById('duo-mode-toggle');
    const btnJouerB = document.getElementById('btn-jouer-b');
    const duoBadge = document.getElementById('duo-badge');

    // Si la carte avec le mode duo existe sur la page
    if (duoToggle && btnJouerB) {

        // On initialise l'état visuel du badge
        duoBadge.style.display = 'none';

        // On écoute le changement du bouton "Mode Duo"
        duoToggle.addEventListener('change', (e) => {
            const isDuoActive = e.target.checked;

            if (isDuoActive) {
                // Redirection vers le jeu partagé
                btnJouerB.href = 'game-duo.html';

                // Petit retour visuel
                duoBadge.textContent = 'Activé';
                duoBadge.style.display = 'inline-block';
                btnJouerB.style.backgroundColor = '#D4A96A'; // Couleur chaude pour le duo
                btnJouerB.style.borderColor = '#B8854A';
            } else {
                // Redirection vers le jeu solo
                btnJouerB.href = 'game-b.html';

                // On retire le retour visuel
                duoBadge.style.display = 'none';
                btnJouerB.style.backgroundColor = ''; // Reset CSS
                btnJouerB.style.borderColor = '';
            }
        });
    }
});