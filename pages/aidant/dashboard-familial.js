document.addEventListener('DOMContentLoaded', () => {
    const selector = document.getElementById('persona-selector');
    const nameDisplays = document.querySelectorAll('.patient-name-display');

    // 1. Initialisation au chargement
    const savedPatient = localStorage.getItem('selectedPatient') || 'Jean';
    selector.value = savedPatient;
    updatePageContent(savedPatient);

    // 2. Écouteur de changement
    selector.addEventListener('change', (e) => {
        const newPatient = e.target.value;
        localStorage.setItem('selectedPatient', newPatient);
        updatePageContent(newPatient);

        // Optionnel : Feedback visuel du changement
        console.log(`Espace Famille : Vue mise à jour pour ${newPatient}`);
    });

    /**
     * Met à jour les occurrences du nom du patient dans la page
     */
    function updatePageContent(name) {
        nameDisplays.forEach(span => {
            span.textContent = name;
        });
    }
});