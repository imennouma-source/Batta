// ================================================================
// INDEX.JS - SCRIPT PRINCIPAL POUR LA PAGE D'ACCUEIL
// ================================================================

/**
 * Initialisation au chargement de la page
 */
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 Hack for Hope - Application chargée');
  
  // Vérifier si l'utilisateur est déjà connecté
  checkExistingSession();
  
  // Initialiser les animations
  initializeAnimations();
  
  // Initialiser le menu mobile
  initializeMobileMenu();
  
  // Ajouter les événements
  attachEventListeners();
});

/**
 * Vérifier si une session existe déjà
 */
function checkExistingSession() {
  const currentUser = localStorage.getItem('currentUser');
  const authToken = localStorage.getItem('authToken');
  
  if (currentUser && authToken) {
    try {
      const user = JSON.parse(currentUser);
      console.log('✅ Session active pour:', user.name);
      
      // Afficher un message de bienvenue
      showWelcomeMessage(user);
      
      // Modifier les boutons de navigation
      updateNavigationForLoggedInUser(user);
    } catch (error) {
      console.error('Erreur lors de la lecture de la session:', error);
      // Nettoyer la session corrompue
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
    }
  }
}

/**
 * Afficher un message de bienvenue pour l'utilisateur connecté
 */
function showWelcomeMessage(user) {
  const heroSection = document.querySelector('.gradient-bg');
  
  if (heroSection) {
    const welcomeBanner = document.createElement('div');
    welcomeBanner.className = 'bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 mb-6 animate-fade-in-up';
    welcomeBanner.innerHTML = `
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <div>
            <p class="text-white font-semibold">Bon retour, ${user.name} !</p>
            <p class="text-blue-100 text-sm">${getRoleLabel(user.role)} - ${user.village}</p>
          </div>
        </div>
        <a href="${getDashboardUrl(user.role)}" class="px-4 py-2 bg-white text-primary rounded-lg hover:bg-blue-50 transition-all font-medium">
          Accéder au tableau de bord
        </a>
      </div>
    `;
    
    const container = heroSection.querySelector('.max-w-7xl');
    const content = container.querySelector('.text-center');
    content.parentNode.insertBefore(welcomeBanner, content);
  }
}

/**
 * Mettre à jour la navigation pour un utilisateur connecté
 */
function updateNavigationForLoggedInUser(user) {
  const navLinks = document.querySelector('.hidden.md\\:flex.items-center.gap-6');
  const mobileMenu = document.querySelector('#mobileMenu .space-y-3');
  
  if (navLinks) {
    navLinks.innerHTML = `
      <a href="${getDashboardUrl(user.role)}" class="px-6 py-2.5 bg-white border-2 border-primary text-primary rounded-xl hover:bg-primary hover:text-white transition-all font-medium">
        Mon espace
      </a>
      <button onclick="handleLogoutFromIndex()" class="px-6 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all font-medium shadow-lg">
        Déconnexion
      </button>
    `;
  }
  
  if (mobileMenu) {
    mobileMenu.innerHTML = `
      <a href="${getDashboardUrl(user.role)}" class="block w-full px-4 py-2.5 text-center border-2 border-primary text-primary rounded-xl hover:bg-primary hover:text-white transition-all font-medium">
        Mon espace
      </a>
      <button onclick="handleLogoutFromIndex()" class="block w-full px-4 py-2.5 text-center bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all font-medium">
        Déconnexion
      </button>
    `;
  }
}

/**
 * Obtenir le label du rôle en français
 */
function getRoleLabel(role) {
  const labels = {
    'declarant': 'Déclarant',
    'psychologist': 'Psychologue',
    'regional_manager': 'Manager Régional',
    'governance': 'Direction'
  };
  return labels[role] || role;
}

/**
 * Obtenir l'URL du dashboard selon le rôle
 */
function getDashboardUrl(role) {
  const dashboards = {
    'declarant': 'declarant-dashboard.html',
    'psychologist': 'analyst-dashboard.html',
    'regional_manager': 'regional-dashboard.html',
    'governance': 'governance-dashboard.html'
  };
  return dashboards[role] || 'index.html';
}

/**
 * Gérer la déconnexion depuis la page d'accueil
 */
function handleLogoutFromIndex() {
  if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
    // Nettoyer le localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    
    // Afficher une notification
    showToast('success', 'Déconnexion réussie', 'À bientôt !');
    
    // Recharger la page après 1 seconde
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
}

/**
 * Initialiser les animations au scroll
 */
function initializeAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in-up');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observer les cartes de rôles
  const roleCards = document.querySelectorAll('.role-card');
  roleCards.forEach(card => {
    observer.observe(card);
  });
}

/**
 * Initialiser le menu mobile
 */
function initializeMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
      
      // Changer l'icône du bouton
      const icon = mobileMenuBtn.querySelector('svg');
      if (mobileMenu.classList.contains('hidden')) {
        icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
      } else {
        icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>';
      }
    });
    
    // Fermer le menu mobile au clic en dehors
    document.addEventListener('click', (event) => {
      if (!mobileMenuBtn.contains(event.target) && !mobileMenu.contains(event.target)) {
        mobileMenu.classList.add('hidden');
        const icon = mobileMenuBtn.querySelector('svg');
        icon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>';
      }
    });
  }
}

/**
 * Attacher les événements supplémentaires
 */
function attachEventListeners() {
  // Smooth scroll pour les liens d'ancrage
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
  
  // Effet hover sur les cartes de rôles
  const roleCards = document.querySelectorAll('.role-card');
  roleCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-8px)';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
    });
  });
}

/**
 * Afficher un toast (notification)
 */
function showToast(type, title, message) {
  // Créer le conteneur s'il n'existe pas
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
    document.body.appendChild(toastContainer);
  }
  
  const toast = document.createElement('div');
  toast.className = `bg-white border-2 rounded-xl shadow-lg p-4 max-w-md animate-fade-in-up ${
    type === 'success' ? 'border-green-500' : 
    type === 'error' ? 'border-red-500' : 
    type === 'warning' ? 'border-yellow-500' : 
    'border-blue-500'
  }`;

  const icons = {
    success: '<svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>',
    error: '<svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>',
    warning: '<svg class="w-6 h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>',
    info: '<svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
  };

  toast.innerHTML = `
    <div class="flex items-start gap-3">
      ${icons[type]}
      <div class="flex-1">
        <p class="font-medium text-sm text-gray-900">${title}</p>
        <p class="text-sm text-gray-600">${message}</p>
      </div>
      <button onclick="this.parentElement.parentElement.remove()" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>
  `;

  toastContainer.appendChild(toast);
  
  // Auto-supprimer après 5 secondes
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

/**
 * Gérer le scroll pour ajouter une ombre à la navigation
 */
window.addEventListener('scroll', function() {
  const nav = document.querySelector('nav');
  if (window.scrollY > 10) {
    nav.classList.add('shadow-lg');
  } else {
    nav.classList.remove('shadow-lg');
  }
});

/**
 * Ajouter un effet de particules au hero (optionnel)
 */
function createParticles() {
  const hero = document.querySelector('.gradient-bg');
  if (!hero) return;
  
  const particlesCount = 20;
  
  for (let i = 0; i < particlesCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.cssText = `
      position: absolute;
      width: ${Math.random() * 4 + 2}px;
      height: ${Math.random() * 4 + 2}px;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 50%;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      animation: float ${Math.random() * 10 + 10}s infinite ease-in-out;
      animation-delay: ${Math.random() * 5}s;
    `;
    hero.appendChild(particle);
  }
}

// Ajouter le style pour l'animation des particules
const style = document.createElement('style');
style.textContent = `
  @keyframes float {
    0%, 100% {
      transform: translateY(0) translateX(0);
      opacity: 0;
    }
    10% {
      opacity: 1;
    }
    90% {
      opacity: 1;
    }
    50% {
      transform: translateY(-100px) translateX(${Math.random() * 100 - 50}px);
    }
  }
  
  .particle {
    pointer-events: none;
  }
`;
document.head.appendChild(style);

// Initialiser les particules (décommenter si souhaité)
// createParticles();

/**
 * Gérer les raccourcis clavier
 */
document.addEventListener('keydown', function(e) {
  // Ctrl/Cmd + K pour recherche rapide (future fonctionnalité)
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    console.log('Recherche rapide (à implémenter)');
  }
  
  // Échap pour fermer le menu mobile
  if (e.key === 'Escape') {
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
    }
  }
});

/**
 * Statistiques de la plateforme (à charger depuis l'API)
 */
async function loadPlatformStats() {
  try {
    // En production, charger depuis l'API
    // const response = await fetch('/api/stats/platform');
    // const stats = await response.json();
    
    // Pour l'instant, utiliser des données simulées
    const stats = {
      totalUsers: 127,
      totalIncidents: 45,
      resolvedCases: 38,
      activeVillages: 4
    };
    
    displayStats(stats);
  } catch (error) {
    console.error('Erreur lors du chargement des statistiques:', error);
  }
}

/**
 * Afficher les statistiques (optionnel)
 */
function displayStats(stats) {
  // Créer une section de statistiques
  const statsSection = document.createElement('section');
  statsSection.className = 'py-12 bg-white';
  statsSection.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-8">
        <h2 class="text-3xl font-bold text-gray-900 mb-2">Nos chiffres</h2>
        <p class="text-gray-600">Impact de la plateforme sur la protection de l'enfance</p>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div class="text-center">
          <div class="text-4xl font-bold text-primary mb-2">${stats.totalUsers}</div>
          <div class="text-gray-600">Utilisateurs actifs</div>
        </div>
        <div class="text-center">
          <div class="text-4xl font-bold text-primary mb-2">${stats.totalIncidents}</div>
          <div class="text-gray-600">Signalements traités</div>
        </div>
        <div class="text-center">
          <div class="text-4xl font-bold text-primary mb-2">${stats.resolvedCases}</div>
          <div class="text-gray-600">Cas résolus</div>
        </div>
        <div class="text-center">
          <div class="text-4xl font-bold text-primary mb-2">${stats.activeVillages}</div>
          <div class="text-gray-600">Villages SOS</div>
        </div>
      </div>
    </div>
  `;
  
  // Insérer avant le footer
  const footer = document.querySelector('footer');
  if (footer) {
    footer.parentNode.insertBefore(statsSection, footer);
  }
}

// Charger les statistiques au chargement de la page (optionnel)
// loadPlatformStats();

/**
 * Export des fonctions pour utilisation globale
 */
window.handleLogoutFromIndex = handleLogoutFromIndex;
window.showToast = showToast;

console.log('✅ Index.js initialisé avec succès');
