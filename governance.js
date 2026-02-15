// ==================== direction.js ====================
// Configuration
const STORAGE_KEY = 'childProtectionReports';
const NOTIFICATIONS_KEY = 'appNotifications';
const USERS_KEY = 'appUsers';

let reports = [];
let notifications = [];
let currentUser = null;
let currentFilter = 'all';
let villageChart = null;
let villagesList = []; // Liste dynamique des villages

// Palette de couleurs pour les villages (8 couleurs différentes)
const COLORS = [
    { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200', chart: '#3b82f6', gradient: 'from-blue-50 to-blue-100' },
    { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', chart: '#10b981', gradient: 'from-green-50 to-green-100' },
    { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', chart: '#f59e0b', gradient: 'from-yellow-50 to-yellow-100' },
    { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-200', chart: '#8b5cf6', gradient: 'from-purple-50 to-purple-100' },
    { bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-200', chart: '#ec4899', gradient: 'from-pink-50 to-pink-100' },
    { bg: 'bg-teal-100', text: 'text-teal-800', border: 'border-teal-200', chart: '#14b8a6', gradient: 'from-teal-50 to-teal-100' },
    { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', chart: '#f43f5e', gradient: 'from-red-50 to-red-100' },
    { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-200', chart: '#6366f1', gradient: 'from-indigo-50 to-indigo-100' }
];

// ==================== FONCTIONS DE NAVIGATION ====================
function goToHome() {
    showToast('info', 'Retour à la page d\'accueil...');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function logout() {
    showToast('info', 'Déconnexion en cours...');
    localStorage.removeItem('currentUser');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

function switchToLogin() {
    showToast('info', 'Redirection vers la page de connexion...');
    setTimeout(() => {
        window.location.href = 'login-auth.html';
    }, 1000);
}

// ==================== CHARGEMENT DE L'UTILISATEUR ====================
function loadCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
        try {
            currentUser = JSON.parse(userJson);
            
            document.getElementById('directorName').textContent = currentUser.nom || 'Directeur National';
            document.getElementById('directorTitle').textContent = currentUser.titre || 'Direction Générale';
            
            const initials = (currentUser.nom || 'DN').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
            document.getElementById('directorInitials').textContent = initials;
            
            return true;
        } catch (e) {
            console.error('Erreur chargement utilisateur:', e);
        }
    }
    
    // Rediriger vers login si pas d'utilisateur
    window.location.href = 'login-auth.html';
    return false;
}

// ==================== EXTRACTION DES VILLAGES ====================
function extractVillagesFromReports() {
    const villages = new Set();
    
    reports.forEach(report => {
        if (report.village && report.village.trim() !== '') {
            villages.add(report.village);
        }
    });
    
    // Convertir en tableau et trier alphabétiquement
    return Array.from(villages).sort();
}

// ==================== CHARGEMENT DES DONNÉES ====================
function loadData() {
    if (!loadCurrentUser()) return;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            reports = JSON.parse(saved);
        } catch (e) {
            reports = [];
        }
    } else {
        // Données de démonstration
        reports = generateDemoData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    }

    // Extraire la liste des villages depuis les données
    villagesList = extractVillagesFromReports();

    const notifSaved = localStorage.getItem(NOTIFICATIONS_KEY);
    if (notifSaved) {
        try {
            notifications = JSON.parse(notifSaved);
        } catch (e) {
            notifications = [];
        }
    }

    updateVillageTabs();
    updateDisplay();
    updateNotifications();
    initChart();
}

// ==================== DONNÉES DE DÉMONSTRATION ====================
function generateDemoData() {
    const now = new Date();
    const villages = ['Gammarth', 'Akouda', 'Siliana', 'Mehrès', 'Sousse', 'Monastir', 'Djerba', 'Tunis'];
    
    const statuses = ['en-attente', 'en-cours', 'cloture', 'faux', 'escalade'];
    const types = ['health', 'violence', 'neglect', 'emotional', 'educational'];
    urgencies = ['low', 'medium', 'critical'];
    
    const reports = [];
    
    for (let i = 1; i <= 20; i++) {
        const village = villages[Math.floor(Math.random() * villages.length)];
        const date = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
        
        reports.push({
            id: `INC-2026-${i.toString().padStart(3, '0')}`,
            incidentType: types[Math.floor(Math.random() * types.length)],
            urgencyLevel: urgencies[Math.floor(Math.random() * urgencies.length)],
            childName: `Enfant ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}.`,
            allegedPerson: Math.random() > 0.5 ? `Personne ${Math.floor(Math.random() * 10)}` : '',
            village: village,
            description: `Description du signalement ${i} pour le village ${village}`,
            status: statuses[Math.floor(Math.random() * statuses.length)],
            date: date.toISOString(),
            reporter: `Déclarant ${Math.floor(Math.random() * 5) + 1}`,
            timeRemaining: Math.random() * 48,
            reports: Math.random() > 0.7 ? { initial: { completedAt: new Date().toISOString() } } : {},
            classification: Math.random() > 0.8 ? 'valid' : null
        });
    }
    
    return reports;
}

// ==================== GESTION DES ONGLETS ====================
function updateVillageTabs() {
    const tabsContainer = document.getElementById('villageTabs');
    
    // Onglet "Tous les villages"
    const allTab = document.createElement('button');
    allTab.id = 'tab-all';
    allTab.className = 'tab-active px-6 py-2 rounded-xl font-medium whitespace-nowrap';
    allTab.textContent = 'Tous les villages';
    allTab.onclick = () => filterByVillage('all');
    tabsContainer.appendChild(allTab);
    
    // Onglets pour chaque village
    villagesList.forEach((village, index) => {
        const tab = document.createElement('button');
        tab.id = `tab-${village}`;
        tab.className = 'tab-inactive px-6 py-2 rounded-xl font-medium whitespace-nowrap hover:bg-gray-100 transition';
        tab.textContent = village;
        tab.onclick = () => filterByVillage(village);
        tabsContainer.appendChild(tab);
    });
}

function filterByVillage(village) {
    currentFilter = village;
    
    document.querySelectorAll('[id^="tab-"]').forEach(tab => {
        tab.className = 'tab-inactive px-6 py-2 rounded-xl font-medium hover:bg-gray-100 transition';
    });
    
    const activeTab = document.getElementById(`tab-${village}`);
    if (activeTab) {
        activeTab.className = 'tab-active px-6 py-2 rounded-xl font-medium';
    }
    
    updateDisplay();
}

function getFilteredReports() {
    if (currentFilter === 'all') {
        return reports;
    }
    return reports.filter(r => r.village === currentFilter);
}

// ==================== STATISTIQUES ====================
function updateStats() {
    const filteredReports = getFilteredReports();
    
    document.getElementById('totalVillages').textContent = villagesList.length;
    document.getElementById('totalCases').textContent = filteredReports.length;
    document.getElementById('activeCases').textContent = filteredReports.filter(r => r.status === 'en-cours' || r.status === 'en-attente').length;
    document.getElementById('criticalCases').textContent = filteredReports.filter(r => r.urgencyLevel === 'critical').length;

    updateVillagesStats();
    updateChart();
}

function updateVillagesStats() {
    const container = document.getElementById('villagesStats');
    const villagesToShow = currentFilter === 'all' ? villagesList : [currentFilter];
    
    container.innerHTML = villagesToShow.map((village, index) => {
        const villageReports = reports.filter(r => r.village === village);
        const total = villageReports.length;
        const active = villageReports.filter(r => r.status === 'en-cours' || r.status === 'en-attente').length;
        const critical = villageReports.filter(r => r.urgencyLevel === 'critical').length;
        const closed = villageReports.filter(r => r.status === 'cloture').length;
        
        const colorIndex = index % COLORS.length;
        const color = COLORS[colorIndex];
        
        return `
            <div class="village-card bg-gradient-to-br ${color.gradient} p-5 rounded-xl border-2 ${color.border}" onclick="filterByVillage('${village}')">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="font-semibold ${color.text}">${village}</h4>
                    <span class="text-xs px-2 py-1 ${color.bg} ${color.text} rounded-full font-medium">${total} cas</span>
                </div>
                <div class="space-y-2">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Cas actifs</span>
                        <span class="font-medium ${color.text}">${active}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Critiques</span>
                        <span class="font-medium text-red-600">${critical}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Clôturés</span>
                        <span class="font-medium">${closed}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== GRAPHIQUE ====================
function initChart() {
    const ctx = document.getElementById('villageChart').getContext('2d');
    
    const chartColors = villagesList.map((_, index) => COLORS[index % COLORS.length].chart);
    
    villageChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: villagesList,
            datasets: [{
                data: villagesList.map(v => reports.filter(r => r.village === v).length),
                backgroundColor: chartColors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

function updateChart() {
    if (!villageChart) return;

    const chartData = villagesList.map(village => 
        reports.filter(r => r.village === village).length
    );

    villageChart.data.datasets[0].data = chartData;
    villageChart.update();
}

// ==================== AFFICHAGE DES SIGNALEMENTS ====================
function displayReports() {
    const container = document.getElementById('incidents-list');
    const noIncidents = document.getElementById('noIncidents');
    
    const filteredReports = getFilteredReports();
    const sortedReports = [...filteredReports].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sortedReports.length === 0) {
        container.innerHTML = '';
        noIncidents.classList.remove('hidden');
        return;
    }

    noIncidents.classList.add('hidden');
    
    container.innerHTML = sortedReports.map(report => {
        const urgencyColors = {
            'critical': 'bg-red-100 text-red-800',
            'medium': 'bg-yellow-100 text-yellow-800',
            'low': 'bg-green-100 text-green-800'
        };

        const villageIndex = villagesList.indexOf(report.village);
        const colorIndex = villageIndex >= 0 ? villageIndex % COLORS.length : 0;
        const villageColor = COLORS[colorIndex];

        const date = new Date(report.date).toLocaleDateString('fr-FR');
        const reportsCompleted = Object.keys(report.reports || {}).length;

        return `
            <div onclick="openDetail('${report.id}')" class="border-2 border-gray-200 rounded-xl p-4 hover:shadow-md transition cursor-pointer">
                <div class="flex items-start justify-between gap-4">
                    <div class="flex-1">
                        <div class="flex items-center gap-2 mb-2 flex-wrap">
                            <span class="font-medium text-primary">${report.id}</span>
                            <span class="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">${report.incidentType}</span>
                            <span class="px-3 py-1 rounded-full text-xs font-medium ${urgencyColors[report.urgencyLevel]}">${report.urgencyLevel}</span>
                            <span class="status-badge ${report.status}">${getStatusLabel(report.status)}</span>
                            <span class="px-2 py-1 rounded-lg text-xs ${villageColor.bg} ${villageColor.text} font-medium">${report.village}</span>
                        </div>
                        <p class="text-sm text-gray-600 mb-1">
                            <span class="font-medium">Enfant:</span> ${report.childName} •
                            <span class="font-medium">Déclarant:</span> ${report.reporter || 'Anonyme'} •
                            <span class="font-medium">Date:</span> ${date}
                        </p>
                        <p class="text-sm text-gray-600 line-clamp-2">${report.description}</p>
                        
                        ${reportsCompleted > 0 ? `
                            <div class="mt-2">
                                <span class="text-xs text-green-600">✓ ${reportsCompleted} rapport${reportsCompleted > 1 ? 's' : ''} complété${reportsCompleted > 1 ? 's' : ''}</span>
                            </div>
                        ` : ''}
                        
                        ${report.timeRemaining < 24 && (report.status === 'en-attente' || report.status === 'en-cours') ? `
                            <p class="text-xs ${report.timeRemaining < 6 ? 'text-red-600 font-bold' : 'text-orange-500'} mt-2">
                                ⏰ ${Math.floor(report.timeRemaining)}h restantes
                            </p>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function getStatusLabel(status) {
    const labels = {
        'en-attente': 'En attente',
        'en-cours': 'En cours',
        'cloture': 'Clôturé',
        'faux': 'Faux',
        'escalade': 'Escaladé'
    };
    return labels[status] || status;
}

function updateDisplay() {
    displayReports();
    updateStats();
}

// ==================== NOTIFICATIONS ====================
function updateNotifications() {
    const badge = document.getElementById('notificationBadge');
    const nationalNotifications = notifications.filter(n =>
        n.target === 'national' && !n.read
    );
    
    if (nationalNotifications.length > 0) {
        badge.textContent = nationalNotifications.length;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }

    const list = document.getElementById('notificationsList');
    list.innerHTML = nationalNotifications.slice(0, 10).map(notif => {
        const date = new Date(notif.timestamp).toLocaleString('fr-FR');
        return `
            <div class="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition cursor-pointer" onclick="markAsRead('${notif.id}')">
                <p class="text-sm">${notif.message}</p>
                <p class="text-xs text-gray-500 mt-1">${date}</p>
                ${notif.reportId ? `
                    <button onclick="viewReport('${notif.reportId}'); event.stopPropagation()" class="text-xs text-primary mt-2 hover:underline">
                        Voir le signalement →
                    </button>
                ` : ''}
            </div>
        `;
    }).join('') || '<p class="text-gray-500 text-center py-4">Aucune notification</p>';
}

function markAsRead(id) {
    const notif = notifications.find(n => n.id === id);
    if (notif) {
        notif.read = true;
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
        updateNotifications();
    }
}

function toggleNotifications() {
    const panel = document.getElementById('notificationPanel');
    panel.classList.toggle('hidden');
}

// ==================== DÉTAIL DU SIGNALEMENT ====================
function openDetail(reportId) {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    const reportsCompleted = Object.keys(report.reports || {}).length;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6 border-b border-gray-200 bg-gradient-to-r from-primary to-purple-600 text-white">
                <h2 class="text-2xl font-semibold">Vue Nationale: ${report.id}</h2>
                <p class="text-sm opacity-90 mt-1">${report.village} • ${new Date(report.date).toLocaleDateString('fr-FR')}</p>
            </div>
            
            <div class="p-6 space-y-6">
                <!-- Badges -->
                <div class="flex gap-2 flex-wrap">
                    <span class="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">${report.incidentType}</span>
                    <span class="px-3 py-1 rounded-full text-xs font-medium ${report.urgencyLevel === 'critical' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}">${report.urgencyLevel}</span>
                    <span class="status-badge ${report.status}">${getStatusLabel(report.status)}</span>
                    <span class="px-2 py-1 rounded-lg text-xs bg-green-100 text-green-800 font-medium">${report.village}</span>
                </div>

                <!-- Informations du signalement -->
                <div class="grid grid-cols-2 gap-4">
                    <div class="bg-gray-50 p-4 rounded-xl">
                        <p class="text-sm text-gray-600">Enfant</p>
                        <p class="font-medium">${report.childName}</p>
                    </div>
                    <div class="bg-gray-50 p-4 rounded-xl">
                        <p class="text-sm text-gray-600">Personne mise en cause</p>
                        <p class="font-medium">${report.allegedPerson || 'Non spécifié'}</p>
                    </div>
                    <div class="bg-gray-50 p-4 rounded-xl">
                        <p class="text-sm text-gray-600">Déclarant</p>
                        <p class="font-medium">${report.reporter || 'Anonyme'}</p>
                    </div>
                    <div class="bg-gray-50 p-4 rounded-xl">
                        <p class="text-sm text-gray-600">Statut</p>
                        <p class="font-medium">${getStatusLabel(report.status)}</p>
                    </div>
                </div>

                <!-- Description -->
                <div>
                    <h4 class="text-lg font-semibold text-primary mb-3">Description</h4>
                    <div class="bg-white p-4 rounded-xl border-2 border-gray-200">
                        <p class="text-sm">${report.description}</p>
                    </div>
                </div>

                <!-- Rapports complétés -->
                ${reportsCompleted > 0 ? `
                    <div>
                        <h4 class="text-lg font-semibold text-primary mb-3">Rapports complétés</h4>
                        <div class="space-y-2">
                            ${Object.keys(report.reports || {}).map(type => `
                                <div class="bg-green-50 border border-green-200 rounded-lg p-3">
                                    <p class="text-sm font-medium text-green-800">✓ ${getReportLabel(type)}</p>
                                    <p class="text-xs text-gray-600 mt-1">Complété le ${new Date(report.reports[type].completedAt).toLocaleDateString('fr-FR')}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Notes nationales -->
                <div>
                    <h4 class="text-lg mb-3 text-primary font-medium">Notes nationales</h4>
                    <textarea id="nationalNotes" placeholder="Ajoutez vos observations au niveau national..." rows="4" class="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary">${report.nationalNotes || ''}</textarea>
                </div>

                <!-- Actions -->
                <div class="flex gap-3">
                    <button onclick="saveNationalNotes('${report.id}')" class="flex-1 px-4 py-3 bg-primary hover:bg-blue-900 text-white rounded-xl font-medium transition">
                        Sauvegarder les notes
                    </button>
                    <button onclick="escalateToMinistere('${report.id}')" class="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition">
                        Escalader au Ministère
                    </button>
                </div>

                <button onclick="closeModal()" class="w-full px-4 py-2 border-2 border-gray-200 rounded-xl hover:bg-gray-50 font-medium transition">
                    Fermer
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('modalContainer').appendChild(modal);
}

function getReportLabel(type) {
    const labels = {
        'initial': 'Fiche initiale',
        'dpe': 'Rapport DPE',
        'action': "Plan d'action",
        'followup': 'Rapport de suivi',
        'final': 'Rapport final'
    };
    return labels[type] || type;
}

function saveNationalNotes(reportId) {
    const notes = document.getElementById('nationalNotes')?.value;
    const report = reports.find(r => r.id === reportId);
    
    if (report) {
        report.nationalNotes = notes;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
        showToast('success', 'Notes sauvegardées');
        closeModal();
    }
}

function escalateToMinistere(reportId) {
    const notes = document.getElementById('nationalNotes')?.value;
    const report = reports.find(r => r.id === reportId);
    
    if (report) {
        report.escalatedToMinistere = true;
        report.ministereEscalationDate = new Date().toISOString();
        report.nationalNotes = notes;
        
        const notification = {
            id: Date.now().toString(),
            type: 'urgent',
            message: `⬆️ Signalement ${reportId} (${report.village}) escaladé au Ministère`,
            reportId: reportId,
            target: 'ministere',
            read: false,
            timestamp: new Date().toISOString()
        };
        
        notifications.unshift(notification);
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
        
        showToast('success', 'Signalement escaladé au Ministère');
        closeModal();
    }
}

function viewReport(reportId) {
    closeModal();
    openDetail(reportId);
}

// ==================== FONCTIONS UTILITAIRES ====================
function closeModal() {
    document.getElementById('modalContainer').innerHTML = '';
    document.getElementById('notificationPanel').classList.add('hidden');
}

function showToast(type, message) {
    const toast = document.createElement('div');
    toast.className = 'fade-in fixed top-20 right-4 bg-white border-2 rounded-xl shadow-lg p-4 max-w-md z-50 ' +
        (type === 'success' ? 'border-green-500' : type === 'error' ? 'border-red-500' : 'border-blue-500');
    
    toast.innerHTML = `
        <div class="flex items-start gap-3">
            <svg class="w-6 h-6 ${type === 'success' ? 'text-green-500' : type === 'error' ? 'text-red-500' : 'text-blue-500'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
    
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
}

// ==================== INITIALISATION ====================
window.onload = function() {
    loadData();
    
    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
            reports = JSON.parse(e.newValue || '[]');
            // Réextraire les villages si de nouveaux villages apparaissent
            villagesList = extractVillagesFromReports();
            updateVillageTabs();
            updateDisplay();
            updateChart();
        }
        if (e.key === NOTIFICATIONS_KEY) {
            notifications = JSON.parse(e.newValue || '[]');
            updateNotifications();
        }
    });

    // Rafraîchir toutes les minutes
    setInterval(() => {
        updateDisplay();
        updateChart();
    }, 60000);
};