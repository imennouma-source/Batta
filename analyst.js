function renderAnalystDashboard() {
    const container = document.getElementById('analystDashboard');
    
    let filterStatus = 'all';
    let filterUrgency = 'all';
    let filterType = 'all';
    let searchTerm = '';

    const stats = {
        total: window.mockIncidents.length,
        pending: window.mockIncidents.filter(i => i.status === 'pending').length,
        inReview: window.mockIncidents.filter(i => i.status === 'in_review').length,
        critical: window.mockIncidents.filter(i => i.urgency === 'critical').length
    };

    container.innerHTML = `
        <!-- Dashboard Layout -->
        <div class="min-h-screen bg-gradient-to-br from-blue-50 to-white">
            <!-- Header -->
            <header class="bg-white border-b-2 border-border shadow-sm">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <h1 class="text-3xl text-primary font-medium">Analyst Dashboard</h1>
                            <p class="text-muted-foreground mt-1">Review, evaluate, and manage incident reports</p>
                        </div>
                        <button onclick="logout()" class="px-4 py-2 text-primary hover:bg-blue-50 rounded-xl border-2 border-primary/20 font-medium">
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <!-- Main Content -->
            <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <!-- Stats -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div class="bg-white p-6 rounded-2xl shadow-md">
                        <p class="text-sm text-muted-foreground mb-1">Total Cases</p>
                        <p class="text-3xl text-primary">${stats.total}</p>
                    </div>
                    <div class="bg-yellow-50 border-yellow-200 p-6 rounded-2xl shadow-md border-2">
                        <div class="flex items-center gap-2 mb-1">
                            <svg class="w-4 h-4 text-yellow-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            <p class="text-sm text-yellow-800">Pending Review</p>
                        </div>
                        <p class="text-3xl text-yellow-800">${stats.pending}</p>
                    </div>
                    <div class="bg-blue-50 border-blue-200 p-6 rounded-2xl shadow-md border-2">
                        <div class="flex items-center gap-2 mb-1">
                            <svg class="w-4 h-4 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                            </svg>
                            <p class="text-sm text-blue-800">In Review</p>
                        </div>
                        <p class="text-3xl text-blue-800">${stats.inReview}</p>
                    </div>
                    <div class="bg-red-50 border-red-200 p-6 rounded-2xl shadow-md border-2">
                        <div class="flex items-center gap-2 mb-1">
                            <svg class="w-4 h-4 text-red-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                            </svg>
                            <p class="text-sm text-red-800">Critical</p>
                        </div>
                        <p class="text-3xl text-red-800">${stats.critical}</p>
                    </div>
                </div>

                <!-- Filters -->
                <div class="bg-white p-6 rounded-2xl shadow-md mb-6">
                    <div class="flex items-center gap-2 mb-4">
                        <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
                        </svg>
                        <h3 class="text-lg text-primary font-medium">Filters</h3>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label class="text-sm mb-2 block font-medium">Search</label>
                            <div class="relative">
                                <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                                </svg>
                                <input id="searchInput" type="text" placeholder="ID or child name..." class="w-full pl-10 pr-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary" onkeyup="filterIncidents()">
                            </div>
                        </div>

                        <div>
                            <label class="text-sm mb-2 block font-medium">Status</label>
                            <select id="statusFilter" class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary" onchange="filterIncidents()">
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="in_review">In Review</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>

                        <div>
                            <label class="text-sm mb-2 block font-medium">Urgency</label>
                            <select id="urgencyFilter" class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary" onchange="filterIncidents()">
                                <option value="all">All Urgency</option>
                                <option value="critical">Critical</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                        </div>

                        <div>
                            <label class="text-sm mb-2 block font-medium">Type</label>
                            <select id="typeFilter" class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary" onchange="filterIncidents()">
                                <option value="all">All Types</option>
                                <option value="health">Health</option>
                                <option value="behavior">Behavior</option>
                                <option value="violence">Violence</option>
                                <option value="neglect">Neglect</option>
                                <option value="emotional">Emotional</option>
                                <option value="educational">Educational</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Incidents List -->
                <div class="bg-white p-6 rounded-2xl shadow-md">
                    <h3 class="text-xl mb-4 text-primary font-medium">All Signalements (<span id="incidentCount">${window.mockIncidents.length}</span>)</h3>
                    <div id="incidentsList" class="space-y-3">
                        ${renderIncidentsList(window.mockIncidents)}
                    </div>
                </div>
            </main>
        </div>
    `;

    // Setup filter event listeners after render
    setTimeout(() => {
        window.filterIncidents = filterIncidents;
    }, 100);
}

function renderIncidentsList(incidents) {
    if (incidents.length === 0) {
        return `
            <div class="text-center py-12">
                <svg class="w-12 h-12 text-muted-foreground mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                <p class="text-muted-foreground">No incidents match your filters</p>
            </div>
        `;
    }

    return incidents.map(incident => `
        <div class="border-2 border-border rounded-xl p-5 hover:shadow-md transition-all bg-white cursor-pointer hover-card" onclick="openIncidentDetail('${incident.id}')">
            <div class="flex items-start justify-between gap-4">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-3 flex-wrap">
                        <span class="font-medium text-primary">${incident.id}</span>
                        ${window.getTypeBadge(incident.type)}
                        ${window.getUrgencyBadge(incident.urgency)}
                        ${window.getStatusBadge(incident.status)}
                    </div>
                    
                    <div class="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
                        <div>
                            <span class="text-sm text-muted-foreground">Child:</span>
                            <span class="text-sm ml-2">${incident.childName}</span>
                        </div>
                        <div>
                            <span class="text-sm text-muted-foreground">Village:</span>
                            <span class="text-sm ml-2">${incident.village}</span>
                        </div>
                        <div>
                            <span class="text-sm text-muted-foreground">Reported:</span>
                            <span class="text-sm ml-2">${window.formatDate(incident.createdAt)}</span>
                        </div>
                        <div>
                            <span class="text-sm text-muted-foreground">Reporter:</span>
                            <span class="text-sm ml-2">${incident.isAnonymous ? 'Anonymous' : incident.declarantName}</span>
                        </div>
                    </div>

                    <p class="text-sm text-muted-foreground line-clamp-2">
                        ${incident.description}
                    </p>
                </div>

                <button class="px-4 py-2 border-2 border-border hover:bg-gray-50 rounded-xl font-medium text-sm">
                    <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                    </svg>
                    View Details
                </button>
            </div>
        </div>
    `).join('');
}

function filterIncidents() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const urgencyFilter = document.getElementById('urgencyFilter').value;
    const typeFilter = document.getElementById('typeFilter').value;

    const filtered = window.mockIncidents.filter(incident => {
        if (statusFilter !== 'all' && incident.status !== statusFilter) return false;
        if (urgencyFilter !== 'all' && incident.urgency !== urgencyFilter) return false;
        if (typeFilter !== 'all' && incident.type !== typeFilter) return false;
        if (searchTerm && !incident.id.toLowerCase().includes(searchTerm) &&
            !incident.childName.toLowerCase().includes(searchTerm)) return false;
        return true;
    });

    document.getElementById('incidentsList').innerHTML = renderIncidentsList(filtered);
    document.getElementById('incidentCount').textContent = filtered.length;
}

function openIncidentDetail(incidentId) {
    const incident = window.mockIncidents.find(inc => inc.id === incidentId);
    if (!incident) return;

    const modal = document.createElement('div');
    modal.id = 'incidentDetailModal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
        <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-6 border-b border-border">
                <h2 class="text-2xl text-primary font-medium">Incident Details: ${incident.id}</h2>
            </div>
            
            <div class="p-6 space-y-6">
                <!-- Header Info -->
                <div class="flex flex-wrap gap-2">
                    ${window.getTypeBadge(incident.type)}
                    ${window.getUrgencyBadge(incident.urgency)}
                    ${window.getStatusBadge(incident.status)}
                </div>

                <!-- Basic Info -->
                <div class="bg-secondary/30 p-5 rounded-xl">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <p class="text-sm text-muted-foreground">Child Name</p>
                            <p class="font-medium">${incident.childName}</p>
                        </div>
                        <div>
                            <p class="text-sm text-muted-foreground">Alleged Person</p>
                            <p class="font-medium">${incident.allegedPerson}</p>
                        </div>
                        <div>
                            <p class="text-sm text-muted-foreground">Village</p>
                            <p class="font-medium">${incident.village}</p>
                        </div>
                        <div>
                            <p class="text-sm text-muted-foreground">Reporter</p>
                            <p class="font-medium">${incident.isAnonymous ? 'Anonymous' : incident.declarantName}</p>
                        </div>
                    </div>
                </div>

                <!-- Description -->
                <div>
                    <h4 class="text-lg mb-2 text-primary font-medium">Description</h4>
                    <div class="bg-white p-5 rounded-xl border-2 border-border">
                        <p class="text-sm leading-relaxed">${incident.description}</p>
                    </div>
                </div>

                <!-- Timeline -->
                <div>
                    <h4 class="text-lg mb-3 text-primary font-medium">Timeline</h4>
                    <div class="space-y-3">
                        ${incident.timeline.map((event, index) => `
                            <div class="flex gap-4">
                                <div class="flex flex-col items-center">
                                    <div class="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 font-medium">
                                        ${index + 1}
                                    </div>
                                    ${index < incident.timeline.length - 1 ? '<div class="w-0.5 h-full bg-border mt-2"></div>' : ''}
                                </div>
                                <div class="flex-1 bg-white p-4 rounded-xl mb-3 border-2 border-border">
                                    <div class="flex items-start justify-between mb-2">
                                        <h5 class="font-medium">${event.title}</h5>
                                        <span class="text-xs text-muted-foreground">${window.formatDateTime(event.date)}</span>
                                    </div>
                                    <p class="text-sm text-muted-foreground mb-1">${event.description}</p>
                                    <p class="text-xs text-muted-foreground">By: ${event.author}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Analyst Notes -->
                <div>
                    <h4 class="text-lg mb-3 text-primary font-medium">Confidential Notes</h4>
                    <textarea id="analystNotes" placeholder="Add your evaluation notes here..." rows="4" class="w-full px-4 py-2 border-2 border-border rounded-xl focus:outline-none focus:border-primary">${incident.analystNotes}</textarea>
                </div>

                <!-- Actions -->
                <div class="border-t pt-6">
                    <h4 class="text-lg mb-4 text-primary font-medium">Classification Actions</h4>
                    <div class="grid grid-cols-3 gap-3 mb-4">
                        <button onclick="handleClassify('${incident.id}', 'valid')" class="px-4 py-2 border-2 border-green-300 hover:bg-green-50 rounded-xl font-medium">
                            <svg class="w-4 h-4 inline mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            Valid
                        </button>
                        <button onclick="handleClassify('${incident.id}', 'false')" class="px-4 py-2 border-2 border-gray-300 hover:bg-gray-50 rounded-xl font-medium">
                            <svg class="w-4 h-4 inline mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            False
                        </button>
                        <button onclick="handleClassify('${incident.id}', 'needs_care')" class="px-4 py-2 border-2 border-orange-300 hover:bg-orange-50 rounded-xl font-medium">
                            <svg class="w-4 h-4 inline mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                            </svg>
                            Needs Care
                        </button>
                    </div>
                    <button onclick="handleEscalate('${incident.id}')" class="w-full bg-primary hover:bg-primary/90 text-white rounded-xl px-4 py-3 font-medium">
                        Escalate to Governance
                    </button>
                </div>

                <div class="flex gap-3 pt-4 border-t">
                    <button onclick="closeModal('incidentDetailModal')" class="flex-1 px-4 py-2 border-2 border-border rounded-xl hover:bg-gray-50 font-medium">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function handleClassify(incidentId, classification) {
    const incident = window.mockIncidents.find(inc => inc.id === incidentId);
    if (incident) {
        incident.classification = classification;
        incident.status = 'in_review';
        
        // Save notes if any
        const notes = document.getElementById('analystNotes')?.value;
        if (notes) {
            incident.analystNotes = notes;
        }
        
        window.showToast('success', 'Incident classified', `Marked as: ${classification}`);
        setTimeout(() => {
            closeModal('incidentDetailModal');
            renderAnalystDashboard();
        }, 1000);
    }
}

function handleEscalate(incidentId) {
    const incident = window.mockIncidents.find(inc => inc.id === incidentId);
    if (incident) {
        incident.status = 'in_review';
        
        // Save notes if any
        const notes = document.getElementById('analystNotes')?.value;
        if (notes) {
            incident.analystNotes = notes;
        }
        
        // Add timeline event
        incident.timeline.push({
            id: 'evt-' + (incident.timeline.length + 1),
            title: 'Escalated to Governance',
            description: 'Case escalated for governance review',
            author: 'Analyst Team',
            date: new Date().toISOString()
        });
        
        window.showToast('success', 'Incident escalated', 'Case has been escalated to governance team');
        setTimeout(() => {
            closeModal('incidentDetailModal');
            renderAnalystDashboard();
        }, 1000);
    }
}

window.renderAnalystDashboard = renderAnalystDashboard;
window.openIncidentDetail = openIncidentDetail;
window.handleClassify = handleClassify;
window.handleEscalate = handleEscalate;
