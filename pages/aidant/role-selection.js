// role-selection.js

document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.role-card');

    cards.forEach(card => {
        // Animation au clic
        card.addEventListener('click', function(e) {
            // On peut stocker le rôle choisi si besoin pour d'autres pages
            const role = this.id === 'role-medical' ? 'soignant' : 'famille';
            localStorage.setItem('userRole', role);

            // Effet d'enfoncement rapide
            this.style.transform = "scale(0.98) translateY(0)";
        });

        // Petit effet de brillance/déplacement au survol (optionnel)
        card.addEventListener('mouseenter', () => {
            console.log(`Sélection du rôle : ${card.id}`);
        });
    });

    // Vérifier si un patient est déjà sélectionné pour personnaliser un peu ?
    const currentPatient = localStorage.getItem('selectedPatient') || 'Jean';
    const subtitle = document.querySelector('.subtitle');
    if (subtitle) {
        subtitle.textContent = `Ajustez l'interface pour le suivi de ${currentPatient}`;
    }
});