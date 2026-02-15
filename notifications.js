// ================================================================
// NOTIFICATIONS.JS - SYSTÈME DE NOTIFICATIONS EN TEMPS RÉEL
// ================================================================

// Structure des notifications dans localStorage
function initializeNotifications() {
  if (!localStorage.getItem('notifications')) {
    localStorage.setItem('notifications', JSON.stringify([]));
  }
}

// Créer une notification
function createNotification(type, title, message, recipientIds, incidentId = null) {
  initializeNotifications();
  
  const notifications = JSON.parse(localStorage.getItem('notifications'));
  
  const newNotification = {
    id: 'notif-' + Date.now(),
    type: type, // 'new_incident', 'incident_updated', 'escalated', etc.
    title: title,
    message: message,
    recipientIds: recipientIds, // Array of user IDs
    incidentId: incidentId,
    createdAt: new Date().toISOString(),
    readBy: [] // Array of user IDs who have read this
  };
  
  notifications.push(newNotification);
  localStorage.setItem('notifications', JSON.stringify(notifications));
  
  return newNotification;
}

// Obtenir les notifications d'un utilisateur
function getUserNotifications(userId) {
  initializeNotifications();
  const notifications = JSON.parse(localStorage.getItem('notifications'));
  
  return notifications.filter(notif => 
    notif.recipientIds.includes(userId)
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// Obtenir le nombre de notifications non lues
function getUnreadCount(userId) {
  const notifications = getUserNotifications(userId);
  return notifications.filter(notif => !notif.readBy.includes(userId)).length;
}

// Marquer une notification comme lue
function markAsRead(notificationId, userId) {
  const notifications = JSON.parse(localStorage.getItem('notifications'));
  const notification = notifications.find(n => n.id === notificationId);
  
  if (notification && !notification.readBy.includes(userId)) {
    notification.readBy.push(userId);
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }
}

// Marquer toutes les notifications comme lues
function markAllAsRead(userId) {
  const notifications = JSON.parse(localStorage.getItem('notifications'));
  
  notifications.forEach(notif => {
    if (notif.recipientIds.includes(userId) && !notif.readBy.includes(userId)) {
      notif.readBy.push(userId);
    }
  });
  
  localStorage.setItem('notifications', JSON.stringify(notifications));
}

// Obtenir les psychologues d'un village
function getVillagePsychologists(village) {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  return users.filter(user => 
    user.role === 'psychologist' && 
    user.village === village
  );
}

// Notifier les psychologues d'un nouveau signalement
function notifyPsychologistsNewIncident(incident) {
  const psychologists = getVillagePsychologists(incident.village);
  
  if (psychologists.length === 0) {
    console.warn('Aucun psychologue trouvé pour le village:', incident.village);
    return;
  }
  
  const recipientIds = psychologists.map(psy => psy.id);
  
  createNotification(
    'new_incident',
    'Nouveau signalement',
    `Un nouveau signalement ${incident.id} a été créé pour ${incident.childName} (${incident.type}, ${incident.urgency})`,
    recipientIds,
    incident.id
  );
  
  console.log(`Notification envoyée à ${psychologists.length} psychologue(s) du village ${incident.village}`);
}

// Afficher le panneau de notifications
function showNotifications() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const notifications = getUserNotifications(currentUser.id);
  
  const modal = document.createElement('div');
  modal.id = 'notificationsModal';
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
      <div class="p-6 border-b border-border">
        <div class="flex items-center justify-between">
          <h2 class="text-2xl text-primary font-medium">Notifications</h2>
          ${notifications.length > 0 ? `
            <button onclick="handleMarkAllAsRead()" class="text-sm text-primary hover:underline">
              Tout marquer comme lu
            </button>
          ` : ''}
        </div>
      </div>
      
      <div class="p-6">
        ${notifications.length === 0 ? `
          <div class="text-center py-12">
            <svg class="w-12 h-12 text-muted-foreground mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
            <p class="text-muted-foreground">Aucune notification</p>
          </div>
        ` : `
          <div class="space-y-3">
            ${notifications.map(notif => {
              const isUnread = !notif.readBy.includes(currentUser.id);
              return `
                <div class="border-2 ${isUnread ? 'border-primary/30 bg-blue-50' : 'border-border bg-white'} rounded-xl p-4 cursor-pointer hover:shadow-md transition-all" onclick="handleNotificationClick('${notif.id}', '${notif.incidentId}')">
                  <div class="flex items-start gap-3">
                    <div class="flex-shrink-0 mt-1">
                      ${getNotificationIcon(notif.type)}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-2 mb-1">
                        <h4 class="font-medium text-sm">${notif.title}</h4>
                        ${isUnread ? `
                          <span class="flex-shrink-0 w-2 h-2 bg-primary rounded-full"></span>
                        ` : ''}
                      </div>
                      <p class="text-sm text-muted-foreground mb-2">${notif.message}</p>
                      <p class="text-xs text-muted-foreground">${window.formatDateTime(notif.createdAt)}</p>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
      
      <div class="p-6 border-t">
        <button onclick="closeModal('notificationsModal')" class="w-full px-4 py-2 border-2 border-border rounded-xl hover:bg-gray-50 font-medium">
          Fermer
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

// Obtenir l'icône selon le type de notification
function getNotificationIcon(type) {
  const icons = {
    'new_incident': `
      <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
      </svg>
    `,
    'incident_updated': `
      <svg class="w-6 h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
      </svg>
    `,
    'escalated': `
      <svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
      </svg>
    `
  };
  
  return icons[type] || icons['new_incident'];
}

// Gérer le clic sur une notification
function handleNotificationClick(notificationId, incidentId) {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  
  // Marquer comme lue
  markAsRead(notificationId, currentUser.id);
  
  // Fermer le modal de notifications
  closeModal('notificationsModal');
  
  // Ouvrir le détail de l'incident si applicable
  if (incidentId && incidentId !== 'null') {
    if (currentUser.role === 'psychologist') {
      window.openAnalystIncidentDetail(incidentId);
    }
  }
  
  // Mettre à jour le badge
  checkNotifications();
}

// Marquer toutes les notifications comme lues
function handleMarkAllAsRead() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  markAllAsRead(currentUser.id);
  
  // Rafraîchir l'affichage
  closeModal('notificationsModal');
  showNotifications();
  checkNotifications();
}

// Vérifier et mettre à jour le badge de notifications
function checkNotifications() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser) return;
  
  const unreadCount = getUnreadCount(currentUser.id);
  const badge = document.getElementById('notificationBadge');
  
  if (badge) {
    if (unreadCount > 0) {
      badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

// Export des fonctions
window.initializeNotifications = initializeNotifications;
window.createNotification = createNotification;
window.getUserNotifications = getUserNotifications;
window.getUnreadCount = getUnreadCount;
window.markAsRead = markAsRead;
window.markAllAsRead = markAllAsRead;
window.getVillagePsychologists = getVillagePsychologists;
window.notifyPsychologistsNewIncident = notifyPsychologistsNewIncident;
window.showNotifications = showNotifications;
window.handleNotificationClick = handleNotificationClick;
window.handleMarkAllAsRead = handleMarkAllAsRead;
window.checkNotifications = checkNotifications;

// Initialiser au chargement
initializeNotifications();
