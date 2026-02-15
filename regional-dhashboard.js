// ==================== CONFIGURATION ====================
const STORAGE_KEY = 'childProtectionReports';
const USERS_KEY = 'appUsers';
const NOTIFICATIONS_KEY = 'appNotifications';
const HISTORY_KEY = 'regionalHistory';

// Récupérer les informations de l'utilisateur connecté depuis le localStorage
let currentUser = null;
let REGIONAL_VILLAGE = '';

let reports = [];
let users = [];
let notifications = [];
let filteredAnalysts = [];
let filteredReports = [];

// ==================== CHARGEMENT DE L'UTILISATEUR ====================
function loadCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
        try {
            currentUser = JSON.parse(userJson);
            REGIONAL_VILLAGE = currentUser.village || '';
           
            // Mettre à jour l'affichage
            document.getElementById('regionalName').textContent = currentUser.nom || 'Coordinateur Régional';
            document.getElementById('regionalFullName').textContent = currentUser.nom || 'Coordinateur Régional';
            document.getElementById('regionalEmail').textContent = currentUser.email || '';
            document.getElementById('regionalEmailDisplay').textContent = currentUser.email || '';
            document.getElementById('regionalVillage').textContent = REGIONAL_VILLAGE;
            document.getElementById('regionalVillageDisplay').textContent = `Village: ${REGIONAL_VILLAGE}`;
            document.getElementById('villageName').textContent = REGIONAL_VILLAGE;
           
            return true;
        } catch (e) {
            console.error('Erreur chargement utilisateur:', e);
        }
    }
   
    // Rediriger vers login si pas d'utilisateur
    window.location.href = 'login-auth.html';
    return false;
}

// ==================== CHARGEMENT DES DONNÉES ====================
function loadData() {
    if (!loadCurrentUser()) return;

    // Charger les signalements
    const savedReports = localStorage.getItem(STORAGE_KEY);
    if (savedReports) {
        try {
            reports = JSON.parse(savedReports);
        } catch (e) {
            reports = [];
        }
    }

    // Charger les utilisateurs (analystes)
    const savedUsers = localStorage.getItem(USERS_KEY);
    if (savedUsers) {
        try {
            users = JSON.parse(savedUsers);
        } catch (e) {
            users = [];
        }
    } else {
        // Données de démonstration
        users = [
            {
                id: 'analyst-001',
                nom: 'Dr. Sophie Martin',
                email: 'sophie.martin@protect.org',
                role: 'analyst',
                village: REGIONAL_VILLAGE,
                status: 'online',
                lastActive: new Date().toISOString(),
                reportsAssigned: 3
            },
            {
                id: 'analyst-002',
                nom: 'Dr. Paul Dubois',
                email: 'paul.dubois@protect.org',
                role: 'analyst',
                village: REGIONAL_VILLAGE,
                status: 'online',
                lastActive: new Date().toISOString(),
                reportsAssigned: 2
            },
            {
                id: 'analyst-003',
                nom: 'Dr. Claire Bernard',
                email: 'claire.bernard@protect.org',
                role: 'analyst',
                village: REGIONAL_VILLAGE,
                status: 'offline',
                lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                reportsAssigned: 1
            }
        ];
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    // Charger les notifications
    const notifSaved = localStorage.getItem(NOTIFICATIONS_KEY);
    if (notifSaved) {
        try {
            notifications = JSON.parse(notifSaved);
        } catch (e) {
            notifications = [];
        }
    }

    updateDisplay();
    startTimers();
}

// ==================== FILTRAGE ====================
function getAnalystsByVillage() {
    return users.filter(user =>
        user.role === 'analyst' && user.village === REGIONAL_VILLAGE
    );
}

function getReportsByVillage() {
    return reports.filter(report => report.village === REGIONAL_VILLAGE);
}

function filterData() {
    const search = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const analystFilter = document.getElementById('analystFilter')?.value || '';
    const statusFilter = document.getElementById('statusFilter')?.value || '';

    const analysts = getAnalystsByVillage();
    const allReports = getReportsByVillage();

    // Filtrer les analystes
    filteredAnalysts = analysts.filter(analyst => {
        if (search && !analyst.nom.toLowerCase().includes(search) &&
            !analyst.email.toLowerCase().includes(search)) {
            return false;
        }
        return true;
    });

    // Filtrer les signalements
    filteredReports = allReports.filter(report => {
        if (search && !report.description?.toLowerCase().includes(search) &&
            !report.childName?.toLowerCase().includes(search) &&
            !report.id?.toLowerCase().includes(search)) {
            return false;
        }
        if (analystFilter && report.analystId !== analystFilter) return false;
        if (statusFilter && report.status !== statusFilter) return false;
        return true;
    });

    displayAnalysts(filteredAnalysts);
    displayReports(filteredReports);
    updateStats();
}

// ==================== AFFICHAGE ====================
function updateDisplay() {
    const analysts = getAnalystsByVillage();
    const allReports = getReportsByVillage();
   
    filteredAnalysts = analysts;
    filteredReports = allReports;

    // Mettre à jour le filtre des analystes
    const analystFilter = document.getElementById('analystFilter');
    analystFilter.innerHTML = '<option value="">Tous les analystes</option>' +
        analysts.map(a => `<option value="${a.id}">${a.nom}</option>`).join('');

    displayAnalysts(analysts);
    displayReports(allReports);
    displayRecentReports(allReports);
    updateStats();
    updateNotifications();
    updateHistory();
}

function displayAnalysts(analystsToShow) {
    const container = document.getElementById('analystsList');
    const noAnalysts = document.getElementById('noAnalysts');

    if (analystsToShow.length === 0) {
        container.innerHTML = '';
        noAnalysts.classList.remove('hidden');
        return;
    }

    noAnalysts.classList.add('hidden');
   
    container.innerHTML = analystsToShow.map(analyst => {
        const analystReports = reports.filter(r => r.analystId === analyst.id);
        const totalReports = analystReports.length;
        const pendingReports = analystReports.filter(r => r.status === 'en-attente').length;
        const completedReports = analystReports.filter(r => r.status === 'cloture').length;
       
        const lastActive = new Date(analyst.lastActive || analyst.lastLogin || Date.now());
        const timeAgo = getTimeAgo(lastActive);

        return `
            <div onclick="viewAnalystDetails('${analyst.id}')" class="analyst-card ${analyst.status === 'online' ? 'online' : 'offline'} border-2 border-gray-200 rounded-xl p-4 hover:shadow-lg transition cursor-pointer">
                <div class="flex items-start justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 rounded-full bg-gradient-to-r from-blue-800 to-blue-600 text-white flex items-center justify-center font-bold text-lg">
                            ${analyst.nom.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <div>
                            <h4 class="font-semibold text-gray-900">${analyst.nom}</h4>
                            <p class="text-xs text-gray-500">${analyst.email}</p>
                            <div class="flex items-center gap-2 mt-1">
                                <span class="text-xs ${analyst.status === 'online' ? 'text-green-600' : 'text-gray-500'}">
                                    ${analyst.status === 'online' ? '🟢 En ligne' : '⚪ Hors ligne'}
                                </span>
                                <span class="text-xs text-gray-400">• ${timeAgo}</span>
                            </div>
                        </div>
                    </div>
                    <span class="text-xs bg-gray-100 px-2 py-1 rounded-full">
                        ID: ${analyst.id}
                    </span>
                </div>
               
                <div class="grid grid-cols-3 gap-2 mt-3 text-center">
                    <div class="bg-blue-50 p-2 rounded-lg">
                        <p class="text-xs text-gray-600">Total</p>
                        <p class="font-bold text-primary">${totalReports}</p>
                    </div>
                    <div class="bg-yellow-50 p-2 rounded-lg">
                        <p class="text-xs text-gray-600">En attente</p>
                        <p class="font-bold text-yellow-600">${pendingReports}</p>
                    </div>
                    <div class="bg-green-50 p-2 rounded-lg">
                        <p class="text-xs text-gray-600">Clôturés</p>
                        <p class="font-bold text-green-600">${completedReports}</p>
                    </div>
                </div>

                <!-- Progression des rapports -->
                <div class="mt-3">
                    <div class="flex items-center justify-between text-xs mb-1">
                        <span class="text-gray-600">Progression globale</span>
                        <span class="font-medium">${totalReports > 0 ? Math.round((completedReports / totalReports) * 100) : 0}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${totalReports > 0 ? (completedReports / totalReports) * 100 : 0}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function displayReports(reportsToShow) {
    const tableBody = document.getElementById('reportsTableBody');
    const noReports = document.getElementById('noReportsTable');

    if (reportsToShow.length === 0) {
        tableBody.innerHTML = '';
        noReports.classList.remove('hidden');
        return;
    }

    noReports.classList.add('hidden');
   
    const sortedReports = [...reportsToShow].sort((a, b) => new Date(b.date) - new Date(a.date));

    tableBody.innerHTML = sortedReports.map(report => {
        const analyst = users.find(u => u.id === report.analystId);
        const reportsCompleted = Object.keys(report.reports || {}).length;
       
        const urgencyColors = {
            'critical': 'bg-red-100 text-red-800',
            'medium': 'bg-yellow-100 text-yellow-800',
            'low': 'bg-green-100 text-green-800'
        };

        const urgencyLabels = {
            'critical': 'Critique',
            'medium': 'Moyen',
            'low': 'Faible'
        };

        const timerClass = getTimerClass(report.timeRemaining);
        const date = new Date(report.date).toLocaleDateString('fr-FR');

        return `
            <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm font-mono text-primary">${report.id}</td>
                <td class="px-4 py-3 text-sm">${analyst ? analyst.nom : 'Non assigné'}</td>
                <td class="px-4 py-3 text-sm">${report.childName}</td>
                <td class="px-4 py-3 text-sm">${report.incidentType}</td>
                <td class="px-4 py-3">
                    <span class="px-2 py-1 rounded-full text-xs font-medium ${urgencyColors[report.urgencyLevel]}">
                        ${urgencyLabels[report.urgencyLevel]}
                    </span>
                </td>
                <td class="px-4 py-3">
                    <span class="status-badge ${report.status}">${getStatusLabel(report.status)}</span>
                </td>
                <td class="px-4 py-3 text-sm">
                    <div class="flex items-center gap-1">
                        <span class="font-medium">${reportsCompleted}/5</span>
                        <div class="w-16 progress-bar">
                            <div class="progress-fill" style="width: ${(reportsCompleted / 5) * 100}%"></div>
                        </div>
                    </div>
                </td>
                <td class="px-4 py-3">
                    ${(report.status === 'en-attente' || report.status === 'en-cours') ? `
                        <span class="text-xs ${timerClass}">${Math.floor(report.timeRemaining)}h</span>
                    ` : '-'}
                </td>
                <td class="px-4 py-3">
                    <button onclick="viewReportDetails('${report.id}')" class="text-primary hover:text-blue-700 text-sm font-medium">
                        Voir
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function displayRecentReports(reportsToShow) {
    const container = document.getElementById('recentReportsList');
    const noReports = document.getElementById('noReports');

    if (reportsToShow.length === 0) {
        container.innerHTML = '';
        noReports.classList.remove('hidden');
        return;
    }

    noReports.classList.add('hidden');
   
    const recent = [...reportsToShow]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);

    container.innerHTML = recent.map(report => {
        const analyst = users.find(u => u.id === report.analystId);
        const date = new Date(report.date).toLocaleString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
            <div onclick="viewReportDetails('${report.id}')" class="report-card p-3 border-2 border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="font-mono text-xs text-primary">${report.id}</span>
                            <span class="status-badge ${report.status} text-xs">${getStatusLabel(report.status)}</span>
                        </div>
                        <p class="text-sm font-medium">${report.childName}</p>
                        <p class="text-xs text-gray-500">Analyste: ${analyst ? analyst.nom : 'Non assigné'}</p>
                        <p class="text-xs text-gray-400">${date}</p>
                    </div>
                    <span class="text-xs bg-gray-100 px-2 py-1 rounded">
                        ${report.incidentType}
                    </span>
                </div>
            </div>
        `;
    }).join('');
}

function updateStats() {
    const analysts = getAnalystsByVillage();
    const allReports = getReportsByVillage();
   
    document.getElementById('totalAnalysts').textContent = analysts.length;
    document.getElementById('onlineAnalysts').textContent = analysts.filter(a => a.status === 'online').length;
    document.getElementById('totalReports').textContent = allReports.length;
    document.getElementById('pendingReports').textContent = allReports.filter(r => r.status === 'en-attente').length;
   
    const totalReportsGenerated = allReports.reduce((sum, r) => sum + Object.keys(r.reports || {}).length, 0);
    document.getElementById('totalReportsGenerated').textContent = totalReportsGenerated;
}

// ==================== GESTION DES TIMERS ====================
function startTimers() {
    setInterval(() => {
        const villageReports = getReportsByVillage();
        const now = new Date();
       
        let urgentCount = 0;
       
        villageReports.forEach(report => {
            if (report.status === 'en-attente' || report.status === 'en-cours') {
                const reportDate = new Date(report.date);
                const elapsedHours = (now - reportDate) / (1000 * 60 * 60);
                report.timeRemaining = Math.max(0, 48 - elapsedHours);
               
                if (report.timeRemaining <= 12 && report.timeRemaining > 0) {
                    urgentCount++;
                }
            }
        });
       
        updateTimeBanner(urgentCount);
        updateDisplay();
    }, 60000);
}

function updateTimeBanner(urgentCount) {
    const banner = document.getElementById('timeLimitBanner');
    const timerDisplay = document.getElementById('timerDisplay');
   
    if (urgentCount > 0) {
        banner.classList.remove('hidden');
        timerDisplay.textContent = `${urgentCount} signalement${urgentCount > 1 ? 's' : ''} urgent${urgentCount > 1 ? 's' : ''}`;
    } else {
        banner.classList.add('hidden');
    }
}

function getTimerClass(timeRemaining) {
    if (timeRemaining < 6) return 'timer-critical';
    if (timeRemaining < 12) return 'timer-warning';
    return 'timer-normal';
}

function getStatusLabel(status) {
    const labels = {
        'en-attente': 'En attente',
        'en-cours': 'En cours',
        'cloture': 'Clôturé',
        'faux': 'Faux signalement',
        'escalade': 'Escaladé'
    };
    return labels[status] || status;
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
   
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' ans';
   
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' mois';
   
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' jours';
   
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' heures';
   
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes';
   
    return Math.floor(seconds) + ' secondes';
}

// ==================== NOTIFICATIONS ====================
function updateNotifications() {
    const badge = document.getElementById('notificationBadge');
    const unread = notifications.filter(n =>
        n.target === 'regional' &&
        n.village === REGIONAL_VILLAGE &&
        !n.read
    ).length;
   
    if (unread > 0) {
        badge.textContent = unread;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function toggleNotifications() {
    showNotificationsPanel();
}

function showNotificationsPanel() {
    const regionalNotifications = notifications.filter(n =>
        n.target === 'regional' && n.village === REGIONAL_VILLAGE
    ).slice(0, 20);
   
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div class="p-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-800 to-blue-600 text-white">
                <h3 class="font-semibold">Notifications - ${REGIONAL_VILLAGE}</h3>
                <button onclick="closeModal()" class="p-1 hover:bg-white/20 rounded">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                </button>
            </div>
            <div class="p-4 space-y-2">
                ${regionalNotifications.map(notif => {
                    const date = new Date(notif.timestamp).toLocaleString('fr-FR');
                    return `
                        <div class="p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
                            <p class="text-sm">${notif.message}</p>
                            <p class="text-xs text-gray-500 mt-1">${date}</p>
                            ${notif.reportId ? `
                                <button onclick="viewReportDetails('${notif.reportId}')" class="text-xs text-primary mt-2 hover:underline">
                                    Voir le signalement →
                                </button>
                            ` : ''}
                        </div>
                    `;
                }).join('') || '<p class="text-gray-500 text-center py-4">Aucune notification</p>'}
            </div>
        </div>
    `;
    document.getElementById('modalContainer').appendChild(modal);
   
    notifications.forEach(n => {
        if (n.target === 'regional' && n.village === REGIONAL_VILLAGE) {
            n.read = true;
        }
    });
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    updateNotifications();
}

// ==================== HISTORIQUE ====================
function addToHistory(action, details, reportId = null) {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    history.unshift({
        id: Date.now().toString(),
        action,
        details,
        reportId,
        village: REGIONAL_VILLAGE,
        timestamp: new Date().toISOString(),
        regional: currentUser ? currentUser.nom : 'Régional'
    });
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    updateHistory();
}

function updateHistory() {
    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    const container = document.getElementById('historyLogs');
   
    if (!container) return;

    const villageHistory = history.filter(h => h.village === REGIONAL_VILLAGE).slice(0, 20);

    container.innerHTML = villageHistory.map(item => {
        const date = new Date(item.timestamp).toLocaleString('fr-FR');
        return `
            <div class="p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500 hover:shadow-md transition">
                <p class="text-xs text-gray-500">${date}</p>
                <p class="text-sm font-medium mt-1">${item.action}</p>
                <p class="text-xs text-gray-600 mt-1">${item.details}</p>
                ${item.reportId ? `
                    <p class="text-xs text-primary mt-1 font-mono">${item.reportId}</p>
                ` : ''}
            </div>
        `;
    }).join('');
}

function toggleHistorySidebar() {
    const sidebar = document.getElementById('historySidebar');
    sidebar.classList.toggle('translate-x-full');
}

// ==================== VUE DÉTAILS ====================
function viewAnalystDetails(analystId) {
    const analyst = users.find(u => u.id === analystId);
    if (!analyst) return;

    const analystReports = reports.filter(r => r.analystId === analystId);
   
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-800 to-blue-600 text-white">
                <h2 class="text-2xl font-semibold">Détails de l'analyste</h2>
            </div>
           
            <div class="p-6 space-y-6">
                <div class="bg-gray-50 p-4 rounded-xl">
                    <div class="flex items-center gap-4">
                        <div class="w-16 h-16 rounded-full bg-gradient-to-r from-blue-800 to-blue-600 text-white flex items-center justify-center font-bold text-2xl">
                            ${analyst.nom.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <div>
                            <h3 class="text-xl font-semibold">${analyst.nom}</h3>
                            <p class="text-gray-600">${analyst.email}</p>
                            <p class="text-sm text-gray-500 mt-1">ID: ${analyst.id}</p>
                            <p class="text-sm text-gray-500">Village: ${analyst.village}</p>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div class="bg-blue-50 p-4 rounded-xl">
                        <p class="text-sm text-gray-600">Total signalements</p>
                        <p class="text-3xl font-bold text-primary">${analystReports.length}</p>
                    </div>
                    <div class="bg-green-50 p-4 rounded-xl">
                        <p class="text-sm text-gray-600">Rapports générés</p>
                        <p class="text-3xl font-bold text-green-600">${analystReports.reduce((sum, r) => sum + Object.keys(r.reports || {}).length, 0)}</p>
                    </div>
                </div>

                <h4 class="text-lg font-semibold text-primary">Signalements traités</h4>
                <div class="space-y-3">
                    ${analystReports.map(report => {
                        const date = new Date(report.date).toLocaleDateString('fr-FR');
                        return `
                            <div class="border-2 border-gray-200 rounded-xl p-3">
                                <div class="flex items-center justify-between">
                                    <div>
                                        <span class="font-mono text-primary">${report.id}</span>
                                        <p class="font-medium">${report.childName}</p>
                                    </div>
                                    <span class="status-badge ${report.status}">${getStatusLabel(report.status)}</span>
                                </div>
                                <p class="text-xs text-gray-500 mt-1">Date: ${date}</p>
                            </div>
                        `;
                    }).join('') || '<p class="text-gray-500">Aucun signalement</p>'}
                </div>

                <div class="flex justify-end">
                    <button onclick="closeModal()" class="px-4 py-2 bg-primary text-white rounded-xl hover:bg-blue-900 transition">
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    `;
   
    document.getElementById('modalContainer').appendChild(modal);
    addToHistory('Consultation analyste', `Détails de l'analyste ${analyst.nom} consultés`);
}

function viewReportDetails(reportId) {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    const analyst = users.find(u => u.id === report.analystId);
   
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-800 to-blue-600 text-white">
                <h2 class="text-2xl font-semibold">Détails du signalement</h2>
                <p class="text-sm opacity-90 mt-1">${report.id}</p>
            </div>
           
            <div class="p-6 space-y-6">
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <p class="text-sm text-gray-600">Enfant</p>
                        <p class="font-medium text-lg">${report.childName}</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">Analyste</p>
                        <p class="font-medium">${analyst ? analyst.nom : 'Non assigné'}</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">Type d'incident</p>
                        <p class="font-medium">${report.incidentType}</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">Niveau d'urgence</p>
                        <p class="font-medium ${report.urgencyLevel === 'critical' ? 'text-red-600' : ''}">${report.urgencyLevel}</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">Statut</p>
                        <span class="status-badge ${report.status}">${getStatusLabel(report.status)}</span>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">Date du signalement</p>
                        <p class="font-medium">${new Date(report.date).toLocaleString('fr-FR')}</p>
                    </div>
                </div>

                <div>
                    <h4 class="text-sm font-medium text-gray-700 mb-2">Description</h4>
                    <p class="text-sm bg-gray-50 p-4 rounded-xl">${report.description}</p>
                </div>

                ${report.notes ? `
                    <div>
                        <h4 class="text-sm font-medium text-gray-700 mb-2">Notes de l'analyste</h4>
                        <p class="text-sm bg-blue-50 p-4 rounded-xl">${report.notes}</p>
                    </div>
                ` : ''}

                <h4 class="text-lg font-semibold text-primary">Rapports générés</h4>
                <div class="space-y-2">
                    ${Object.entries(report.reports || {}).map(([type, data]) => `
                        <div class="border-2 border-gray-200 rounded-xl p-3">
                            <div class="flex items-center justify-between">
                                <span class="font-medium">${type}</span>
                                <span class="text-xs text-gray-500">${new Date(data.completedAt).toLocaleDateString('fr-FR')}</span>
                            </div>
                            ${data.files && data.files.length > 0 ? `
                                <p class="text-xs text-gray-500 mt-1">📎 ${data.files.length} fichier(s) joint(s)</p>
                            ` : ''}
                        </div>
                    `).join('') || '<p class="text-gray-500">Aucun rapport généré</p>'}
                </div>

                <div class="flex justify-end gap-3">
                    <button onclick="closeModal()" class="px-4 py-2 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition">
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    `;
   
    document.getElementById('modalContainer').appendChild(modal);
    addToHistory('Consultation signalement', `Détails du signalement ${report.id} consultés`, report.id);
}

// ==================== DÉCONNEXION ====================
function logout() {
    showToast('info', 'Déconnexion en cours...');
   
    // Nettoyer les données de session
    localStorage.removeItem('currentUser');
   
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// ==================== FONCTIONS UTILITAIRES ====================
function closeModal() {
    document.getElementById('modalContainer').innerHTML = '';
}

function showToast(type, message) {
    const toast = document.createElement('div');
    toast.className = 'fade-in bg-white border-2 rounded-xl shadow-lg p-4 max-w-md ' +
        (type === 'success' ? 'border-green-500' :
         type === 'error' ? 'border-red-500' :
         type === 'warning' ? 'border-yellow-500' :
         'border-blue-500');
   
    toast.innerHTML = `
        <div class="flex items-start gap-3">
            <svg class="w-6 h-6 ${type === 'success' ? 'text-green-500' : type === 'error' ? 'text-red-500' : type === 'warning' ? 'text-yellow-500' : 'text-blue-500'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            <div class="flex-1">
                <p class="text-sm text-gray-900">${message}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="text-gray-400 hover:text-gray-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </button>
        </div>
    `;
   
    document.getElementById('toastContainer').appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
}

// ==================== INITIALISATION ====================
window.onload = function() {
    loadData();
   
    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY || e.key === USERS_KEY) {
            loadData();
        }
        if (e.key === NOTIFICATIONS_KEY) {
            notifications = JSON.parse(e.newValue || '[]');
            updateNotifications();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'h') {
            e.preventDefault();
            toggleHistorySidebar();
        }
    });
};
