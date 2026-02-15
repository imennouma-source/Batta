// ==================== CONFIGURATION ====================
const USERS_STORAGE_KEY = 'registeredUsers';

// ==================== GESTION DES VILLAGES ====================
function toggleVillageRegion() {
    const role = document.querySelector('[name="role"]').value;
    const villageField = document.getElementById('villageField');
    const villageSelect = document.querySelector('[name="village"]');
    
    if (role === 'declarant' || role === 'psychologist') {
        // Déclarants et Psychologues sont assignés à un village
        villageField.classList.remove('hidden');
        villageSelect.required = true;
    } else if (role === 'regional_manager') {
        // Managers régionaux supervisent plusieurs villages
        villageField.classList.remove('hidden');
        villageSelect.required = true;
    } else if (role === 'governance') {
        // Direction n'a pas besoin de village spécifique
        villageField.classList.add('hidden');
        villageSelect.required = false;
        villageSelect.value = 'Bureau National'; // Valeur par défaut
    } else {
        villageField.classList.add('hidden');
        villageSelect.required = false;
    }
}

// ==================== VALIDATION ====================
function validatePassword(password) {
    const errors = [];
    
    if (password.length < 8) {
        errors.push('Le mot de passe doit contenir au moins 8 caractères');
    }
    
    if (!/[A-Z]/.test(password)) {
        errors.push('Le mot de passe doit contenir au moins une majuscule');
    }
    
    if (!/[a-z]/.test(password)) {
        errors.push('Le mot de passe doit contenir au moins une minuscule');
    }
    
    if (!/[0-9]/.test(password)) {
        errors.push('Le mot de passe doit contenir au moins un chiffre');
    }
    
    return errors;
}

function validateEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@sos\.org$/;
    return emailRegex.test(email);
}

function checkEmailExists(email) {
    const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
    return users.some(user => user.email === email);
}

// ==================== GESTION DE L'INSCRIPTION ====================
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
        // Récupérer les données du formulaire
        const formData = new FormData(form);
        const name = formData.get('name')?.trim();
        const email = formData.get('email')?.trim();
        const phone = formData.get('phone')?.trim() || '';
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const role = formData.get('role');
        const village = formData.get('village') || 'Bureau National';
        const termsAccepted = formData.get('terms') === 'on';
        
        // Validations
        if (!name || !email || !password || !role) {
            showToast('error', 'Erreur', 'Veuillez remplir tous les champs obligatoires');
            return;
        }
        
        if (!validateEmail(email)) {
            showToast('error', 'Email invalide', 'Veuillez utiliser une adresse email @sos.org');
            return;
        }
        
        if (checkEmailExists(email)) {
            showToast('error', 'Compte existant', 'Un compte avec cet email existe déjà');
            return;
        }
        
        if (password !== confirmPassword) {
            showToast('error', 'Erreur', 'Les mots de passe ne correspondent pas');
            return;
        }
        
        const passwordErrors = validatePassword(password);
        if (passwordErrors.length > 0) {
            showToast('error', 'Mot de passe invalide', passwordErrors.join('. '));
            return;
        }
        
        if (!termsAccepted) {
            showToast('error', 'Conditions non acceptées', 'Veuillez accepter les conditions d\'utilisation');
            return;
        }
        
        if ((role === 'declarant' || role === 'psychologist' || role === 'regional_manager') && !village) {
            showToast('error', 'Village manquant', 'Veuillez sélectionner votre village');
            return;
        }
        
        // Créer le nouvel utilisateur
        const newUser = {
            id: 'user-' + Date.now(),
            email,
            password, // En production, utiliser un hash (bcrypt)
            name,
            role,
            village,
            phone,
            createdAt: new Date().toISOString()
        };
        
        // Sauvegarder l'utilisateur
        const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
        users.push(newUser);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        
        // Créer une session automatiquement
        const authToken = generateAuthToken(newUser);
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('currentUser', JSON.stringify({
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            village: newUser.village,
            phone: newUser.phone
        }));
        
        // Message de succès
        showToast('success', 'Inscription réussie', `Bienvenue ${name} !`);
        
        // Attendre un peu pour que l'utilisateur voie le message
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Redirection vers le dashboard approprié
        redirectToDashboard(role);
        
    } catch (error) {
        console.error('❌ Erreur d\'inscription:', error);
        showToast('error', 'Erreur', 'Une erreur est survenue lors de l\'inscription');
    } finally {
        // Réactiver le bouton
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
    }
}

// ==================== UTILITAIRES ====================
function generateAuthToken(user) {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2);
    const token = btoa(`${user.email}:${timestamp}:${randomString}`);
    return token;
}

function redirectToDashboard(role) {
    const dashboards = {
        'declarant': 'declarant-dashboard.html',
        'psychologist': 'analyst-dashboard.html',
        'regional_manager': 'regional-dashboard.html',
        'governance': 'governance-dashboard.html'
    };
    
    const dashboardUrl = dashboards[role];
    
    if (!dashboardUrl) {
        console.error('❌ Rôle inconnu:', role);
        showToast('error', 'Erreur', 'Rôle utilisateur inconnu');
        return;
    }
    
    console.log('🔄 Redirection vers:', dashboardUrl);
    window.location.href = dashboardUrl;
}

function showToast(type, title, message) {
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
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// ==================== VALIDATION EN TEMPS RÉEL ====================
function setupRealtimeValidation() {
    const passwordInput = document.querySelector('input[name="password"]');
    const confirmPasswordInput = document.querySelector('input[name="confirmPassword"]');
    const emailInput = document.querySelector('input[name="email"]');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const errors = validatePassword(this.value);
            if (errors.length > 0 && this.value.length >= 8) {
                this.setCustomValidity(errors.join('. '));
            } else {
                this.setCustomValidity('');
            }
        });
    }
    
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            if (this.value !== passwordInput.value) {
                this.setCustomValidity('Les mots de passe ne correspondent pas');
            } else {
                this.setCustomValidity('');
            }
        });
    }
    
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.setCustomValidity('Veuillez utiliser une adresse email @sos.org');
            } else if (this.value && checkEmailExists(this.value)) {
                this.setCustomValidity('Cet email est déjà utilisé');
            } else {
                this.setCustomValidity('');
            }
        });
    }
}

// ==================== VÉRIFICATION SESSION EXISTANTE ====================
async function checkExistingSession() {
    const authToken = localStorage.getItem('authToken');
    const currentUser = localStorage.getItem('currentUser');
    
    if (authToken && currentUser) {
        try {
            const user = JSON.parse(currentUser);
            showToast('info', 'Déjà connecté', 'Redirection vers votre dashboard...');
            await new Promise(resolve => setTimeout(resolve, 1500));
            redirectToDashboard(user.role);
        } catch (error) {
            console.error('Erreur de lecture de session:', error);
            localStorage.removeItem('authToken');
            localStorage.removeItem('currentUser');
        }
    }
}

// ==================== INITIALISATION ====================
window.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Register.js initialisé');
    
    // Vérifier si déjà connecté
    checkExistingSession();
    
    // Configurer la validation en temps réel
    setupRealtimeValidation();
    
    // Initialiser les gestionnaires d'événements
    const roleSelect = document.querySelector('[name="role"]');
    if (roleSelect) {
        roleSelect.addEventListener('change', toggleVillageRegion);
    }
});

// Exporter les fonctions pour utilisation globale
window.handleRegister = handleRegister;
window.toggleVillageRegion = toggleVillageRegion;
window.showToast = showToast;

console.log('✅ Register.js chargé avec succès');
