// ================================================================
// AUTH.JS - SYSTÈME D'AUTHENTIFICATION AVEC API
// ================================================================

/**
 * Gérer la connexion
 */
async function handleLogin(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    
    // Désactiver le bouton pendant le traitement
    submitButton.disabled = true;
    submitButton.innerHTML = `
        <svg class="animate-spin h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    `;
    
    try {
        const formData = new FormData(form);
        const email = formData.get('email')?.trim();
        const password = formData.get('password');
        const rememberMe = formData.get('remember') === 'on';
        
        // Validation basique
        if (!email || !password) {
            showToast('error', 'Erreur', 'Veuillez remplir tous les champs');
            return;
        }
        
        if (!email.endsWith('@sos.org')) {
            showToast('error', 'Email invalide', 'Veuillez utiliser une adresse email @sos.org');
            return;
        }
        
        console.log('🔐 Tentative de connexion pour:', email);
        
        // Appel API
        const response = await api.login({
            email: email,
            password: password
        });
        
        console.log('✅ Connexion réussie:', response);
        console.log('👤 Utilisateur:', response.user);
        console.log('🎭 Rôle:', response.user.role);
        
        // Message de succès avec le rôle
        const roleLabel = getRoleLabel(response.user.role);
        showToast('success', 'Connexion réussie', `Bienvenue ${response.user.name} (${roleLabel})`);
        
        // Attendre un peu pour que l'utilisateur voie le message
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Redirection vers le dashboard approprié basé sur le rôle de la BD
        console.log('🔄 Redirection basée sur le rôle de la base de données:', response.user.role);
        redirectToDashboard(response.user.role);
        
    } catch (error) {
        console.error('❌ Erreur de connexion:', error);
        
        let errorMessage = 'Une erreur est survenue lors de la connexion';
        
        if (error.message.includes('401') || error.message.includes('Invalid credentials')) {
            errorMessage = 'Email ou mot de passe incorrect';
        } else if (error.message.includes('connexion')) {
            errorMessage = error.message;
        } else if (error.message.includes('serveur')) {
            errorMessage = 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré.';
        }
        
        showToast('error', 'Erreur de connexion', errorMessage);
        
    } finally {
        // Réactiver le bouton
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
    }
}

/**
 * Gérer l'inscription
 */
async function handleRegister(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    
    // Désactiver le bouton pendant le traitement
    submitButton.disabled = true;
    submitButton.innerHTML = `
        <svg class="animate-spin h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    `;
    
    try {
        const formData = new FormData(form);
        
        // Récupérer les données
        const name = formData.get('name')?.trim();
        const email = formData.get('email')?.trim();
        const phone = formData.get('phone')?.trim() || '';
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const role = formData.get('role');
        const village = formData.get('village') || 'Bureau National';
        const termsAccepted = formData.get('terms') === 'on';
        
        console.log('📝 Tentative d\'inscription pour:', email, 'avec le rôle:', role);
        
        // Validations
        if (!name || !email || !password || !role) {
            showToast('error', 'Erreur', 'Veuillez remplir tous les champs obligatoires');
            return;
        }
        
        if (!email.endsWith('@sos.org')) {
            showToast('error', 'Email invalide', 'Veuillez utiliser une adresse email @sos.org');
            return;
        }
        
        if (password !== confirmPassword) {
            showToast('error', 'Erreur', 'Les mots de passe ne correspondent pas');
            return;
        }
        
        if (password.length < 8) {
            showToast('error', 'Mot de passe faible', 'Le mot de passe doit contenir au moins 8 caractères');
            return;
        }
        
        if (!termsAccepted) {
            showToast('error', 'Conditions non acceptées', 'Veuillez accepter les conditions d\'utilisation');
            return;
        }
        
        // Préparer les données pour l'API
        const userData = {
            name: name,
            email: email,
            password: password,
            role: role,
            village: village,
            phone: phone
        };
        
        // Appel API
        const response = await api.register(userData);
        
        console.log('✅ Inscription réussie:', response);
        console.log('👤 Utilisateur:', response.user);
        console.log('🎭 Rôle attribué:', response.user.role);
        
        // Message de succès
        const roleLabel = getRoleLabel(response.user.role);
        showToast('success', 'Inscription réussie', `Bienvenue ${name} (${roleLabel})`);
        
        // Attendre un peu pour que l'utilisateur voie le message
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Redirection vers le dashboard approprié basé sur le rôle de la BD
        console.log('🔄 Redirection basée sur le rôle de la base de données:', response.user.role);
        redirectToDashboard(response.user.role);
        
    } catch (error) {
        console.error('❌ Erreur d\'inscription:', error);
        
        let errorMessage = 'Une erreur est survenue lors de l\'inscription';
        
        if (error.message.includes('already exists') || error.message.includes('déjà')) {
            errorMessage = 'Un compte avec cet email existe déjà';
        } else if (error.message.includes('connexion')) {
            errorMessage = error.message;
        } else if (error.message.includes('serveur')) {
            errorMessage = 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré.';
        }
        
        showToast('error', 'Erreur d\'inscription', errorMessage);
        
    } finally {
        // Réactiver le bouton
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
    }
}

/**
 * Vérifier l'authentification
 */
async function checkAuth() {
    try {
        if (!isAuthenticated()) {
            console.log('❌ Aucune session active');
            return false;
        }
        
        // Vérifier que le token est toujours valide
        const user = await api.getCurrentUser();
        
        if (user) {
            console.log('✅ Session active pour:', user.name, '(' + user.role + ')');
            return true;
        }
        
        return false;
        
    } catch (error) {
        console.error('❌ Erreur de vérification de session:', error);
        
        // Nettoyer la session en cas d'erreur
        TokenManager.clearAll();
        UserManager.removeUser();
        
        return false;
    }
}

/**
 * Vérifier si l'utilisateur est déjà connecté au chargement de la page
 */
async function checkExistingSession() {
    // Pages publiques qui ne nécessitent pas de redirection
    const publicPages = ['index.html', 'login-auth.html', 'register-auth.html'];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (!publicPages.includes(currentPage)) {
        return;
    }
    
    // Si l'utilisateur est déjà connecté
    if (isAuthenticated()) {
        try {
            const user = UserManager.getUser();
            console.log('✅ Session existante détectée pour:', user.name, '(', user.role, ')');
            
            // Afficher un message de bienvenue sur la page d'accueil
            if (currentPage === 'index.html') {
                showWelcomeMessage(user);
            } else {
                // Rediriger vers le dashboard depuis login/register
                const roleLabel = getRoleLabel(user.role);
                showToast('info', 'Déjà connecté', `Vous êtes connecté en tant que ${roleLabel}. Redirection...`);
                await new Promise(resolve => setTimeout(resolve, 1500));
                redirectToDashboard(user.role);
            }
            
        } catch (error) {
            console.error('❌ Erreur de session:', error);
            // La session n'est plus valide, nettoyer
            TokenManager.clearAll();
            UserManager.removeUser();
        }
    }
}

/**
 * Afficher un message de bienvenue pour l'utilisateur connecté
 */
function showWelcomeMessage(user) {
    // Cette fonction sera utilisée sur la page d'accueil
    const event = new CustomEvent('userSessionDetected', { detail: user });
    window.dispatchEvent(event);
}

/**
 * Déconnexion
 */
async function logout() {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
        try {
            // Appeler l'API de déconnexion
            await api.logoutAPI();
            
            showToast('success', 'Déconnexion réussie', 'À bientôt !');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
            
        } catch (error) {
            console.error('❌ Erreur de déconnexion:', error);
            
            // Déconnecter quand même localement
            TokenManager.clearAll();
            UserManager.removeUser();
            
            window.location.href = 'index.html';
        }
    }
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
    toast.className = `bg-white border-2 rounded-xl shadow-lg p-4 max-w-md fade-in ${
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
                ${message ? `<p class="text-sm text-gray-600">${message}</p>` : ''}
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
        toast.style.transition = 'all 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

/**
 * Obtenir le label du rôle en français
 */
function getRoleLabel(role) {
    const labels = {
        'declarant': 'Déclarant',
        'psychologist': 'Psychologue/Analyste',
        'regional_manager': 'Manager Régional',
        'governance': 'Direction'
    };
    return labels[role] || role;
}

/**
 * Exporter les fonctions pour utilisation globale
 */
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.checkAuth = checkAuth;
window.checkExistingSession = checkExistingSession;
window.showToast = showToast;
window.logout = logout;
window.getRoleLabel = getRoleLabel;

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', async () => {
    console.log('✅ Auth.js chargé avec succès');
    
    // Vérifier la session existante
    await checkExistingSession();
    
    // Vérifier l'authentification pour les pages protégées
    await checkAuthOnLoad();
});

console.log('✅ Auth.js initialisé');
// Ajoutez cette fonction à la fin de votre auth.js existant

/**
 * Gérer la connexion avec vérification du rôle
 */
async function handleLoginWithRole(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitButton = form.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    
    // Désactiver le bouton pendant le traitement
    submitButton.disabled = true;
    submitButton.innerHTML = `
        <svg class="animate-spin h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    `;
    
    try {
        const formData = new FormData(form);
        const email = formData.get('email')?.trim();
        const password = formData.get('password');
        const selectedRole = formData.get('selectedRole'); // Rôle sélectionné sur la carte
        const rememberMe = formData.get('remember') === 'on';
        
        // Validation basique
        if (!email || !password) {
            showToast('error', 'Erreur', 'Veuillez remplir tous les champs');
            return;
        }
        
        if (!selectedRole) {
            showToast('error', 'Rôle non sélectionné', 'Veuillez sélectionner votre rôle');
            return;
        }
        
        if (!email.endsWith('@sos.org')) {
            showToast('error', 'Email invalide', 'Veuillez utiliser une adresse email @sos.org');
            return;
        }
        
        console.log('🔐 Tentative de connexion avec le rôle:', selectedRole, 'pour:', email);
        
        // Appel API
        const response = await api.login({
            email: email,
            password: password
        });
        
        console.log('✅ Connexion réussie:', response);
        
        // Vérifier que le rôle de l'utilisateur correspond au rôle sélectionné
        if (response.user.role !== selectedRole) {
            // Rôle incorrect, déconnexion
            TokenManager.clearAll();
            UserManager.removeUser();
            
            const roleLabels = {
                'declarant': 'Déclarant',
                'psychologist': 'Psychologue',
                'regional_manager': 'Manager Régional',
                'governance': 'Direction'
            };
            
            showToast('error', 'Accès refusé', 
                `Vous tentez d'accéder à l'espace "${roleLabels[selectedRole]}" mais vous êtes "${roleLabels[response.user.role]}". Veuillez sélectionner le bon rôle.`);
            return;
        }
        
        // Message de succès
        showToast('success', 'Connexion réussie', `Bienvenue ${response.user.name} !`);
        
        // Attendre un peu pour que l'utilisateur voie le message
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Redirection vers le dashboard approprié
        redirectToDashboard(response.user.role);
        
    } catch (error) {
        console.error('❌ Erreur de connexion:', error);
        
        let errorMessage = 'Une erreur est survenue lors de la connexion';
        
        if (error.message.includes('401') || error.message.includes('Invalid credentials')) {
            errorMessage = 'Email ou mot de passe incorrect';
        } else if (error.message.includes('connexion')) {
            errorMessage = error.message;
        }
        
        showToast('error', 'Erreur de connexion', errorMessage);
        
    } finally {
        // Réactiver le bouton
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
    }
}

// Exporter la nouvelle fonction
window.handleLoginWithRole = handleLoginWithRole;