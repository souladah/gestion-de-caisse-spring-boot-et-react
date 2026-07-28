-- ==========================================
-- V1__init_schema.sql
-- POS Database - Full Schema
-- ==========================================

-- ROLES
CREATE TABLE IF NOT EXISTS roles (
    id_role     INT AUTO_INCREMENT PRIMARY KEY,
    nom_role    VARCHAR(50)  NOT NULL UNIQUE,
    description VARCHAR(255) NULL
);

-- UTILISATEURS
CREATE TABLE IF NOT EXISTS utilisateurs (
    id_user          BIGINT AUTO_INCREMENT PRIMARY KEY,
    nom              VARCHAR(100) NOT NULL,
    email            VARCHAR(150) NOT NULL UNIQUE,
    password_hash    VARCHAR(255) NOT NULL,
    id_role          INT          NOT NULL,
    code_specifique  VARCHAR(50)  NULL,
    niveau_acces     INT          NOT NULL DEFAULT 1,
    super_admin      TINYINT(1)   NOT NULL DEFAULT 0,
    is_active        TINYINT(1)   NOT NULL DEFAULT 1,
    date_creation    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login       DATETIME     NULL,
    CONSTRAINT fk_user_role FOREIGN KEY (id_role) REFERENCES roles(id_role) ON DELETE RESTRICT
);

-- PERMISSIONS
CREATE TABLE IF NOT EXISTS permissions (
    id_perm   INT AUTO_INCREMENT PRIMARY KEY,
    id_role   INT          NOT NULL,
    action    VARCHAR(100) NOT NULL,
    ressource VARCHAR(100) NOT NULL,
    CONSTRAINT fk_perm_role FOREIGN KEY (id_role) REFERENCES roles(id_role) ON DELETE CASCADE
);

-- CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id_categorie INT AUTO_INCREMENT PRIMARY KEY,
    libelle      VARCHAR(100) NOT NULL UNIQUE,
    description  VARCHAR(500) NULL,
    icon         VARCHAR(100) NULL
);

-- PRODUITS
CREATE TABLE IF NOT EXISTS produits (
    id_produit   BIGINT AUTO_INCREMENT PRIMARY KEY,
    nom          VARCHAR(200)   NOT NULL,
    id_categorie INT            NULL,
    prix_ht      DECIMAL(10,2)  NOT NULL,
    taux_tva     DECIMAL(5,2)   NOT NULL DEFAULT 20.00,
    stock        INT            NOT NULL DEFAULT 0,
    seuil_alerte INT            NOT NULL DEFAULT 5,
    code_barre   VARCHAR(50)    NULL UNIQUE,
    description  TEXT           NULL,
    statut       VARCHAR(10)    NOT NULL DEFAULT 'ACTIF',
    date_creation DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_produit_categorie FOREIGN KEY (id_categorie) REFERENCES categories(id_categorie) ON DELETE RESTRICT
);

-- TABLES_RESTAURANT
CREATE TABLE IF NOT EXISTS tables_restaurant (
    id_table  INT AUTO_INCREMENT PRIMARY KEY,
    numero    INT         NOT NULL UNIQUE,
    nb_places INT         NOT NULL DEFAULT 4,
    etat      VARCHAR(15) NOT NULL DEFAULT 'LIBRE'
);

-- COMMANDES
CREATE TABLE IF NOT EXISTS commandes (
    id_commande    BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero         VARCHAR(20)    NOT NULL UNIQUE,
    id_table       INT            NULL,
    id_serveur     BIGINT         NOT NULL,
    date_heure     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    montant_total  DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
    etat           VARCHAR(15)    NOT NULL DEFAULT 'EN_ATTENTE',
    type_commande  VARCHAR(15)    NOT NULL DEFAULT 'SUR_PLACE',
    notes          VARCHAR(500)   NULL,
    CONSTRAINT fk_commande_table   FOREIGN KEY (id_table)   REFERENCES tables_restaurant(id_table)   ON DELETE RESTRICT,
    CONSTRAINT fk_commande_serveur FOREIGN KEY (id_serveur) REFERENCES utilisateurs(id_user) ON DELETE RESTRICT
);

-- LIGNES_COMMANDE
CREATE TABLE IF NOT EXISTS lignes_commande (
    id_ligne      BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_commande   BIGINT        NOT NULL,
    id_produit    BIGINT        NOT NULL,
    quantite      INT           NOT NULL,
    prix_unitaire DECIMAL(10,2) NOT NULL,
    commentaire   VARCHAR(255)  NULL,
    CONSTRAINT chk_quantite_cmd CHECK (quantite > 0),
    CONSTRAINT fk_ligne_commande FOREIGN KEY (id_commande) REFERENCES commandes(id_commande) ON DELETE CASCADE,
    CONSTRAINT fk_ligne_produit  FOREIGN KEY (id_produit)  REFERENCES produits(id_produit)   ON DELETE RESTRICT
);

-- VENTES
CREATE TABLE IF NOT EXISTS ventes (
    id_vente        BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_commande     BIGINT        NOT NULL UNIQUE,
    id_caissier     BIGINT        NOT NULL,
    date_heure      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    mode_paiement   VARCHAR(15)   NOT NULL,
    montant_total   DECIMAL(12,2) NOT NULL,
    montant_donne   DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    montant_rendu   DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    etat            VARCHAR(10)   NOT NULL DEFAULT 'PAYEE',
    CONSTRAINT fk_vente_commande FOREIGN KEY (id_commande) REFERENCES commandes(id_commande) ON DELETE RESTRICT,
    CONSTRAINT fk_vente_caissier FOREIGN KEY (id_caissier) REFERENCES utilisateurs(id_user)  ON DELETE RESTRICT
);

-- LIGNES_VENTE
CREATE TABLE IF NOT EXISTS lignes_vente (
    id_ligne      BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_vente      BIGINT        NOT NULL,
    id_produit    BIGINT        NOT NULL,
    quantite      INT           NOT NULL,
    prix_unitaire DECIMAL(10,2) NOT NULL,
    total_ligne   DECIMAL(12,2) NOT NULL,
    CONSTRAINT fk_lgvente_vente   FOREIGN KEY (id_vente)   REFERENCES ventes(id_vente)     ON DELETE CASCADE,
    CONSTRAINT fk_lgvente_produit FOREIGN KEY (id_produit) REFERENCES produits(id_produit) ON DELETE RESTRICT
);

-- MOUVEMENTS_STOCK
CREATE TABLE IF NOT EXISTS mouvements_stock (
    id_mvt     BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_produit BIGINT       NOT NULL,
    type_mvt   VARCHAR(15)  NOT NULL,
    quantite   INT          NOT NULL,
    motif      VARCHAR(255) NULL,
    id_user    BIGINT       NULL,
    date_mvt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ref_type   VARCHAR(20)  NULL,
    ref_id     BIGINT       NULL,
    CONSTRAINT fk_mvt_produit FOREIGN KEY (id_produit) REFERENCES produits(id_produit)  ON DELETE CASCADE,
    CONSTRAINT fk_mvt_user    FOREIGN KEY (id_user)    REFERENCES utilisateurs(id_user) ON DELETE RESTRICT
);

-- TICKETS
CREATE TABLE IF NOT EXISTS tickets (
    id_ticket       BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_vente        BIGINT        NOT NULL UNIQUE,
    contenu_html    LONGTEXT      NOT NULL,
    format          VARCHAR(10)   NOT NULL DEFAULT 'THERMIQUE',
    date_impression DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    nb_impressions  INT           NOT NULL DEFAULT 1,
    CONSTRAINT fk_ticket_vente FOREIGN KEY (id_vente) REFERENCES ventes(id_vente) ON DELETE CASCADE
);

-- CLOTURES_CAISSE
CREATE TABLE IF NOT EXISTS clotures_caisse (
    id_cloture     BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_caissier    BIGINT        NOT NULL,
    date_cloture   DATE          NOT NULL DEFAULT (CURRENT_DATE),
    total_systeme  DECIMAL(12,2) NOT NULL,
    montant_reel   DECIMAL(12,2) NOT NULL,
    difference     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    commentaire    VARCHAR(500)  NULL,
    statut         VARCHAR(10)   NOT NULL DEFAULT 'EN_COURS',
    CONSTRAINT fk_cloture_caissier FOREIGN KEY (id_caissier) REFERENCES utilisateurs(id_user) ON DELETE RESTRICT
);

-- RAPPORTS
CREATE TABLE IF NOT EXISTS rapports (
    id_rapport     BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_gerant      BIGINT        NOT NULL,
    date_debut     DATE          NOT NULL,
    date_fin       DATE          NOT NULL,
    type_rapport   VARCHAR(20)   NOT NULL,
    nb_commandes   INT           NOT NULL DEFAULT 0,
    ca_total       DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    contenu        LONGTEXT      NULL,
    date_creation  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rapport_gerant FOREIGN KEY (id_gerant) REFERENCES utilisateurs(id_user) ON DELETE RESTRICT
);

-- ==========================================
-- INDEXES
-- ==========================================
CREATE INDEX ix_produits_categorie  ON produits(id_categorie);
CREATE INDEX ix_produits_barcode    ON produits(code_barre);
CREATE INDEX ix_commandes_date      ON commandes(date_heure DESC);
CREATE INDEX ix_commandes_etat      ON commandes(etat, date_heure);
CREATE INDEX ix_commandes_table     ON commandes(id_table);
CREATE INDEX ix_ventes_date         ON ventes(date_heure DESC);
CREATE INDEX ix_lignes_vente        ON lignes_vente(id_vente);
CREATE INDEX ix_mvt_produit         ON mouvements_stock(id_produit, date_mvt);
CREATE INDEX ix_clotures_date       ON clotures_caisse(date_cloture DESC);
CREATE INDEX ix_tickets_vente       ON tickets(id_vente);
