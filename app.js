// Mock data for incidents
const mockIncidents = [
    {
        id: 'INC-2026-001',
        type: 'health',
        urgency: 'critical',
        status: 'pending',
        childName: 'Sarah M.',
        allegedPerson: 'Uncle David',
        village: 'Village A',
        description: 'Child complaining of persistent stomach pain and showing signs of malnutrition. Requires immediate medical attention.',
        declarantId: 'user-1',
        declarantName: 'Marie Dubois',
        isAnonymous: false,
        createdAt: '2026-02-10T09:30:00',
        classification: 'pending_review',
        analystNotes: '',
        governanceDecision: '',
        timeline: [
            {
                id: 'evt-1',
                title: 'Incident Reported',
                description: 'Initial report submitted by field staff',
                author: 'Marie Dubois',
                date: '2026-02-10T09:30:00'
            }
        ]
    },
    {
        id: 'INC-2026-002',
        type: 'violence',
        urgency: 'critical',
        status: 'in_review',
        childName: 'Ahmed K.',
        allegedPerson: 'Stepfather',
        village: 'Village B',
        description: 'Child showing physical marks consistent with abuse. Bruises on arms and back observed during routine check.',
        declarantId: 'user-2',
        declarantName: 'John Smith',
        isAnonymous: false,
        createdAt: '2026-02-08T14:20:00',
        classification: 'valid',
        analystNotes: 'Case requires immediate intervention. Physical evidence documented. Recommend protective measures.',
        governanceDecision: '',
        timeline: [
            {
                id: 'evt-1',
                title: 'Incident Reported',
                description: 'Initial report submitted',
                author: 'John Smith',
                date: '2026-02-08T14:20:00'
            },
            {
                id: 'evt-2',
                title: 'Analyst Review Started',
                description: 'Case assigned to analyst for evaluation',
                author: 'System',
                date: '2026-02-09T10:00:00'
            },
            {
                id: 'evt-3',
                title: 'Medical Examination',
                description: 'Child examined by medical professional',
                author: 'Dr. Sarah Johnson',
                date: '2026-02-10T08:30:00'
            }
        ]
    },
    {
        id: 'INC-2026-003',
        type: 'neglect',
        urgency: 'medium',
        status: 'in_review',
        childName: 'Emily R.',
        allegedPerson: 'Mother',
        village: 'Village A',
        description: 'Child frequently arriving late to school without proper meals or hygiene care.',
        declarantId: 'user-1',
        declarantName: 'Marie Dubois',
        isAnonymous: false,
        createdAt: '2026-02-05T11:15:00',
        classification: 'needs_care',
        analystNotes: 'Pattern of neglect observed. Family support services recommended.',
        governanceDecision: '',
        timeline: [
            {
                id: 'evt-1',
                title: 'Incident Reported',
                description: 'Teacher noticed pattern of neglect',
                author: 'Marie Dubois',
                date: '2026-02-05T11:15:00'
            },
            {
                id: 'evt-2',
                title: 'Home Visit Conducted',
                description: 'Social worker visited family home',
                author: 'Lisa Anderson',
                date: '2026-02-07T15:00:00'
            }
        ]
    },
    {
        id: 'INC-2026-004',
        type: 'behavior',
        urgency: 'low',
        status: 'closed',
        childName: 'Michael T.',
        allegedPerson: 'N/A',
        village: 'Village C',
        description: 'Child showing aggressive behavior towards peers. May indicate underlying distress.',
        declarantId: 'user-3',
        declarantName: 'Anonymous',
        isAnonymous: true,
        createdAt: '2026-01-28T10:00:00',
        classification: 'false',
        analystNotes: 'After investigation, behavior attributed to adjustment period. No abuse indicators found.',
        governanceDecision: 'Case closed. Family provided with counseling resources. No further action required.',
        timeline: [
            {
                id: 'evt-1',
                title: 'Incident Reported',
                description: 'Anonymous report of behavioral issues',
                author: 'Anonymous',
                date: '2026-01-28T10:00:00'
            },
            {
                id: 'evt-2',
                title: 'Psychological Assessment',
                description: 'Child evaluated by psychologist',
                author: 'Dr. James Wilson',
                date: '2026-01-30T14:00:00'
            },
            {
                id: 'evt-3',
                title: 'Case Closed',
                description: 'No abuse found, support services provided',
                author: 'Governance Team',
                date: '2026-02-05T09:00:00'
            }
        ]
    },
    {
        id: 'INC-2026-005',
        type: 'emotional',
        urgency: 'medium',
        status: 'pending',
        childName: 'Fatima H.',
        allegedPerson: 'Foster Parent',
        village: 'Village B',
        description: 'Child appears withdrawn and fearful. Shows signs of emotional distress when foster parent is mentioned.',
        declarantId: 'user-2',
        declarantName: 'John Smith',
        isAnonymous: false,
        createdAt: '2026-02-12T16:45:00',
        classification: 'pending_review',
        analystNotes: '',
        governanceDecision: '',
        timeline: [
            {
                id: 'evt-1',
                title: 'Incident Reported',
                description: 'Behavioral changes observed by educator',
                author: 'John Smith',
                date: '2026-02-12T16:45:00'
            }
        ]
    },
    {
        id: 'INC-2026-006',
        type: 'educational',
        urgency: 'low',
        status: 'in_review',
        childName: 'Lucas B.',
        allegedPerson: 'N/A',
        village: 'Village A',
        description: 'Child has missed 15 days of school this month without valid reasons. Family may need support.',
        declarantId: 'user-1',
        declarantName: 'Marie Dubois',
        isAnonymous: false,
        createdAt: '2026-02-11T08:00:00',
        classification: 'needs_care',
        analystNotes: 'Educational neglect identified. Family financial difficulties may be contributing factor.',
        governanceDecision: '',
        timeline: [
            {
                id: 'evt-1',
                title: 'Incident Reported',
                description: 'Chronic absenteeism noted',
                author: 'Marie Dubois',
                date: '2026-02-11T08:00:00'
            },
            {
                id: 'evt-2',
                title: 'Family Meeting',
                description: 'Parents met with school counselor',
                author: 'School Counselor',
                date: '2026-02-13T13:00:00'
            }
        ]
    }
];

// User state management
let currentUser = null;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in (from localStorage)
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard(currentUser.role);
    } else {
        showPage('loginPage');
    }
});

// Authentication functions
function login(role) {
    currentUser = {
        id: 'user-' + Date.now(),
        role: role,
        name: role === 'declarant' ? 'Marie Dubois' : 
              role === 'analyst' ? 'Dr. Sarah Johnson' : 
              'Director Williams'
    };
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showDashboard(role);
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showPage('loginPage');
}

// Page navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
    });
    
    // Show requested page
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.remove('hidden');
    }
}

function showDashboard(role) {
    switch(role) {
        case 'declarant':
            renderDeclarantDashboard();
            showPage('declarantDashboard');
            break;
        case 'analyst':
            renderAnalystDashboard();
            showPage('analystDashboard');
            break;
        case 'governance':
            renderGovernanceDashboard();
            showPage('governanceDashboard');
            break;
    }
}

// Toast notification system
function showToast(type, title, message) {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `fade-in bg-white border-2 rounded-xl shadow-lg p-4 max-w-md ${
        type === 'success' ? 'border-green-500' : 
        type === 'error' ? 'border-red-500' : 
        'border-blue-500'
    }`;
    
    toast.innerHTML = `
        <div class="flex items-start gap-3">
            <div class="flex-shrink-0">
                ${type === 'success' ? `
                    <svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                ` : type === 'error' ? `
                    <svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                ` : `
                    <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                `}
            </div>
            <div class="flex-1">
                <h4 class="font-medium text-gray-900">${title}</h4>
                <p class="text-sm text-gray-600 mt-1">${message}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="flex-shrink-0 text-gray-400 hover:text-gray-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getTypeBadge(type) {
    const badges = {
        health: { label: 'Health', class: 'bg-red-100 text-red-800' },
        behavior: { label: 'Behavior', class: 'bg-purple-100 text-purple-800' },
        violence: { label: 'Violence', class: 'bg-red-100 text-red-800' },
        neglect: { label: 'Neglect', class: 'bg-orange-100 text-orange-800' },
        emotional: { label: 'Emotional', class: 'bg-blue-100 text-blue-800' },
        educational: { label: 'Educational', class: 'bg-green-100 text-green-800' }
    };
    const badge = badges[type] || { label: type, class: 'bg-gray-100 text-gray-800' };
    return `<span class="px-3 py-1 rounded-full text-xs font-medium ${badge.class}">${badge.label}</span>`;
}

function getUrgencyBadge(urgency) {
    const badges = {
        critical: { label: 'Critical', class: 'bg-red-100 text-red-800' },
        medium: { label: 'Medium', class: 'bg-yellow-100 text-yellow-800' },
        low: { label: 'Low', class: 'bg-gray-100 text-gray-800' }
    };
    const badge = badges[urgency] || { label: urgency, class: 'bg-gray-100 text-gray-800' };
    return `<span class="px-3 py-1 rounded-full text-xs font-medium ${badge.class}">${badge.label}</span>`;
}

function getStatusBadge(status) {
    const badges = {
        pending: { label: 'Pending', class: 'bg-yellow-100 text-yellow-800' },
        in_review: { label: 'In Review', class: 'bg-blue-100 text-blue-800' },
        closed: { label: 'Closed', class: 'bg-green-100 text-green-800' }
    };
    const badge = badges[status] || { label: status, class: 'bg-gray-100 text-gray-800' };
    return `<span class="px-3 py-1 rounded-full text-xs font-medium ${badge.class}">${badge.label}</span>`;
}

// Export for use in other files
window.mockIncidents = mockIncidents;
window.currentUser = currentUser;
window.login = login;
window.logout = logout;
window.showToast = showToast;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.getTypeBadge = getTypeBadge;
window.getUrgencyBadge = getUrgencyBadge;
window.getStatusBadge = getStatusBadge;
