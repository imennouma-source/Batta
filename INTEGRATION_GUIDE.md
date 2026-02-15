# Guide d'Intégration - Système d'Authentification Complet

## 🎯 Vue d'ensemble

Ce guide explique comment le système d'authentification fonctionne de bout en bout, de la page d'accueil jusqu'à la base de données MySQL.

## 📁 Structure des fichiers

```
hack-for-hope/
├── index.html                 # Page d'accueil (NOUVEAU - avec liens auth)
├── index.js                   # Script page d'accueil (détection session)
├── login-auth.html           # Page de connexion (connectée à MySQL)
├── register.html             # Page d'inscription (connectée à MySQL)
├── auth.js                   # Système d'authentification complet
├── notifications.js          # Système de notifications
├── declarant.js             # Dashboard déclarant
├── analyst.js               # Dashboard analyste
└── backend/
    ├── server.js            # API Express + MySQL
    ├── package.json         # Dépendances Node.js
    └── .env                 # Configuration
```

## 🔄 Flux d'authentification

### 1. Page d'accueil (index.html)

**Fonctionnalités :**
- Détecte si l'utilisateur est déjà connecté
- Affiche un message de bienvenue personnalisé
- Modifie la navigation (Mon espace / Déconnexion)
- Liens vers login-auth.html et register.html

**Code important :**
```javascript
// Dans index.js
function checkExistingSession() {
  const currentUser = localStorage.getItem('currentUser');
  const authToken = localStorage.getItem('authToken');
  
  if (currentUser && authToken) {
    // Afficher message de bienvenue
    // Modifier navigation
  }
}
```

### 2. Inscription (register.html)

**Étapes :**
1. Utilisateur remplit le formulaire
2. Validation côté client (auth.js)
3. Envoi à l'API : `POST /api/auth/register`
4. Backend crée l'utilisateur dans MySQL
5. Token JWT retourné et stocké
6. Redirection vers dashboard

**Données envoyées à MySQL :**
```javascript
{
  name: "Marie Dubois",
  email: "marie@example.com",
  password: "Password123!",  // Sera hashé avec bcrypt
  role: "declarant",
  village: "Village Gammarth",
  phone: "+216 12 345 678"
}
```

**Table MySQL utilisée :**
```sql
INSERT INTO users (name, email, password_hash, role, village, phone)
VALUES (?, ?, ?, ?, ?, ?);
```

### 3. Connexion (login-auth.html)

**Étapes :**
1. Utilisateur entre email + mot de passe
2. Validation côté client
3. Envoi à l'API : `POST /api/auth/login`
4. Backend vérifie dans MySQL avec bcrypt
5. Token JWT retourné si valide
6. Redirection selon le rôle

**Vérification MySQL :**
```sql
SELECT * FROM users 
WHERE email = ? AND is_active = TRUE;
-- Puis bcrypt.compare(password, password_hash)
```

### 4. Stockage du token

**Côté frontend (localStorage) :**
```javascript
localStorage.setItem('authToken', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...');
localStorage.setItem('currentUser', JSON.stringify({
  id: 1,
  name: "Marie Dubois",
  email: "marie@example.com",
  role: "declarant",
  village: "Village Gammarth"
}));
```

**Côté backend (MySQL) :**
```sql
INSERT INTO auth_tokens (user_id, token, device_info, ip_address, expires_at)
VALUES (1, 'eyJhbGc...', 'Mozilla/5.0...', '127.0.0.1', '2026-02-22 12:00:00');
```

### 5. Redirection vers dashboard

**Selon le rôle :**
```javascript
const dashboards = {
  'declarant': 'declarant-dashboard.html',
  'psychologist': 'analyst-dashboard.html',
  'regional_manager': 'regional-dashboard.html',
  'governance': 'governance-dashboard.html'
};
```

## 🔐 Deux modes de fonctionnement

### Mode Développement (DEV_MODE = true)

**Caractéristiques :**
- ✅ Pas besoin de MySQL ni de backend
- ✅ Données en localStorage
- ✅ Parfait pour tester l'interface
- ✅ Connexion rapide avec boutons de test

**Activation :**
```javascript
// Dans auth.js, ligne 425
let DEV_MODE = true; // Mode développement
```

**Comptes de test disponibles :**
```javascript
Email: marie@test.com - Password: Password123! (Déclarant)
Email: sophie@test.com - Password: Password123! (Psychologue)
Email: ahmed@test.com - Password: Password123! (Manager)
Email: director@test.com - Password: Password123! (Direction)
```

### Mode Production (DEV_MODE = false)

**Caractéristiques :**
- ✅ Connexion réelle à MySQL
- ✅ Données persistantes
- ✅ Multi-utilisateurs
- ✅ Sécurité renforcée (bcrypt, JWT)

**Activation :**
```javascript
// Dans auth.js, ligne 425
let DEV_MODE = false; // Mode production
```

**Prérequis :**
- MySQL installé et configuré
- Backend Node.js démarré (`npm start`)
- Base de données créée avec database_schema.sql

## 🚀 Installation étape par étape

### Étape 1 : Configuration MySQL

```bash
# 1. Démarrer MySQL
mysql -u root -p

# 2. Créer la base de données
source database_schema.sql

# 3. Vérifier
USE hack_for_hope;
SHOW TABLES;
```

### Étape 2 : Configuration backend

```bash
# 1. Installer les dépendances
cd backend
npm install

# 2. Créer le fichier .env
cp .env.example .env

# 3. Modifier .env avec vos identifiants MySQL
DB_PASSWORD=votre_mot_de_passe

# 4. Démarrer le serveur
npm start
```

### Étape 3 : Configuration frontend

```bash
# 1. Vérifier auth.js
# Ligne 9 : baseURL: 'http://localhost:3000/api'

# 2. Activer le mode production
# Ligne 425 : let DEV_MODE = false;

# 3. Servir les fichiers
python -m http.server 5500
# OU utiliser Live Server dans VS Code
```

### Étape 4 : Tester le système

```bash
# 1. Ouvrir http://localhost:5500

# 2. Créer un compte
# Aller sur "S'inscrire"
# Remplir le formulaire
# Vérifier dans MySQL :
SELECT * FROM users;

# 3. Se connecter
# Aller sur "Connexion"
# Utiliser les identifiants créés
# Vérifier la redirection

# 4. Vérifier le token
# Dans MySQL :
SELECT * FROM auth_tokens WHERE user_id = 1;
```

## 🔍 Vérification dans MySQL

### Voir tous les utilisateurs
```sql
SELECT id, name, email, role, village, created_at 
FROM users 
ORDER BY created_at DESC;
```

### Voir les tokens actifs
```sql
SELECT 
    u.name,
    u.email,
    t.created_at,
    t.expires_at
FROM auth_tokens t
JOIN users u ON t.user_id = u.id
WHERE t.expires_at > NOW()
ORDER BY t.created_at DESC;
```

### Voir les connexions récentes
```sql
SELECT 
    name,
    email,
    last_login
FROM users
WHERE last_login IS NOT NULL
ORDER BY last_login DESC
LIMIT 10;
```

### Voir les logs d'audit
```sql
SELECT 
    u.name,
    a.action,
    a.created_at,
    a.ip_address
FROM audit_logs a
LEFT JOIN users u ON a.user_id = u.id
ORDER BY a.created_at DESC
LIMIT 20;
```

## 🔧 Résolution de problèmes

### Problème : "Cannot connect to database"

**Solution :**
```bash
# Vérifier que MySQL est démarré
sudo service mysql status

# Vérifier les identifiants dans .env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=hack_for_hope
```

### Problème : "Email already exists"

**Solution :**
```sql
-- Vérifier si l'email existe
SELECT * FROM users WHERE email = 'test@example.com';

-- Supprimer l'utilisateur si nécessaire (dev uniquement)
DELETE FROM users WHERE email = 'test@example.com';
```

### Problème : "Invalid token"

**Solution :**
```javascript
// Nettoyer le localStorage
localStorage.clear();

// Ou supprimer le token en MySQL
DELETE FROM auth_tokens WHERE token = 'votre_token';
```

### Problème : "CORS error"

**Solution :**
```javascript
// Vérifier que le backend utilise CORS
// Dans server.js, ligne 14 :
app.use(cors());

// Vérifier l'URL de l'API dans auth.js
// Ligne 9 : baseURL: 'http://localhost:3000/api'
```

## 📊 Diagramme de flux complet

```
1. Page d'accueil (index.html)
   ↓ Clic sur "Connexion" ou "S'inscrire"
   
2a. Inscription (register.html)
    → Formulaire rempli
    → auth.js valide les données
    → POST /api/auth/register
    → server.js crée l'utilisateur
    → MySQL INSERT INTO users
    → Token JWT créé
    → Token stocké (localStorage + MySQL)
    → Redirection vers dashboard
    
2b. Connexion (login-auth.html)
    → Email + mot de passe
    → auth.js valide
    → POST /api/auth/login
    → server.js vérifie MySQL
    → bcrypt.compare(password, hash)
    → Token JWT créé si valide
    → Token stocké (localStorage + MySQL)
    → Redirection vers dashboard

3. Dashboard (selon rôle)
   → Vérification du token à chaque chargement
   → GET /api/auth/verify
   → Si invalide : redirection vers login
   → Si valide : affichage du dashboard

4. Déconnexion
   → Clic sur "Déconnexion"
   → POST /api/auth/logout
   → Suppression du token (localStorage + MySQL)
   → Redirection vers index.html
```

## 🎨 Personnalisation

### Modifier la durée du token

```javascript
// Dans server.js
const token = jwt.sign({ userId }, JWT_SECRET, { 
  expiresIn: '7d' // Modifier ici (7d, 1h, 30m, etc.)
});
```

### Ajouter des champs au formulaire

```javascript
// 1. Ajouter dans register.html
<input type="text" name="department" placeholder="Département">

// 2. Modifier auth.js
const userData = {
  // ... champs existants
  department: formData.get('department')
};

// 3. Modifier database_schema.sql
ALTER TABLE users ADD COLUMN department VARCHAR(100);

// 4. Modifier server.js
const [result] = await pool.query(
  'INSERT INTO users (..., department) VALUES (?, ?, ..., ?)',
  [..., department]
);
```

## 📚 Références

- **Documentation Express** : https://expressjs.com/
- **Documentation MySQL2** : https://github.com/sidorares/node-mysql2
- **Documentation JWT** : https://jwt.io/
- **Documentation bcrypt** : https://github.com/kelektiv/node.bcrypt.js

## 🎯 Prochaines étapes

1. ✅ Système d'authentification fonctionnel
2. ⏳ Ajouter l'envoi d'emails pour reset password
3. ⏳ Implémenter les dashboards complets
4. ⏳ Ajouter les routes CRUD pour les incidents
5. ⏳ Déployer en production

## 💡 Conseils

- **En développement** : Utilisez DEV_MODE = true pour tester rapidement
- **En production** : Toujours utiliser DEV_MODE = false avec MySQL
- **Sécurité** : Changez JWT_SECRET en production
- **Backups** : Sauvegardez régulièrement la base de données
- **Logs** : Surveillez les audit_logs pour détecter les activités suspectes

---

**Questions ?** Consultez le README.md ou les commentaires dans le code !
