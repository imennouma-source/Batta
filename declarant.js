// ==================== DONNÉES MOCK ====================
window.mockIncidents = window.mockIncidents || [
    {
        id: 'INC-2026-001',
        type: 'health',
        urgency: 'critical',
        status: 'pending',
        childName: 'Sarah M.',
        allegedPerson: 'Oncle David',
        village: 'Gammarth',
        description: "L'enfant se plaint de douleurs abdominales persistantes et montre des signes de malnutrition. Nécessite une attention médicale immédiate.",
        declarantId: 'user-1',
        declarantName: 'Marie Dubois',
        isAnonymous: false,
        createdAt: '2026-02-10T10:30:00.000Z',
        classification: 'pending_review',
        analystNotes: '',
        governanceDecision: '',
        timeline: []
    },
    {
        id: 'INC-2026-003',
        type: 'neglect',
        urgency: 'medium',
        status: 'in_review',
        childName: 'Émilie R.',
        allegedPerson: '',
        village: 'Mahrès',
        description: "L'enfant arrive fréquemment en retard à l'école sans repas adéquats ni soins d'hygiène appropriés.",
        declarantId: 'user-1',
        declarantName: 'Marie Dubois',
        isAnonymous: false,
        createdAt: '2026-02-05T14:20:00.000Z',
        classification: 'in_progress',
        analystNotes: '',
        governanceDecision: '',
        timeline: []
    },
    {
        id: 'INC-2026-006',
        type: 'educational',
        urgency: 'low',
        status: 'closed',
        childName: 'Lucas B.',
        allegedPerson: '',
        village: 'Siliana',
        description: "L'enfant a manqué 15 jours d'école ce mois-ci sans raison valable. La famille pourrait avoir besoin de soutien.",
        declarantId: 'user-2',
        declarantName: 'Jean Dupont',
        isAnonymous: false,
        createdAt: '2026-02-11T09:15:00.000Z',
        classification: 'resolved',
        analystNotes: '',
        governanceDecision: '',
        timeline: []
    }
];

// ==================== FONCTIONS UTILITAIRES ====================
window.formatDate = function(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
};

window.getTypeBadge = function(type) {
    const types = {
        'health': { label: 'Santé', class: 'bg-red-100 text-red-800' },
        'behavior': { label: 'Comportement', class: 'bg-orange-100 text-orange-800' },
        'violence': { label: 'Violence', class: 'bg-red-100 text-red-800' },
        'neglect': { label: 'Négligence', class: 'bg-yellow-100 text-yellow-800' },
        'emotional': { label: 'Émotionnel', class: 'bg-purple-100 text-purple-800' },
        'educational': { label: 'Éducatif', class: 'bg-blue-100 text-blue-800' }
    };
    const t = types[type] || { label: type, class: 'bg-gray-100 text-gray-800' };
    return `<span class="px-3 py-1 rounded-full text-xs font-medium ${t.class}">${t.label}</span>`;
};

window.getUrgencyBadge = function(urgency) {
    const urgencies = {
        'critical': { label: 'Critique', class: 'bg-red-100 text-red-800' },
        'medium': { label: 'Moyen', class: 'bg-yellow-100 text-yellow-800' },
        'low': { label: 'Faible', class: 'bg-green-100 text-green-800' }
    };
    const u = urgencies[urgency] || { label: urgency, class: 'bg-gray-100 text-gray-800' };
    return `<span class="px-3 py-1 rounded-full text-xs font-medium ${u.class}">${u.label}</span>`;
};

window.getStatusBadge = function(status) {
    const statuses = {
        'pending': { label: 'En attente', class: 'bg-yellow-100 text-yellow-800' },
        'in_review': { label: 'En révision', class: 'bg-blue-100 text-blue-800' },
        'closed': { label: 'Clôturé', class: 'bg-green-100 text-green-800' }
    };
    const s = statuses[status] || { label: status, class: 'bg-gray-100 text-gray-800' };
    return `<span class="px-3 py-1 rounded-full text-xs font-medium ${s.class}">${s.label}</span>`;
};

// ==================== FONCTION PRINCIPALE ====================
window.renderDeclarantDashboard = function() {
    const container = document.getElementById('declarantDashboard');
    
    // Simuler un utilisateur connecté
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        currentUser = { id: 'user-1', name: 'Marie Dubois' };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    
    const userIncidents = window.mockIncidents.filter(inc => {
        return inc.declarantId === currentUser.id;
    });

    const stats = {
        total: userIncidents.length,
        pending: userIncidents.filter(i => i.status === 'pending').length,
        inReview: userIncidents.filter(i => i.status === 'in_review').length,
        closed: userIncidents.filter(i => i.status === 'closed').length
    };

    container.innerHTML = `
        <!-- Dashboard Layout -->
        <div class="min-h-screen bg-gradient-to-br from-blue-50 to-white">
            <!-- Header -->
            <header class="bg-white border-b-2 border-border shadow-sm">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <h1 class="text-3xl text-primary font-medium">Tableau de bord Déclarant</h1>
                            <p class="text-muted-foreground mt-1">Signaler et suivre les incidents de protection de l'enfance</p>
                        </div>
                        <button onclick="logout()" class="px-4 py-2 text-primary hover:bg-blue-50 rounded-xl border-2 border-primary/20 font-medium">
                            Déconnexion
                        </button>
                    </div>
                </div>
            </header>

            <!-- Main Content -->
            <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <!-- Action Banner -->
                <div class="bg-gradient-to-r from-primary to-blue-700 text-white p-8 rounded-2xl mb-8 shadow-lg">
                    <div class="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div class="flex-1">
                            <h3 class="text-2xl mb-2">Créer un nouveau signalement</h3>
                            <p class="text-blue-100">
                                Signalez toute préoccupation concernant le bien-être, la sécurité ou la protection d'un enfant. Votre signalement sera traité avec confidentialité et soin.
                            </p>
                        </div>
                        <button onclick="openNewReportModal()" class="bg-white text-primary hover:bg-blue-50 rounded-xl shadow-lg px-8 py-3 whitespace-nowrap font-medium">
                            <svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                            </svg>
                            Nouveau Signalement
                        </button>
                    </div>
                </div>

                <!-- Stats -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div class="bg-white p-6 rounded-2xl shadow-md">
                        <p class="text-sm text-muted-foreground mb-1">Total des signalements</p>
                        <p class="text-3xl text-primary font-medium">${stats.total}</p>
                    </div>
                    <div class="bg-yellow-50 border-yellow-200 p-6 rounded-2xl shadow-md border-2">
                        <p class="text-sm text-yellow-800 mb-1">En attente</p>
                        <p class="text-3xl text-yellow-800 font-medium">${stats.pending}</p>
                    </div>
                    <div class="bg-blue-50 border-blue-200 p-6 rounded-2xl shadow-md border-2">
                        <p class="text-sm text-blue-800 mb-1">En révision</p>
                        <p class="text-3xl text-blue-800 font-medium">${stats.inReview}</p>
                    </div>
                    <div class="bg-green-50 border-green-200 p-6 rounded-2xl shadow-md border-2">
                        <p class="text-sm text-green-800 mb-1">Clôturés</p>
                        <p class="text-3xl text-green-800 font-medium">${stats.closed}</p>
                    </div>
                </div>

                <!-- My Reports -->
                <div class="bg-white p-6 rounded-2xl shadow-md">
                    <h3 class="text-xl mb-4 text-primary font-medium">Mes signalements</h3>
                    <div class="space-y-4">
                        ${userIncidents.length === 0 ? `
                            <div class="text-center py-12">
                                <svg class="w-12 h-12 text-muted-foreground mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                </svg>
                                <p class="text-muted-foreground">Aucun signalement soumis pour le moment</p>
                            </div>
                        ` : userIncidents.map(incident => `
                            <div class="border-2 border-border rounded-xl p-5 hover:shadow-md transition-shadow bg-white">
                                <div class="flex items-start justify-between gap-4 mb-3">
                                    <div class="flex-1">
                                        <div class="flex items-center gap-2 mb-2 flex-wrap">
                                            <span class="font-medium text-primary">${incident.id}</span>
                                            ${getTypeBadge(incident.type)}
                                            ${getUrgencyBadge(incident.urgency)}
                                        </div>
                                        <p class="text-sm mb-2">
                                            <span class="font-medium">Enfant:</span> ${incident.childName}
                                        </p>
                                        <p class="text-sm text-muted-foreground line-clamp-2">
                                            ${incident.description}
                                        </p>
                                    </div>
                                    ${getStatusBadge(incident.status)}
                                </div>
                                <div class="flex items-center justify-between text-xs text-muted-foreground">
                                    <span>Soumis le: ${formatDate(incident.createdAt)}</span>
                                    <span>${incident.village}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </main>
        </div>
    `;
};

// ==================== FONCTIONS DE DÉCONNEXION ====================
window.logout = function() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
};

// ==================== GESTION DES FICHIERS ====================
let selectedFiles = [];

function setupFileUpload() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const filePreview = document.getElementById('filePreview');
    
    if (!fileInput || !uploadArea || !filePreview) return;

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });

    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        handleFiles(files);
    });
}

function handleFiles(files) {
    const validFiles = files.filter(file => 
        file.type.startsWith('image/') || file.type.startsWith('video/')
    );

    if (validFiles.length === 0) {
        showToast('error', 'Seules les images et vidéos sont acceptées');
        return;
    }

    if (selectedFiles.length + validFiles.length > 5) {
        showToast('error', 'Maximum 5 fichiers autorisés');
        return;
    }

    validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            selectedFiles.push({
                name: file.name,
                type: file.type,
                data: e.target.result,
                size: file.size
            });
            updateFilePreview();
        };
        reader.readAsDataURL(file);
    });
}

function updateFilePreview() {
    const filePreview = document.getElementById('filePreview');
    const uploadArea = document.getElementById('uploadArea');
    
    if (!filePreview || !uploadArea) return;

    if (selectedFiles.length === 0) {
        filePreview.innerHTML = '';
        uploadArea.classList.remove('hidden');
        return;
    }

    uploadArea.classList.add('hidden');
    
    filePreview.innerHTML = `
        <div class="space-y-2">
            <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-700">Fichiers sélectionnés (${selectedFiles.length}/5)</span>
                <button onclick="clearAllFiles()" class="text-xs text-red-500 hover:text-red-700">
                    Tout supprimer
                </button>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                ${selectedFiles.map((file, index) => `
                    <div class="relative group">
                        ${file.type.startsWith('image/') ? 
                            `<img src="${file.data}" class="w-full h-24 object-cover rounded-lg border-2 border-gray-200">` :
                            `<video src="${file.data}" class="w-full h-24 object-cover rounded-lg border-2 border-gray-200"></video>`
                        }
                        <button onclick="removeFile(${index})" class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition">
                            ×
                        </button>
                        <div class="absolute bottom-1 left-1 right-1 bg-black bg-opacity-50 text-white text-xs px-1 py-0.5 rounded truncate opacity-0 group-hover:opacity-100 transition">
                            ${file.name}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

window.removeFile = function(index) {
    selectedFiles.splice(index, 1);
    updateFilePreview();
};

window.clearAllFiles = function() {
    selectedFiles = [];
    updateFilePreview();
};

// ==================== CONFIGURATION VOCALE ====================
let recognition = null;
let isRecording = false;
let finalTranscript = '';
let analysisTimeout = null;

function initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'fr-FR';
        recognition.maxAlternatives = 1;
        return true;
    }
    return false;
}

function analyzeText(text) {
    if (!text || text.trim() === '') return;

    const lowerText = text.toLowerCase();
    
    const categories = {
        health: {
            keywords: ['douleur', 'blessé', 'santé', 'médicament', 'hôpital', 'docteur', 'malade', 'fièvre', 'vomir', 'tomber', 'saigner'],
        },
        violence: {
            keywords: ['frapper', 'battre', 'coup', 'violence', 'menacer', 'agresser', 'blessure', 'marque', 'bleu', 'peur', 'crier'],
        },
        neglect: {
            keywords: ['négligé', 'abandonné', 'seul', 'faim', 'manger', 'nourriture', 'hygiène', 'sale', 'vêtement', 'école'],
        },
        emotional: {
            keywords: ['triste', 'pleurer', 'anxieux', 'stress', 'peur', 'cauchemar', 'renfermé', 'silencieux', 'comportement'],
        }
    };

    let urgency = 'low';
    const urgencyKeywords = {
        critical: ['urgence', 'immédiat', 'grave', 'danger', 'critique', 'hôpital', 'blessé'],
        medium: ['attention', 'inquiétant', 'préoccupant', 'douleur']
    };

    if (urgencyKeywords.critical.some(kw => lowerText.includes(kw))) urgency = 'critical';
    else if (urgencyKeywords.medium.some(kw => lowerText.includes(kw))) urgency = 'medium';

    const incidentTypeSelect = document.querySelector('select[name="type"]');
    const urgencySelect = document.querySelector('select[name="urgency"]');

    if (incidentTypeSelect) {
        for (const [key, cat] of Object.entries(categories)) {
            if (cat.keywords.some(kw => lowerText.includes(kw))) {
                incidentTypeSelect.value = key;
                break;
            }
        }
    }

    if (urgencySelect) {
        urgencySelect.value = urgency;
    }

    showAnalysis(text, urgency);
}

function showAnalysis(text, urgency) {
    const analysisSection = document.getElementById('aiAnalysisSection');
    const analysisContent = document.getElementById('analysisContent');
    
    if (!analysisSection || !analysisContent) return;

    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
    const summary = sentences.length > 0 ? sentences[0].trim() + '.' : text.substring(0, 100) + '...';

    const urgencyColors = {
        critical: 'bg-red-100 text-red-800',
        medium: 'bg-yellow-100 text-yellow-800',
        low: 'bg-green-100 text-green-800'
    };

    const urgencyLabels = {
        critical: '🔴 Critique',
        medium: '🟡 Moyen',
        low: '🟢 Faible'
    };

    analysisContent.innerHTML = `
        <div class="space-y-2">
            <div class="flex items-center gap-2">
                <span class="text-sm font-medium">Niveau d'urgence:</span>
                <span class="px-2 py-1 rounded-full text-xs font-medium ${urgencyColors[urgency]}">${urgencyLabels[urgency]}</span>
            </div>
            <div class="text-sm">
                <span class="font-medium">Résumé:</span>
                <p class="text-gray-600 mt-1">${summary}</p>
            </div>
        </div>
    `;

    analysisSection.classList.remove('hidden');
}

function setupRecognitionHandlers() {
    if (!recognition) return;

    const recordBtn = document.getElementById('recordBtn');
    const recordText = document.getElementById('recordText');
    const recordingIndicator = document.getElementById('recordingIndicator');
    const liveTranscript = document.getElementById('liveTranscript');
    const descriptionArea = document.querySelector('textarea[name="description"]');

    recognition.onstart = function() {
        isRecording = true;
        if (recordBtn) {
            recordBtn.classList.add('recording');
            recordBtn.style.background = '#dc2626';
            recordText.textContent = 'Arrêter l\'enregistrement';
        }
        if (recordingIndicator) recordingIndicator.classList.remove('hidden');
        if (liveTranscript) liveTranscript.innerHTML = '<span class="text-red-500">🎤 Écoute en cours...</span>';
        
        finalTranscript = descriptionArea ? descriptionArea.value : '';
    };

    recognition.onend = function() {
        isRecording = false;
        if (recordBtn) {
            recordBtn.classList.remove('recording');
            recordBtn.style.background = '';
            recordText.textContent = 'Commencer l\'enregistrement vocal';
        }
        if (recordingIndicator) recordingIndicator.classList.add('hidden');
        if (liveTranscript) liveTranscript.innerHTML = 'Enregistrement terminé. Analyse en cours...';
        
        if (finalTranscript && finalTranscript.trim() !== '') {
            analyzeText(finalTranscript);
        }
    };

    recognition.onerror = function(event) {
        console.error('Erreur:', event.error);
        isRecording = false;
        if (recordBtn) {
            recordBtn.classList.remove('recording');
            recordBtn.style.background = '';
            recordText.textContent = 'Commencer l\'enregistrement vocal';
        }
        if (recordingIndicator) recordingIndicator.classList.add('hidden');
        
        let errorMessage = 'Erreur de reconnaissance';
        if (event.error === 'no-speech') errorMessage = 'Aucune parole détectée';
        else if (event.error === 'audio-capture') errorMessage = 'Microphone non trouvé';
        else if (event.error === 'not-allowed') errorMessage = 'Accès au microphone refusé';
        
        if (liveTranscript) liveTranscript.innerHTML = `<span class="text-red-500">❌ ${errorMessage}</span>`;
        showToast('error', errorMessage);
    };

    recognition.onresult = function(event) {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }

        if (descriptionArea) {
            descriptionArea.value = finalTranscript;
        }
        
        if (liveTranscript) {
            if (interimTranscript) {
                liveTranscript.innerHTML = `<span class="text-gray-600">📝 ${interimTranscript}</span>`;
            } else if (finalTranscript) {
                liveTranscript.innerHTML = '<span class="text-green-600">✓ Transcription en cours...</span>';
            }
        }

        if (analysisTimeout) clearTimeout(analysisTimeout);
        if (finalTranscript && finalTranscript.trim() !== '') {
            analysisTimeout = setTimeout(() => {
                analyzeText(finalTranscript);
            }, 1500);
        }
    };
}

window.toggleRecording = function() {
    if (!recognition) {
        if (!initSpeechRecognition()) {
            showToast('error', 'La reconnaissance vocale n\'est pas supportée par votre navigateur. Utilisez Chrome, Edge ou Safari.');
            return;
        }
        setupRecognitionHandlers();
    }

    if (isRecording) {
        recognition.stop();
    } else {
        finalTranscript = document.querySelector('textarea[name="description"]')?.value || '';
        try {
            recognition.start();
        } catch (error) {
            console.error('Erreur:', error);
            showToast('error', 'Impossible de démarrer l\'enregistrement');
        }
    }
};

// ==================== MODAL ====================
window.openNewReportModal = function() {
    selectedFiles = [];
    const modal = document.createElement('div');
    modal.id = 'newReportModal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6 border-b border-border">
                <h2 class="text-2xl text-primary font-medium">Créer un nouveau signalement</h2>
            </div>
            
            <form onsubmit="submitNewReport(event)" class="p-6 space-y-6">
                <div class="bg-accent/30 border border-primary/20 rounded-xl p-4">
                    <div class="flex items-start gap-2">
                        <svg class="w-5 h-5 text-primary mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <p class="text-sm text-muted-foreground">
                            Toutes les informations seront traitées avec une stricte confidentialité et prises en charge par des professionnels qualifiés.
                        </p>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium mb-2">Type d'incident *</label>
                        <select name="type" required class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary">
                            <option value="">Sélectionnez le type</option>
                            <option value="health">Santé</option>
                            <option value="behavior">Comportement</option>
                            <option value="violence">Violence</option>
                            <option value="neglect">Négligence</option>
                            <option value="emotional">Émotionnel</option>
                            <option value="educational">Éducatif</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-2">Niveau d'urgence *</label>
                        <select name="urgency" required class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary">
                            <option value="">Sélectionnez l'urgence</option>
                            <option value="low">Faible</option>
                            <option value="medium">Moyen</option>
                            <option value="critical">Critique</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2">Nom de l'enfant *</label>
                    <input type="text" name="childName" required placeholder="Entrez le nom ou les initiales de l'enfant" class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary">
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2">Personne présumée (si applicable)</label>
                    <input type="text" name="allegedPerson" placeholder="Entrez le nom ou 'N/A'" class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary">
                </div>

                <div>
                    <label class="block text-sm font-medium mb-2">Village *</label>
                    <select name="village" required class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary">
                        <option value="">Sélectionnez le village</option>
                        <option value="Gammarth">Gammarth</option>
                        <option value="Siliana">Siliana</option>
                        <option value="Akouda">Akouda</option>
                        <option value="Mahrès">Mahrès</option>
                    </select>
                </div>

                <!-- Section Description avec saisie vocale -->
                <div class="border-2 border-primary/20 rounded-xl p-5 bg-gradient-to-r from-blue-50/50 to-white">
                    <label class="block text-sm font-medium mb-3 text-primary">
                        <span class="flex items-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                            </svg>
                            Description avec saisie vocale *
                        </span>
                    </label>
                    
                    <div class="space-y-4">
                        <div class="flex items-center gap-3 flex-wrap">
                            <button type="button" onclick="toggleRecording()" id="recordBtn" class="microphone-btn flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium transition">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                                </svg>
                                <span id="recordText">Commencer l'enregistrement vocal</span>
                            </button>
                            
                            <div id="recordingIndicator" class="hidden items-center gap-2">
                                <div class="recording-wave">
                                    <span></span><span></span><span></span><span></span><span></span>
                                </div>
                                <span class="text-sm text-red-500">Enregistrement en cours...</span>
                            </div>
                        </div>

                        <div id="liveTranscript" class="min-h-[60px] p-3 bg-gray-50 rounded-xl text-gray-600 italic border-2 border-dashed border-gray-300">
                            Parlez pour décrire l'incident... La transcription apparaîtra ici en temps réel.
                        </div>

                        <div>
                            <textarea name="description" required placeholder="La description apparaîtra automatiquement ici pendant l'enregistrement..." rows="4" class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary"></textarea>
                        </div>

                        <div id="aiAnalysisSection" class="hidden bg-blue-50 p-4 rounded-xl">
                            <div class="flex items-center gap-2 mb-3">
                                <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                                </svg>
                                <span class="text-sm font-medium text-primary">Analyse Intelligente</span>
                            </div>
                            <div id="analysisContent" class="text-sm"></div>
                        </div>
                    </div>
                </div>

                <!-- Section Upload de Médias -->
                <div class="border-2 border-primary/20 rounded-xl p-5">
                    <label class="block text-sm font-medium mb-3 text-primary">
                        <span class="flex items-center gap-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                            </svg>
                            Photos & Vidéos (Optionnel - Max 5 fichiers)
                        </span>
                    </label>
                    
                    <input type="file" id="fileInput" accept="image/*,video/*" multiple class="hidden">
                    
                    <div id="uploadArea" class="upload-area p-8 rounded-xl text-center cursor-pointer">
                        <svg class="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                        </svg>
                        <p class="text-gray-600">Cliquez ou glissez-déposez des images/vidéos ici</p>
                        <p class="text-xs text-gray-400 mt-2">JPG, PNG, GIF, MP4 (max 5 fichiers)</p>
                    </div>
                    
                    <div id="filePreview" class="mt-4"></div>
                </div>

                <div class="flex items-center justify-between bg-secondary/50 p-4 rounded-xl">
                    <div>
                        <label class="block text-sm font-medium">Soumettre anonymement</label>
                        <p class="text-sm text-muted-foreground">Votre identité ne sera pas enregistrée</p>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" name="isAnonymous" class="sr-only peer">
                        <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                </div>

                <div class="flex gap-3 pt-4">
                    <button type="button" onclick="closeModal('newReportModal')" class="flex-1 px-4 py-2 border-2 border-border rounded-xl hover:bg-gray-50 font-medium">
                        Annuler
                    </button>
                    <button type="submit" class="flex-1 px-4 py-2 bg-primary text-white hover:bg-primary/90 rounded-xl font-medium">
                        Soumettre le signalement
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    if (!recognition) {
        initSpeechRecognition();
    }
    setupRecognitionHandlers();
    setupFileUpload();
};

window.submitNewReport = function(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser')) || { id: 'user-1', name: 'Marie Dubois' };
    
    // Générer un nouvel ID
    const lastId = window.mockIncidents
        .map(i => parseInt(i.id.split('-')[2]))
        .sort((a, b) => b - a)[0] || 0;
    const newId = 'INC-2026-' + String(lastId + 1).padStart(3, '0');
    
    const newIncident = {
        id: newId,
        type: formData.get('type'),
        urgency: formData.get('urgency'),
        status: 'pending',
        childName: formData.get('childName'),
        allegedPerson: formData.get('allegedPerson') || 'N/A',
        village: formData.get('village'),
        description: formData.get('description'),
        declarantId: currentUser.id,
        declarantName: formData.get('isAnonymous') === 'on' ? 'Anonyme' : currentUser.name,
        isAnonymous: formData.get('isAnonymous') === 'on',
        createdAt: new Date().toISOString(),
        classification: 'pending_review',
        analystNotes: '',
        governanceDecision: '',
        timeline: [
            {
                id: 'evt-' + Date.now(),
                title: 'Signalement créé',
                description: 'Signalement initial soumis',
                author: formData.get('isAnonymous') === 'on' ? 'Anonyme' : currentUser.name,
                date: new Date().toISOString()
            }
        ],
        media: selectedFiles // Ajouter les fichiers
    };
    
    window.mockIncidents.push(newIncident);
    
    closeModal('newReportModal');
    showToast('success', 'Signalement soumis avec succès', 'Votre signalement a été enregistré et sera examiné par un analyste.');
    renderDeclarantDashboard();
};

window.closeModal = function(modalId) {
    if (recognition && isRecording) {
        recognition.stop();
    }
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.remove();
    }
};

// ==================== TOAST ====================
function showToast(type, title, message) {
    const toast = document.createElement('div');
    toast.className = 'fade-in bg-white border-2 rounded-xl shadow-lg p-4 max-w-md ' + 
        (type === 'success' ? 'border-green-500' : 'border-red-500');
    
    toast.innerHTML = `
        <div class="flex items-start gap-3">
            <svg class="w-6 h-6 ${type === 'success' ? 'text-green-500' : 'text-red-500'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            <div class="flex-1">
                <p class="font-medium text-gray-900">${title}</p>
                <p class="text-sm text-gray-600">${message || ''}</p>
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

window.showToast = showToast;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    renderDeclarantDashboard();
    initSpeechRecognition();
});