# 🔧 Correction du Système d'Authentification - Hack for Hope

## 📦 Fichiers Fournis

1. **auth.js** - Système d'authentification corrigé
2. **GUIDE_CORRECTION.md** - Guide détaillé avec explications
3. **test-auth.html** - Page de test interactive
4. **diagnostic.html** - Outil de diagnostic des problèmes
5. **README.md** - Ce fichier

## 🚀 Installation Rapide

### Étape 1 : Remplacer auth.js

Remplacez votre fichier `auth.js` actuel par le nouveau fichier fourni.

```bash
# Sauvegardez l'ancien fichier (optionnel)
mv auth.js auth.js.backup

# Copiez le nouveau fichier
cp auth.js /chemin/vers/votre/projet/
```

### Étape 2 : Tester la connexion

1. Ouvrez `login-auth.html` dans votre navigateur
2. Utilisez ces identifiants :
   - **Email** : `marie.dubois@sos.org`
   - **Mot de passe** : `Password123!`
3. Cliquez sur "Se connecter"
4. Vous devriez être redirigé vers `declarant-dashboard.html`

### Étape 3 : Utiliser les outils de diagnostic

Si quelque chose ne fonctionne pas :

1. Ouvrez `diagnostic.html` dans votre navigateur
2. Cliquez sur "Lancer le diagnostic"
3. Suivez les recommandations affichées

Ou utilisez `test-auth.html` pour tester manuellement chaque fonctionnalité.

## 🔑 Comptes de Test Disponibles

| Rôle | Email | Mot de passe | Dashboard |
|------|-------|--------------|-----------|
| Déclarant | marie.dubois@sos.org | Password123! | declarant-dashboard.html |
| Psychologue | sophie.martin@sos.org | Password123! | analyst-dashboard.html |
| Manager Régional | ahmed.benali@sos.org | Password123! | regional-dashboard.html |
| Direction | director@sos.org | Password123! | governance-dashboard.html |

## 🎯 Ce qui a été corrigé

### Problème Principal
La connexion ne redigeait pas correctement vers `declarant-dashboard.html`.

### Solutions Implémentées

1. **Fonction `redirectToDashboard()` corrigée**
   - Mapping correct des rôles vers les pages
   - Logs de débogage ajoutés
   - Gestion d'erreurs améliorée

2. **Fonction `handleLogin()` améliorée**
   - Validation complète des données
   - Génération de token sécurisé
   - Sauvegarde dans localStorage
   - Redirection automatique après 1.5s

3. **Gestion de session robuste**
   - Vérification d'authentification
   - Protection des pages
   - Persistance des données utilisateur

## 🔍 Débogage

### Console du navigateur (F12)

Ouvrez la console pour voir les logs :

```
🔐 Tentative de connexion pour: marie.dubois@sos.org
✅ Redirection vers le dashboard: declarant
🔄 Redirection vers: declarant-dashboard.html
```

### localStorage

Vérifiez le contenu dans l'onglet "Application" → "Local Storage" :

```json
{
  "authToken": "bWFyaWUuZHVib2lzQHNvcy5vcmc6MTczOTU...",
  "currentUser": "{\"id\":\"user-1\",\"email\":\"marie.dubois@sos.org\",\"name\":\"Marie Dubois\",\"role\":\"declarant\",\"village\":\"Village Gammarth\"}"
}
```

## 📁 Structure de Projet Requise

```
votre-projet/
│
├── index.html
├── login-auth.html
├── register.html
├── declarant-dashboard.html
├── analyst-dashboard.html
├── regional-dashboard.html
├── governance-dashboard.html
│
├── auth.js ⬅️ REMPLACER CE FICHIER
├── index.js
├── declarant.js
└── notifications.js
```

## ⚠️ Problèmes Courants

### 1. "Impossible de charger auth.js"

**Solution** : Vérifiez que le fichier est au même niveau que vos fichiers HTML.

```html
<!-- Dans login-auth.html -->
<script src="auth.js"></script>
```

### 2. "Redirection vers une page 404"

**Solution** : Vérifiez que `declarant-dashboard.html` existe bien dans votre projet.

### 3. "Session non sauvegardée"

**Solution** : Vérifiez que votre navigateur autorise localStorage. Testez en navigation privée.

### 4. "Fonction handleLogin is not defined"

**Solution** : auth.js n'est pas chargé. Vérifiez l'ordre des scripts dans votre HTML :

```html
<!-- Ordre correct -->
<script src="auth.js"></script>
<script src="index.js"></script>
```

## 🧪 Tests Recommandés

### Test 1 : Connexion Basique
1. Ouvrir `login-auth.html`
2. Se connecter avec `marie.dubois@sos.org`
3. Vérifier la redirection vers `declarant-dashboard.html`

### Test 2 : Protection des Pages
1. Essayer d'accéder directement à `declarant-dashboard.html` sans connexion
2. Devrait rediriger vers `login-auth.html`

### Test 3 : Déconnexion
1. Se connecter
2. Cliquer sur "Déconnexion"
3. Vérifier le retour à l'accueil

### Test 4 : Rôles Différents
1. Se connecter avec chaque rôle
2. Vérifier la redirection vers le bon dashboard

## 📞 Support & Débogage Avancé

### Activer les logs détaillés

Ajoutez dans votre console :

```javascript
// Afficher tout le contenu de localStorage
console.table({
    authToken: localStorage.getItem('authToken'),
    currentUser: localStorage.getItem('currentUser')
});

// Tester manuellement la redirection
redirectToDashboard('declarant');
```

### Réinitialiser complètement

```javascript
// Nettoyer le localStorage
localStorage.clear();

// Recharger la page
window.location.reload();
```

### Vérifier le mapping des rôles

```javascript
// Dans la console
const dashboards = {
    'declarant': 'declarant-dashboard.html',
    'psychologist': 'analyst-dashboard.html',
    'regional_manager': 'regional-dashboard.html',
    'governance': 'governance-dashboard.html'
};

console.log('Dashboard pour declarant:', dashboards['declarant']);
```

## 🔒 Sécurité

⚠️ **Important** : Ce système utilise des comptes de test pour la démo.

En production, vous devez :
- Hacher les mots de passe (bcrypt)
- Utiliser JWT pour les tokens
- Implémenter un backend sécurisé
- Activer HTTPS
- Ajouter du rate limiting

## 📚 Documentation Complète

Pour plus de détails, consultez :
- **GUIDE_CORRECTION.md** - Explications techniques complètes
- **test-auth.html** - Tests interactifs
- **diagnostic.html** - Outil de diagnostic

## ✅ Checklist Finale

Avant de considérer que tout fonctionne :

- [ ] auth.js est remplacé
- [ ] La connexion avec marie.dubois@sos.org fonctionne
- [ ] La redirection vers declarant-dashboard.html fonctionne
- [ ] Le localStorage contient authToken et currentUser
- [ ] La déconnexion fonctionne
- [ ] Les autres rôles fonctionnent aussi
- [ ] Aucune erreur dans la console

## 📧 Contact

Pour toute question ou problème persistant, consultez :
1. Le guide de correction complet
2. Les outils de diagnostic
3. La console du navigateur pour les erreurs

---

**Version** : 1.0  
**Date** : Février 2026  
**Projet** : Hack for Hope - SOS Children's Villages Tunisia  
**Développé avec** : JavaScript, localStorage, Tailwind CSS
