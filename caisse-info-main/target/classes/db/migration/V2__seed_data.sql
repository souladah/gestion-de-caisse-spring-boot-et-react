-- ==========================================
-- V2__seed_data.sql
-- Default roles, permissions, admin user
-- ==========================================

-- ROLES
INSERT INTO roles (nom_role, description) VALUES
('ADMINISTRATEUR', 'Accès complet à toutes les fonctionnalités'),
('GERANT',         'Consultation des rapports, stock et activité globale'),
('CAISSIER',       'Encaissement et clôture de caisse'),
('SERVEUR',        'Prise de commandes et gestion des tables');

-- PERMISSIONS
INSERT INTO permissions (id_role, action, ressource) VALUES
-- Administrateur : tout
(1, 'CREATE', 'UTILISATEUR'), (1, 'READ', 'UTILISATEUR'), (1, 'UPDATE', 'UTILISATEUR'), (1, 'DELETE', 'UTILISATEUR'),
(1, 'CREATE', 'PRODUIT'),     (1, 'READ', 'PRODUIT'),     (1, 'UPDATE', 'PRODUIT'),     (1, 'DELETE', 'PRODUIT'),
(1, 'CREATE', 'CATEGORIE'),   (1, 'READ', 'CATEGORIE'),   (1, 'UPDATE', 'CATEGORIE'),   (1, 'DELETE', 'CATEGORIE'),
(1, 'READ',   'STOCK'),       (1, 'UPDATE', 'STOCK'),
(1, 'CREATE', 'TABLE'),       (1, 'READ', 'TABLE'),       (1, 'UPDATE', 'TABLE'),
(1, 'READ',   'COMMANDE'),    (1, 'READ', 'VENTE'),
(1, 'READ',   'RAPPORT'),
(1, 'CREATE', 'CLOTURE'),     (1, 'READ', 'CLOTURE'),
-- Gérant
(2, 'READ', 'PRODUIT'), (2, 'READ', 'STOCK'), (2, 'READ', 'TABLE'),
(2, 'READ', 'COMMANDE'), (2, 'READ', 'VENTE'), (2, 'READ', 'RAPPORT'), (2, 'READ', 'CLOTURE'),
-- Caissier
(3, 'READ', 'COMMANDE'), (3, 'CREATE', 'VENTE'), (3, 'READ', 'VENTE'),
(3, 'CREATE', 'CLOTURE'), (3, 'READ', 'CLOTURE'), (3, 'READ', 'PRODUIT'), (3, 'READ', 'TABLE'),
-- Serveur
(4, 'CREATE', 'COMMANDE'), (4, 'READ', 'COMMANDE'), (4, 'UPDATE', 'COMMANDE'),
(4, 'READ', 'PRODUIT'), (4, 'READ', 'TABLE');

-- CATEGORIES par défaut
INSERT INTO categories (libelle, description, icon) VALUES
('Cafés',           'Café noir, express, cappuccino...',  '☕'),
('Boissons chaudes','Thé, chocolat chaud...',             '🍵'),
('Boissons froides','Eau, sodas...',                      '🥤'),
('Jus',             'Jus frais ou en bouteille',          '🍊'),
('Sandwichs',       'Sandwichs et paninis',               '🥪'),
('Plats',           'Tacos, pizza, plats chauds',         '🍽️'),
('Desserts',        'Gâteaux, viennoiseries',             '🍰'),
('Divers',          'Autres produits',                    '📦');

SET @pwd = '$2a$12$ocpSkTOQmlrQopNyx2Tzbe0vUSwZUkYGX7UqUhJPjIbHCNclomree';

-- ==========================================
-- UTILISATEURS SUPPLEMENTAIRES
-- ==========================================

INSERT INTO utilisateurs (nom, email, password_hash, id_role, code_specifique, super_admin, is_active)
VALUES
('Soulaimane', 'soulaimane@example.com', @pwd, 1, 'ADM-02', FALSE, TRUE),
('Nadia Gerante', 'nadia.gerante@example.com', @pwd, 2, 'GER-02', FALSE, TRUE),
('Omar Caissier', 'omar.caissier@example.com', @pwd, 3, 'CAI-02', FALSE, TRUE),
('Sara Serveuse', 'sara.serveuse@example.com', @pwd, 4, 'SRV-02', FALSE, TRUE),
('Hamza Serveur', 'hamza.serveur@example.com', @pwd, 4, 'SRV-03', FALSE, TRUE);
