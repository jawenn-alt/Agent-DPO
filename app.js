/**
 * DPO Scout - Logique Principale
 * ==========================================================
 * 
 * Instructions Firebase : 
 * Pour activer Firebase, décommentez les imports ci-dessous et 
 * ajoutez vos clés de configuration. Pour la démonstration, 
 * le localStorage du navigateur est utilisé pour mémoriser les annonces "Vues".
 */

/*
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_PROJET.firebaseapp.com",
  projectId: "VOTRE_PROJET",
  storageBucket: "VOTRE_PROJET.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
*/

// --- MOCK DATA (Données d'exemple) ---
// Ces offres simulent ce que le scraper ou le flux RSS trouverait
const MOCK_JOBS = [
    {
        id: "job_01",
        title: "Délégué à la Protection des Données (DPO) H/F",
        company: "Centre Hospitalier Sud Francilien",
        location: "Évry-Courcouronnes (91) - Proche 94",
        source: "Hospimedia",
        date: "Il y a 2 heures",
        description: "Poste stratégique au sein du groupement hospitalier. Connaissance du RGPD appliqué aux données de santé exigée.",
        link: "#",
        isNew: true
    },
    {
        id: "job_02",
        title: "Chargé(e) de conformité et Qualité",
        company: "Conseil Départemental du Loiret",
        location: "Orléans (45)",
        source: "PEP",
        date: "Hier",
        description: "Accompagnement des services de l'action sociale dans leur mise en conformité réglementaire. Secret professionnel de rigueur.",
        link: "#",
        isNew: true
    },
    {
        id: "job_03",
        title: "Référent(e) RGPD",
        company: "Banque de Détail Populaire",
        location: "Créteil (94)",
        source: "APEC",
        date: "Hier",
        description: "Contrôle de la conformité des traitements de données bancaires. Audit et registre des traitements.",
        link: "#",
        isNew: false
    },
    {
        id: "job_04",
        title: "Responsable Conformité - Secteur Médico-Social",
        company: "Association Solidarité Enfance",
        location: "Fresnes (94)",
        source: "LinkedIn",
        date: "Il y a 3 jours",
        description: "Garantir le respect du cadre légal sur les données sensibles des mineurs accompagnés par nos structures.",
        link: "#",
        isNew: false
    }
];

// --- LOGIQUE METIER ---

// Mots-clés pour déclencher l'alerte "Profil Hybride"
const HYBRID_KEYWORDS = ["social", "action sociale", "hôpital", "santé", "médico-social", "secret professionnel", "mineurs", "enfance"];

/**
 * Fonction pour détecter si une offre correspond au "Profil Hybride"
 */
function isHybridProfile(job) {
    const textToSearch = (job.title + " " + job.description).toLowerCase();
    return HYBRID_KEYWORDS.some(keyword => textToSearch.includes(keyword));
}

/**
 * Gestion du cache "Déjà Vu" (Simule Firebase avec LocalStorage)
 */
let memoryFallback = [];

function getSavedJobs() {
    try {
        const saved = localStorage.getItem('dposcout_saved');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        console.warn("LocalStorage indisponible (mode local strict). Utilisation de la mémoire.");
        return memoryFallback;
    }
}

function markAsSeen(jobId) {
    const saved = getSavedJobs();
    if (!saved.includes(jobId)) {
        saved.push(jobId);
        try {
            localStorage.setItem('dposcout_saved', JSON.stringify(saved));
        } catch (e) {
            memoryFallback = saved;
        }
    }
    renderJobs(); // Re-render pour cacher l'offre
}

function resetSaved() {
    try {
        localStorage.removeItem('dposcout_saved');
    } catch (e) {
        memoryFallback = [];
    }
    renderJobs();
}

// --- RENDU UI ---

function renderJobs() {
    const container = document.getElementById('jobs-container');
    const savedJobIds = getSavedJobs();

    // Filtrer les annonces non vues
    const visibleJobs = MOCK_JOBS.filter(job => !savedJobIds.includes(job.id));

    container.innerHTML = '';

    if (visibleJobs.length === 0) {
        container.innerHTML = `
            <div class="loading-state">
                <i class="ph ph-check-circle" style="font-size: 48px; color: var(--success); animation: none;"></i>
                <p>Vous êtes à jour ! Aucune nouvelle annonce.</p>
                <button class="btn btn-secondary" onclick="window.app.resetSaved()">Réafficher les annonces vues</button>
            </div>
        `;
        return;
    }

    visibleJobs.forEach((job, index) => {
        // Détecter Profil Hybride
        const isHybrid = isHybridProfile(job);

        // Créer l'élément HTML
        const card = document.createElement('div');
        card.className = 'job-card';
        card.style.animationDelay = `${index * 0.1}s`;

        // Icône selon la source (comme dans search-grid)
        let sourceIcon = '<i class="ph ph-briefcase"></i>';
        if (job.source === 'PEP') sourceIcon = '<i class="ph ph-bank"></i>';
        if (job.source === 'Hospimedia') sourceIcon = '<i class="ph ph-first-aid"></i>';
        if (job.source === 'LinkedIn') sourceIcon = '<i class="ph-logo ph-linkedin-logo"></i>';

        card.innerHTML = `
            <div class="job-main">
                <div class="job-company-logo">
                    ${sourceIcon}
                </div>
                <div class="job-details">
                    <h4>
                        ${job.title}
                        ${isHybrid ? '<i class="ph-fill ph-star star-hybrid" title="Alerte Profil Hybride (Secteur Santé/Social)"></i>' : ''}
                        ${job.isNew ? '<span class="badge-new">Nouveau</span>' : ''}
                    </h4>
                    <p style="margin-bottom: 8px; font-weight: 500;">${job.company}</p>
                    <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px; max-width: 600px;">
                        ${job.description}
                    </p>
                    <div class="job-meta">
                        <span><i class="ph ph-map-pin"></i> ${job.location}</span>
                        <span><i class="ph ph-clock"></i> ${job.date}</span>
                        <span><i class="ph ph-globe"></i> ${job.source}</span>
                    </div>
                </div>
            </div>
            <div class="job-actions">
                <button class="btn btn-secondary" onclick="window.app.markAsSeen('${job.id}')" title="Marquer comme vu">
                    <i class="ph ph-eye-slash"></i> Masquer
                </button>
                <a href="${job.link}" target="_blank" class="btn btn-primary">
                    Voir l'offre <i class="ph ph-arrow-right"></i>
                </a>
            </div>
        `;

        container.appendChild(card);
    });
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    // Simuler un temps de chargement réseau
    setTimeout(() => {
        renderJobs();
    }, 1200);

    // Bouton de rafraîchissement manuel
    document.getElementById('refresh-btn').addEventListener('click', () => {
        const container = document.getElementById('jobs-container');
        container.innerHTML = `
            <div class="loading-state">
                <i class="ph ph-spinner-gap spin"></i>
                <p>Recherche des nouvelles opportunités...</p>
            </div>
        `;
        setTimeout(() => {
            renderJobs();
        }, 800);
    });
});

// Exposer les fonctions pour le HTML onClick
window.app = {
    markAsSeen,
    resetSaved
};
