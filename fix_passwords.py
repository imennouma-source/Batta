import bcrypt
import mysql.connector

# ==================== CONFIGURATION ====================
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'root',  # ← METTEZ VOTRE MOT DE PASSE MYSQL ICI
    'database': 'sos_protection'
}

# Mot de passe par défaut pour TOUS les utilisateurs
DEFAULT_PASSWORD = "Password123!"

# ==================== SCRIPT ====================

print("🔄 Régénération des mots de passe pour tous les utilisateurs...")
print("=" * 60)

try:
    # Connexion
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor(dictionary=True)
    print("✅ Connexion à MySQL réussie")
    
    # Générer le hash
    password_hash = bcrypt.hashpw(
        DEFAULT_PASSWORD.encode('utf-8'),
        bcrypt.gensalt()
    ).decode('utf-8')
    
    print(f"✅ Hash généré : {password_hash[:50]}...")
    print()
    
    # Récupérer tous les utilisateurs
    cursor.execute("SELECT id, email, name, role FROM users")
    users = cursor.fetchall()
    
    print(f"📋 {len(users)} utilisateurs trouvés dans la base de données")
    print("=" * 60)
    
    # Mettre à jour chaque utilisateur
    for user in users:
        cursor.execute("""
            UPDATE users 
            SET hashed_password = %s 
            WHERE id = %s
        """, (password_hash, user['id']))
        
        print(f"✅ {user['email']:40s} | {user['role']:20s} | {user['name']}")
    
    conn.commit()
    
    print("=" * 60)
    print(f"✅ {len(users)} utilisateurs mis à jour avec succès !")
    print()
    print("📝 Informations de connexion :")
    print(f"   Mot de passe pour TOUS les comptes : {DEFAULT_PASSWORD}")
    print()
    print("🎯 Vous pouvez maintenant vous connecter avec N'IMPORTE QUEL utilisateur :")
    print()
    
    # Afficher les comptes de test
    for user in users:
        print(f"   Email    : {user['email']}")
        print(f"   Password : {DEFAULT_PASSWORD}")
        print(f"   Rôle     : {user['role']}")
        print(f"   Dashboard: {get_dashboard_name(user['role'])}")
        print()
    
    cursor.close()
    conn.close()
    
    print("=" * 60)
    print("✅ Terminé ! Tous les utilisateurs peuvent maintenant se connecter.")
    
except mysql.connector.Error as e:
    print(f"❌ Erreur MySQL : {e}")
    print()
    print("💡 Vérifiez :")
    print("  1. MySQL est démarré")
    print("  2. Le mot de passe dans DB_CONFIG est correct")
    print("  3. La base de données 'sos_protection' existe")

def get_dashboard_name(role):
    dashboards = {
        'declarant': 'declarant-dashboard.html',
        'psychologist': 'analyst-dashboard.html',
        'regional_manager': 'regional-dashboard.html',
        'governance': 'governance-dashboard.html'
    }
    return dashboards.get(role, 'index.html')