// ================================================================
// API.JS - CLIENT API ADAPTÉ À VOTRE BASE DE DONNÉES MYSQL
// ================================================================

// Configuration de l'API
const API_CONFIG = {
    BASE_URL: 'http://localhost:8001',  // Changez selon votre configuration
    ENDPOINTS: {
        // Auth
        REGISTER: '/api/auth/register',
        LOGIN: '/api/auth/login',
        LOGOUT: '/api/auth/logout',
        ME: '/api/auth/me',
        
        // Incidents
        INCIDENTS: '/api/incidents',
        INCIDENT_DETAIL: (id) => `/api/incidents/${id}`,
        INCIDENT_CLASSIFY: (id) => `/api/incidents/${id}/classify`,
        INCIDENT_ESCALATE: (id) => `/api/incidents/${id}/escalate`,
        
        // Timeline
        TIMELINE: (id) => `/api/incidents/${id}/timeline`,
        
        // Stats
        STATS: '/api/stats',
        DASHBOARD_STATS: '/api/stats/dashboard',
        VILLAGE_STATS: '/api/stats/village',
        
        // Notifications
        NOTIFICATIONS: '/api/notifications',
        NOTIFICATION_READ: (id) => `/api/notifications/${id}/read`,
    }
};

// Mapping des rôles (pour l'affichage)
const ROLE_LABELS = {
    'declarant': 'Déclarant',
    'psychologist': 'Psychologue',
    'regional_manager': 'Manager Régional',
    'governance': 'Direction'
};

// Mapping des dashboards par rôle
const DASHBOARD_MAPPING = {
    'declarant': 'declarant-dashboard.html',
    'psychologist': 'analyst.html',
    'regional_manager': 'regional-dashboard.html',
    'governance': 'governance.html'
};

// ==================== GESTION DES TOKENS ====================
class TokenManager {
    static TOKEN_KEY = 'authToken';
    
    static setToken(token) {
        if (token) {
            localStorage.setItem(this.TOKEN_KEY, token);
            console.log('🔑 Token sauvegardé');
        }
    }
    
    static getToken() {
        return localStorage.getItem(this.TOKEN_KEY);
    }
    
    static removeToken() {
        localStorage.removeItem(this.TOKEN_KEY);
        console.log('🔑 Token supprimé');
    }
    
    static hasToken() {
        return !!this.getToken();
    }
    
    static clearAll() {
        this.removeToken();
    }
}

// ==================== GESTION DES UTILISATEURS ====================
class UserManager {
    static USER_KEY = 'currentUser';
    
    static setUser(user) {
        if (user) {
            localStorage.setItem(this.USER_KEY, JSON.stringify(user));
            console.log('👤 Utilisateur sauvegardé:', user.name, 'Rôle:', user.role);
        }
    }
    
    static getUser() {
        const user = localStorage.getItem(this.USER_KEY);
        return user ? JSON.parse(user) : null;
    }
    
    static removeUser() {
        localStorage.removeItem(this.USER_KEY);
        console.log('👤 Utilisateur supprimé');
    }
    
    static hasUser() {
        return !!this.getUser();
    }
    
    static getRole() {
        const user = this.getUser();
        return user ? user.role : null;
    }
}

// ==================== CLIENT API ====================
class APIClient {
    constructor(baseURL) {
        this.baseURL = baseURL;
    }
    
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const token = TokenManager.getToken();
        
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                ...options.headers,
            },
        };
        
        // Ajouter le token d'authentification si disponible
        if (token && !options.skipAuth) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        
        try {
            console.log(`🌐 Requête API: ${options.method || 'GET'} ${endpoint}`);
            
            const response = await fetch(url, config);
            
            // Gérer les erreurs 401 (non authentifié)
            if (response.status === 401 && !options.skipAuth) {
                console.log('🔒 Session expirée - nettoyage...');
                TokenManager.clearAll();
                UserManager.removeUser();
                
                // Rediriger vers la page de login si on n'y est pas déjà
                const currentPage = window.location.pathname.split('/').pop();
                if (!['login-auth.html', 'index.html', ''].includes(currentPage)) {
                    window.location.href = '/login-auth.html';
                }
                
                throw new Error('Session expirée. Veuillez vous reconnecter.');
            }
            
            // Vérifier si la réponse est OK
            if (!response.ok) {
                let errorMessage = `Erreur HTTP ${response.status}`;
                
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.detail || errorData.message || errorData.error || errorMessage;
                } catch (e) {
                    // Ignorer si la réponse n'est pas du JSON
                }
                
                throw new Error(errorMessage);
            }
            
            // Pas de contenu (204)
            if (response.status === 204) {
                return null;
            }
            
            // Retourner les données JSON
            const data = await response.json();
            console.log('✅ Réponse API reçue:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Erreur API:', error.message);
            
            // Gérer les erreurs de connexion réseau
            if (error.message === 'Failed to fetch') {
                throw new Error('Impossible de se connecter au serveur. Vérifiez votre connexion.');
            }
            
            throw error;
        }
    }
    
    // ==================== AUTH ====================
    
    /**
     * Inscription d'un nouvel utilisateur
     */
    async register(userData) {
        const response = await this.request(API_CONFIG.ENDPOINTS.REGISTER, {
            method: 'POST',
            body: JSON.stringify(userData),
            skipAuth: true,
        });
        
        // Sauvegarder le token et l'utilisateur si retournés
        if (response.access_token) {
            TokenManager.setToken(response.access_token);
        }
        
        if (response.user) {
            UserManager.setUser(response.user);
        } else if (response.user_data) {
            UserManager.setUser(response.user_data);
        }
        
        return response;
    }
    
    /**
     * Connexion d'un utilisateur
     * Note: Le rôle n'est pas envoyé à l'API, il est récupéré depuis la base de données
     */
    async login(credentials) {
        // Extraire seulement email et password (ignorer le rôle sélectionné)
        const { email, password } = credentials;
        
        console.log('📤 Tentative de connexion pour:', email);
        
        const response = await this.request(API_CONFIG.ENDPOINTS.LOGIN, {
            method: 'POST',
            body: JSON.stringify({ email, password }),
            skipAuth: true,
        });
        
        // Sauvegarder le token
        if (response.access_token) {
            TokenManager.setToken(response.access_token);
        }
        
        // Sauvegarder les informations utilisateur (avec le rôle de la base de données)
        if (response.user) {
            UserManager.setUser(response.user);
            console.log('✅ Utilisateur connecté - Rôle BD:', response.user.role);
        } else if (response.user_data) {
            UserManager.setUser(response.user_data);
            console.log('✅ Utilisateur connecté - Rôle BD:', response.user_data.role);
        }
        
        return response;
    }
    
    /**
     * Récupérer l'utilisateur courant
     */
    async getCurrentUser() {
        try {
            const response = await this.request(API_CONFIG.ENDPOINTS.ME);
            
            if (response) {
                UserManager.setUser(response);
                console.log('👤 Utilisateur actuel:', response.name, 'Rôle BD:', response.role);
            }
            
            return response;
        } catch (error) {
            console.error('❌ Erreur récupération utilisateur:', error);
            
            // En cas d'erreur, nettoyer la session
            if (error.message.includes('Session expirée') || error.message.includes('401')) {
                TokenManager.clearAll();
                UserManager.removeUser();
            }
            
            throw error;
        }
    }
    
    /**
     * Vérifier si le rôle sélectionné correspond au rôle dans la base de données
     */
    verifyRole(selectedRole) {
        const user = UserManager.getUser();
        if (!user) return false;
        
        const dbRole = user.role;
        const isValid = dbRole === selectedRole;
        
        if (!isValid) {
            console.warn(`⚠️ Rôle mismatch: sélectionné=${selectedRole}, BD=${dbRole}`);
        } else {
            console.log(`✅ Rôle vérifié: ${dbRole}`);
        }
        
        return isValid;
    }
    
    /**
     * Déconnexion
     */
    async logoutAPI() {
        try {
            if (TokenManager.hasToken()) {
                await this.request(API_CONFIG.ENDPOINTS.LOGOUT, { 
                    method: 'POST' 
                });
            }
        } catch (error) {
            console.error('❌ Erreur lors de la déconnexion API:', error);
        } finally {
            // Toujours nettoyer le stockage local
            TokenManager.clearAll();
            UserManager.removeUser();
            console.log('👋 Utilisateur déconnecté');
        }
    }
    
    // ==================== INCIDENTS ====================
    
    /**
     * Récupérer la liste des incidents avec filtres
     */
    async getIncidents(filters = {}) {
        const params = new URLSearchParams();
        
        Object.keys(filters).forEach(key => {
            const value = filters[key];
            if (value !== null && value !== undefined && value !== '') {
                params.append(key, value);
            }
        });
        
        const query = params.toString() ? `?${params.toString()}` : '';
        return await this.request(`${API_CONFIG.ENDPOINTS.INCIDENTS}${query}`);
    }
    
    /**
     * Récupérer un incident par son ID
     */
    async getIncident(id) {
        return await this.request(API_CONFIG.ENDPOINTS.INCIDENT_DETAIL(id));
    }
    
    /**
     * Créer un nouvel incident
     */
    async createIncident(incidentData) {
        return await this.request(API_CONFIG.ENDPOINTS.INCIDENTS, {
            method: 'POST',
            body: JSON.stringify(incidentData),
        });
    }
    
    /**
     * Mettre à jour un incident
     */
    async updateIncident(id, incidentData) {
        return await this.request(API_CONFIG.ENDPOINTS.INCIDENT_DETAIL(id), {
            method: 'PUT',
            body: JSON.stringify(incidentData),
        });
    }
    
    /**
     * Classifier un incident (pour les analystes)
     */
    async classifyIncident(id, classification, notes = '') {
        return await this.request(API_CONFIG.ENDPOINTS.INCIDENT_CLASSIFY(id), {
            method: 'POST',
            body: JSON.stringify({ 
                classification, 
                notes,
                timestamp: new Date().toISOString()
            }),
        });
    }
    
    /**
     * Escalader un incident vers le niveau supérieur
     */
    async escalateIncident(id, notes = '') {
        return await this.request(API_CONFIG.ENDPOINTS.INCIDENT_ESCALATE(id), {
            method: 'POST',
            body: JSON.stringify({ 
                notes,
                timestamp: new Date().toISOString()
            }),
        });
    }
    
    // ==================== TIMELINE ====================
    
    /**
     * Récupérer la timeline d'un incident
     */
    async getIncidentTimeline(id) {
        return await this.request(API_CONFIG.ENDPOINTS.TIMELINE(id));
    }
    
    /**
     * Ajouter un événement à la timeline
     */
    async addTimelineEvent(id, eventData) {
        return await this.request(API_CONFIG.ENDPOINTS.TIMELINE(id), {
            method: 'POST',
            body: JSON.stringify({
                ...eventData,
                timestamp: new Date().toISOString()
            }),
        });
    }
    
    // ==================== STATISTIQUES ====================
    
    /**
     * Récupérer les statistiques du dashboard
     */
    async getDashboardStats() {
        return await this.request(API_CONFIG.ENDPOINTS.DASHBOARD_STATS);
    }
    
    /**
     * Récupérer les statistiques par village
     */
    async getVillageStats(village = null) {
        const query = village ? `?village=${encodeURIComponent(village)}` : '';
        return await this.request(`${API_CONFIG.ENDPOINTS.VILLAGE_STATS}${query}`);
    }
    
    /**
     * Récupérer les statistiques générales
     */
    async getStats() {
        return await this.request(API_CONFIG.ENDPOINTS.STATS);
    }
    
    // ==================== NOTIFICATIONS ====================
    
    /**
     * Récupérer les notifications de l'utilisateur
     */
    async getNotifications() {
        return await this.request(API_CONFIG.ENDPOINTS.NOTIFICATIONS);
    }
    
    /**
     * Marquer une notification comme lue
     */
    async markNotificationAsRead(notificationId) {
        return await this.request(API_CONFIG.ENDPOINTS.NOTIFICATION_READ(notificationId), {
            method: 'POST',
        });
    }
    
    /**
     * Marquer toutes les notifications comme lues
     */
    async markAllNotificationsAsRead() {
        return await this.request(API_CONFIG.ENDPOINTS.NOTIFICATIONS + '/read-all', {
            method: 'POST',
        });
    }
}

// ==================== INSTANCE UNIQUE ====================
const api = new APIClient(API_CONFIG.BASE_URL);

// ==================== FONCTIONS UTILITAIRES ====================

/**
 * Vérifier si l'utilisateur est authentifié
 */
function isAuthenticated() {
    return TokenManager.hasToken() && UserManager.hasUser();
}

/**
 * Obtenir le rôle de l'utilisateur connecté
 */
function getUserRole() {
    return UserManager.getRole();
}

/**
 * Rediriger vers le dashboard approprié selon le rôle
 */
function redirectToDashboard(role = null) {
    const userRole = role || UserManager.getRole();
    
    if (!userRole) {
        console.error('❌ Aucun rôle trouvé pour la redirection');
        window.location.href = 'login-auth.html';
        return;
    }
    
    // Vérifier que le rôle est valide
    if (!DASHBOARD_MAPPING[userRole]) {
        console.error(`❌ Rôle invalide: ${userRole}`);
        window.location.href = 'index.html';
        return;
    }
    
    const dashboardUrl = DASHBOARD_MAPPING[userRole];
    console.log(`🔄 Redirection vers ${dashboardUrl} pour le rôle ${userRole} (${ROLE_LABELS[userRole]})`);
    
    // Petite pause pour voir le message de succès
    setTimeout(() => {
        window.location.href = dashboardUrl;
    }, 500);
}

/**
 * Vérifier l'authentification au chargement de la page
 */
async function checkAuthOnLoad() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const publicPages = ['index.html', 'login-auth.html', 'register.html', ''];
    
    // Si c'est une page publique, pas besoin de vérifier
    if (publicPages.includes(currentPage)) {
        console.log('🌐 Page publique:', currentPage);
        return;
    }
    
    console.log('🔒 Page protégée:', currentPage);
    
    // Vérifier si l'utilisateur est authentifié
    if (!isAuthenticated()) {
        console.log('🔒 Non authentifié - redirection vers login');
        window.location.href = 'login-auth.html';
        return;
    }
    
    // Vérifier que le token est toujours valide
    try {
        const user = await api.getCurrentUser();
        console.log('✅ Session valide pour:', user.name, 'Rôle:', user.role);
    } catch (error) {
        console.error('❌ Session invalide:', error);
        TokenManager.clearAll();
        UserManager.removeUser();
        window.location.href = 'login-auth.html';
    }
}

/**
 * Obtenir le libellé du rôle en français
 */
function getRoleLabel(role) {
    return ROLE_LABELS[role] || role;
}

/**
 * Vérifier si l'utilisateur a un rôle spécifique
 */
function hasRole(role) {
    const userRole = UserManager.getRole();
    return userRole === role;
}

/**
 * Vérifier si l'utilisateur a l'un des rôles spécifiés
 */
function hasAnyRole(roles) {
    const userRole = UserManager.getRole();
    return roles.includes(userRole);
}

// ==================== EXPORT GLOBAL ====================
window.api = api;
window.TokenManager = TokenManager;
window.UserManager = UserManager;
window.API_CONFIG = API_CONFIG;
window.isAuthenticated = isAuthenticated;
window.getUserRole = getUserRole;
window.redirectToDashboard = redirectToDashboard;
window.checkAuthOnLoad = checkAuthOnLoad;
window.getRoleLabel = getRoleLabel;
window.hasRole = hasRole;
window.hasAnyRole = hasAnyRole;
window.ROLE_LABELS = ROLE_LABELS;
window.DASHBOARD_MAPPING = DASHBOARD_MAPPING;

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ API Client chargé et prêt');
    console.log('🔗 Base URL:', API_CONFIG.BASE_URL);
    console.log('📋 Rôles disponibles:', Object.keys(ROLE_LABELS).join(', '));
    
    // Vérifier l'authentification si nécessaire
    checkAuthOnLoad();
});

console.log('✅ API.js initialisé avec succès');