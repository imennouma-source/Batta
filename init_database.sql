-- ==================== SOS Children's Villages Protection Platform ====================
-- Database Initialization Script - Version 2.0
-- Updated: February 2026
-- Villages d'Enfants SOS Tunisie
-- ==================================================================================

-- Create database
CREATE DATABASE IF NOT EXISTS sos_protection CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE sos_protection;

-- ==================== TABLES PRINCIPALES ====================

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role ENUM('declarant', 'psychologist', 'regional_manager', 'governance') NOT NULL,
    village VARCHAR(255),
    phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_village (village),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create incidents table
CREATE TABLE IF NOT EXISTS incidents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id VARCHAR(50) NOT NULL UNIQUE COMMENT 'Format: INC-YYYY-NNN',
    incident_type ENUM('health', 'behavior', 'violence', 'neglect', 'emotional', 'educational') NOT NULL,
    urgency_level ENUM('critical', 'medium', 'low') NOT NULL,
    status ENUM('pending', 'in-review', 'closed') DEFAULT 'pending' NOT NULL,
    child_name VARCHAR(255) NOT NULL,
    child_age INT NULL,
    alleged_person VARCHAR(255),
    village ENUM('Village SOS Gammarth', 'Village SOS Mahrès', 'Village SOS Siliana', 'Village SOS Akouda') NOT NULL,
    description TEXT NOT NULL,
    declarant_id INT,
    declarant_name VARCHAR(255) NOT NULL,
    is_anonymous BOOLEAN DEFAULT FALSE,
    classification ENUM('pending_review', 'valid', 'false', 'needs_care') DEFAULT 'pending_review',
    analyst_notes TEXT,
    governance_decision TEXT,
    locked_by INT NULL COMMENT 'User ID who locked the incident for editing',
    locked_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (declarant_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (locked_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_incident_id (incident_id),
    INDEX idx_status (status),
    INDEX idx_urgency (urgency_level),
    INDEX idx_type (incident_type),
    INDEX idx_village (village),
    INDEX idx_declarant (declarant_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create timeline_events table
CREATE TABLE IF NOT EXISTS timeline_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    author VARCHAR(255) NOT NULL,
    user_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_incident (incident_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create incident_media table
CREATE TABLE IF NOT EXISTS incident_media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL COMMENT 'image/jpeg, video/mp4, audio/wav, etc.',
    file_url VARCHAR(500) NOT NULL COMMENT 'URL vers le stockage cloud',
    file_size INT NOT NULL COMMENT 'Taille en bytes',
    uploaded_by INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_incident (incident_id),
    INDEX idx_type (file_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    incident_id INT NULL,
    type ENUM('new_incident', 'status_update', 'assignment', 'comment', 'system') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_read (is_read),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create activity_logs table
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    incident_id INT NULL,
    action VARCHAR(100) NOT NULL COMMENT 'create, update, delete, login, logout, etc.',
    entity_type VARCHAR(50) NOT NULL COMMENT 'incident, user, timeline_event, etc.',
    entity_id INT NULL,
    details TEXT COMMENT 'JSON avec les details de action',
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_incident (incident_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== DONNÉES DE DÉMONSTRATION ====================

-- Insert demo users
INSERT INTO users (email, name, hashed_password, role, village, phone) VALUES
('marie.dubois@sos.org', 'Marie Dubois', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIAJo3XkGK', 'declarant', 'Village SOS Gammarth', '+216 20 123 456'),
('sophie.martin@sos.org', 'Dr. Sophie Martin', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIAJo3XkGK', 'psychologist', 'Village SOS Gammarth', '+216 20 234 567'),
('ahmed.benali@sos.org', 'Ahmed Ben Ali', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIAJo3XkGK', 'regional_manager', 'Village SOS Gammarth', '+216 20 345 678'),
('director@sos.org', 'Directeur National', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIAJo3XkGK', 'governance', 'Bureau National', '+216 20 456 789'),
('leila.hassan@sos.org', 'Leila Hassan', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIAJo3XkGK', 'declarant', 'Village SOS Mahrès', '+216 21 123 456'),
('youssef.ben@sos.org', 'Youssef Ben Salah', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIAJo3XkGK', 'declarant', 'Village SOS Siliana', '+216 22 234 567'),
('amira.said@sos.org', 'Amira Said', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIAJo3XkGK', 'declarant', 'Village SOS Akouda', '+216 23 345 678');

-- Insert demo incidents
INSERT INTO incidents (incident_id, incident_type, urgency_level, status, child_name, child_age, alleged_person, village, description, declarant_id, declarant_name, is_anonymous, classification, analyst_notes, governance_decision) VALUES
('INC-2026-001', 'health', 'critical', 'pending', 'Sarah M.', 8, 'Oncle David', 'Village SOS Gammarth', 'Enfant se plaignant de douleurs abdominales persistantes et montrant des signes de malnutrition. Nécessite une attention médicale immédiate.', 1, 'Marie Dubois', FALSE, 'pending_review', '', ''),
('INC-2026-002', 'violence', 'critical', 'in-review', 'Ahmed K.', 10, 'Beau-père', 'Village SOS Mahrès', 'Enfant présentant des marques physiques compatibles avec des abus. Ecchymoses sur les bras et le dos observées lors d un contrôle de routine.', 5, 'Leila Hassan', FALSE, 'valid', 'Cas nécessite une intervention immédiate. Preuves physiques documentées. Mesures de protection recommandées.', ''),
('INC-2026-003', 'neglect', 'medium', 'in-review', 'Emily R.', 6, 'N/A', 'Village SOS Gammarth', 'Enfant arrivant fréquemment en retard à l école sans repas appropriés ni soins d hygiène.', 1, 'Marie Dubois', FALSE, 'needs_care', 'Modèle de négligence observé. Services de soutien familial recommandés.', ''),
('INC-2026-004', 'behavior', 'low', 'closed', 'Michael T.', 7, 'N/A', 'Village SOS Siliana', 'Enfant montrant un comportement agressif envers ses pairs. Peut indiquer une détresse sous-jacente.', NULL, 'Anonyme', TRUE, 'false', 'Après investigation, comportement attribué à la période d adaptation. Aucun indicateur d abus trouvé.', 'Cas clôturé. Famille fournie avec des ressources de conseil. Aucune action supplémentaire requise.'),
('INC-2026-005', 'emotional', 'medium', 'pending', 'Fatima H.', 9, 'Parent adoptif', 'Village SOS Akouda', 'Enfant paraît renfermé et craintif. Montre des signes de détresse émotionnelle quand le parent adoptif est mentionné.', 7, 'Amira Said', FALSE, 'pending_review', '', ''),
('INC-2026-006', 'educational', 'low', 'in-review', 'Lucas B.', 11, 'N/A', 'Village SOS Gammarth', 'Enfant a manqué 15 jours d école ce mois-ci sans raisons valables. La famille peut avoir besoin de soutien.', 1, 'Marie Dubois', FALSE, 'needs_care', 'Négligence éducative identifiée. Les difficultés financières de la famille peuvent être un facteur contributif.', '');

-- Insert timeline events
INSERT INTO timeline_events (incident_id, title, description, author, user_id, created_at) VALUES
(1, 'Signalement créé', 'Signalement initial soumis par le personnel terrain', 'Marie Dubois', 1, '2026-02-10 09:30:00'),
(2, 'Signalement créé', 'Signalement initial soumis', 'Leila Hassan', 5, '2026-02-08 14:20:00'),
(2, 'Révision de analyste commencée', 'Cas assigné à analyste pour évaluation', 'Système', NULL, '2026-02-09 10:00:00'),
(2, 'Examen médical', 'Enfant examiné par un professionnel médical', 'Dr. Sophie Martin', 2, '2026-02-10 08:30:00'),
(3, 'Signalement créé', 'Enseignant a remarqué un modèle de négligence', 'Marie Dubois', 1, '2026-02-05 11:15:00'),
(3, 'Visite à domicile effectuée', 'Travailleur social a visité le domicile familial', 'Lisa Anderson', NULL, '2026-02-07 15:00:00'),
(4, 'Signalement créé', 'Rapport anonyme de problèmes comportementaux', 'Anonyme', NULL, '2026-01-28 10:00:00'),
(4, 'Évaluation psychologique', 'Enfant évalué par un psychologue', 'Dr. James Wilson', NULL, '2026-01-30 14:00:00'),
(4, 'Cas clôturé', 'Aucun abus trouvé, services de soutien fournis', 'Équipe de gouvernance', 4, '2026-02-05 09:00:00'),
(5, 'Signalement créé', 'Changements comportementaux observés par éducateur', 'Amira Said', 7, '2026-02-12 16:45:00'),
(6, 'Signalement créé', 'Absentéisme chronique noté', 'Marie Dubois', 1, '2026-02-11 08:00:00'),
(6, 'Réunion familiale', 'Parents rencontrés avec le conseiller scolaire', 'Conseiller scolaire', NULL, '2026-02-13 13:00:00');

-- ==================== VUES POUR ANALYTICS ====================

-- Vue des statistiques globales des incidents
CREATE OR REPLACE VIEW incident_stats AS
SELECT 
    COUNT(*) as total_incidents,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
    SUM(CASE WHEN status = 'in-review' THEN 1 ELSE 0 END) as in_review_count,
    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_count,
    SUM(CASE WHEN urgency_level = 'critical' THEN 1 ELSE 0 END) as critical_count,
    SUM(CASE WHEN urgency_level = 'medium' THEN 1 ELSE 0 END) as medium_count,
    SUM(CASE WHEN urgency_level = 'low' THEN 1 ELSE 0 END) as low_count,
    ROUND(AVG(CASE WHEN status = 'closed' THEN 
        TIMESTAMPDIFF(DAY, created_at, updated_at) 
    END), 1) as avg_resolution_days
FROM incidents;

-- Vue des incidents par village
CREATE OR REPLACE VIEW incidents_by_village AS
SELECT 
    village,
    COUNT(*) as incident_count,
    SUM(CASE WHEN urgency_level = 'critical' THEN 1 ELSE 0 END) as critical_count,
    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
    SUM(CASE WHEN status = 'in-review' THEN 1 ELSE 0 END) as in_review_count,
    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_count,
    ROUND(AVG(child_age), 1) as avg_child_age
FROM incidents
GROUP BY village
ORDER BY incident_count DESC;

-- Vue des incidents par type
CREATE OR REPLACE VIEW incidents_by_type AS
SELECT 
    incident_type as type,
    COUNT(*) as incident_count,
    SUM(CASE WHEN urgency_level = 'critical' THEN 1 ELSE 0 END) as critical_count,
    ROUND(SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as resolution_rate_percent
FROM incidents
GROUP BY incident_type
ORDER BY incident_count DESC;

-- Vue des statistiques par déclarant
CREATE OR REPLACE VIEW declarant_stats AS
SELECT 
    u.id,
    u.name,
    u.village,
    COUNT(i.id) as total_reports,
    SUM(CASE WHEN i.status = 'pending' THEN 1 ELSE 0 END) as pending_reports,
    SUM(CASE WHEN i.urgency_level = 'critical' THEN 1 ELSE 0 END) as critical_reports,
    MAX(i.created_at) as last_report_date
FROM users u
LEFT JOIN incidents i ON u.id = i.declarant_id
WHERE u.role = 'declarant' AND u.is_active = TRUE
GROUP BY u.id, u.name, u.village
ORDER BY total_reports DESC;

-- Vue des incidents récents
CREATE OR REPLACE VIEW recent_incidents AS
SELECT 
    i.id,
    i.incident_id,
    i.incident_type,
    i.urgency_level,
    i.status,
    i.child_name,
    i.village,
    i.declarant_name,
    i.created_at,
    DATEDIFF(NOW(), i.created_at) as days_since_report
FROM incidents i
WHERE i.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
ORDER BY i.created_at DESC;

-- ==================== STORED PROCEDURES ====================

DELIMITER //

CREATE PROCEDURE create_incident(
    IN p_incident_id VARCHAR(50),
    IN p_incident_type VARCHAR(50),
    IN p_urgency_level VARCHAR(20),
    IN p_child_name VARCHAR(255),
    IN p_child_age INT,
    IN p_alleged_person VARCHAR(255),
    IN p_village VARCHAR(255),
    IN p_description TEXT,
    IN p_declarant_id INT,
    IN p_declarant_name VARCHAR(255),
    IN p_is_anonymous BOOLEAN
)
BEGIN
    DECLARE new_incident_id INT;
    
    INSERT INTO incidents (
        incident_id, incident_type, urgency_level, status,
        child_name, child_age, alleged_person, village,
        description, declarant_id, declarant_name, is_anonymous
    ) VALUES (
        p_incident_id, p_incident_type, p_urgency_level, 'pending',
        p_child_name, p_child_age, p_alleged_person, p_village,
        p_description, p_declarant_id, p_declarant_name, p_is_anonymous
    );
    
    SET new_incident_id = LAST_INSERT_ID();
    
    INSERT INTO timeline_events (incident_id, title, description, author, user_id)
    VALUES (
        new_incident_id,
        'Signalement créé',
        'Signalement initial soumis',
        p_declarant_name,
        p_declarant_id
    );
    
    INSERT INTO notifications (user_id, incident_id, type, title, message)
    SELECT 
        id,
        new_incident_id,
        'new_incident',
        'Nouveau signalement',
        CONCAT('Nouveau signalement ', p_incident_id, ' créé pour ', p_village)
    FROM users
    WHERE role IN ('psychologist', 'governance') AND is_active = TRUE;
    
    SELECT new_incident_id as incident_id;
END //

CREATE PROCEDURE update_incident_status(
    IN p_incident_id INT,
    IN p_new_status VARCHAR(20),
    IN p_user_id INT,
    IN p_notes TEXT
)
BEGIN
    DECLARE v_user_name VARCHAR(255);
    
    SELECT name INTO v_user_name FROM users WHERE id = p_user_id;
    
    UPDATE incidents 
    SET status = p_new_status,
        analyst_notes = CASE WHEN p_notes IS NOT NULL THEN p_notes ELSE analyst_notes END
    WHERE id = p_incident_id;
    
    INSERT INTO timeline_events (incident_id, title, description, author, user_id)
    VALUES (
        p_incident_id,
        CONCAT('Statut changé en ', p_new_status),
        COALESCE(p_notes, CONCAT('Statut mis à jour par ', v_user_name)),
        v_user_name,
        p_user_id
    );
    
    INSERT INTO notifications (user_id, incident_id, type, title, message)
    SELECT 
        declarant_id,
        p_incident_id,
        'status_update',
        'Mise à jour du statut',
        CONCAT('Le statut de votre signalement a été mis à jour en: ', p_new_status)
    FROM incidents
    WHERE id = p_incident_id AND declarant_id IS NOT NULL;
END //

DELIMITER ;

-- ==================== TRIGGERS ====================

DROP TRIGGER IF EXISTS before_incident_insert;
DROP TRIGGER IF EXISTS after_incident_update;

DELIMITER //

CREATE TRIGGER before_incident_insert
BEFORE INSERT ON incidents
FOR EACH ROW
BEGIN
    DECLARE next_num INT;
    DECLARE year_str VARCHAR(4);
    
    IF NEW.incident_id IS NULL OR NEW.incident_id = '' THEN
        SET year_str = YEAR(NOW());
        
        SELECT COALESCE(MAX(CAST(SUBSTRING(incident_id, 10) AS UNSIGNED)), 0) + 1
        INTO next_num
        FROM incidents
        WHERE incident_id LIKE CONCAT('INC-', year_str, '-%');
        
        SET NEW.incident_id = CONCAT('INC-', year_str, '-', LPAD(next_num, 3, '0'));
    END IF;
END //

CREATE TRIGGER after_incident_update
AFTER UPDATE ON incidents
FOR EACH ROW
BEGIN
    INSERT INTO activity_logs (user_id, incident_id, action, entity_type, entity_id, details)
    VALUES (
        NEW.locked_by,
        NEW.id,
        'update',
        'incident',
        NEW.id,
        JSON_OBJECT(
            'old_status', OLD.status,
            'new_status', NEW.status,
            'old_classification', OLD.classification,
            'new_classification', NEW.classification
        )
    );
END //

DELIMITER ;

-- ==================== VÉRIFICATION ====================

SELECT 'Base de données initialisée avec succès!' as Status;
SELECT '==================== RÉSUMÉ ====================' as Info;
SELECT CONCAT(COUNT(*), ' utilisateurs créés') as Utilisateurs FROM users;
SELECT CONCAT(COUNT(*), ' incidents créés') as Incidents FROM incidents;
SELECT CONCAT(COUNT(*), ' événements de timeline créés') as Timeline FROM timeline_events;
SELECT '==================== VILLAGES SOS ====================' as Info;
SELECT village, COUNT(*) as nombre_incidents FROM incidents GROUP BY village;
SELECT '==================== STATISTIQUES ====================' as Info;
SELECT * FROM incident_stats;
SELECT '======================================================' as Info;
SELECT 'Mot de passe pour tous les comptes de test: Password123!' as Info;