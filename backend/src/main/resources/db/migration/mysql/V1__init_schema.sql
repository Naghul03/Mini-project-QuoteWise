-- QuoteWise AI — MySQL 8.0 Schema (V1)
-- All timestamps stored in UTC; converted to Asia/Kolkata (IST) on display.

CREATE TABLE roles (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(40) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(40) NOT NULL,
    company_id VARCHAR(64) NULL,
    phone_number VARCHAR(20) NULL,
    title VARCHAR(150) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    preferred_locale VARCHAR(10) NOT NULL DEFAULT 'en',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_users_email (email),
    INDEX idx_users_company (company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE customer_profiles (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL UNIQUE,
    business_name VARCHAR(180) NULL,
    city VARCHAR(100) NULL,
    state VARCHAR(100) NULL,
    pin_code VARCHAR(10) NULL,
    phone_number VARCHAR(20) NULL,
    gstin VARCHAR(20) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_cust_prof_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE service_categories (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(300) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE companies (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    tagline VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    logo_text VARCHAR(10) NOT NULL,
    logo_color VARCHAR(20) NOT NULL DEFAULT '#FF6B00',
    banner_accent VARCHAR(20) NOT NULL DEFAULT '#0A0A0A',
    business_email VARCHAR(190) NOT NULL,
    phone_number VARCHAR(20) NULL,
    website VARCHAR(255) NULL,
    state VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    pin_code VARCHAR(10) NULL,
    business_address VARCHAR(300) NULL,
    business_type VARCHAR(80) NULL,
    gstin VARCHAR(20) NULL,
    supports_remote BOOLEAN NOT NULL DEFAULT TRUE,
    year_established INT NOT NULL,
    team_size VARCHAR(40) NOT NULL,
    profile_status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    verification_status VARCHAR(30) NOT NULL DEFAULT 'UNVERIFIED',
    is_new_company BOOLEAN NOT NULL DEFAULT TRUE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    availability VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    avg_response_hours INT NOT NULL DEFAULT 4,
    min_project_budget DECIMAL(14,2) NOT NULL DEFAULT 25000.00,
    max_project_budget DECIMAL(14,2) NOT NULL DEFAULT 1500000.00,
    technologies_json TEXT NULL,
    average_rating DECIMAL(3,2) NULL,
    review_count INT NOT NULL DEFAULT 0,
    completed_deals_count INT NOT NULL DEFAULT 0,
    public_pricing_summary VARCHAR(400) NULL,
    published_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_companies_visibility (profile_status, verification_status),
    INDEX idx_companies_location (state, city),
    INDEX idx_companies_demo (is_demo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE company_members (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    role VARCHAR(40) NOT NULL,
    title VARCHAR(120) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    joined_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_cm_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    CONSTRAINT fk_cm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_cm_company_user (company_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE company_verifications (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    status VARCHAR(30) NOT NULL,
    reviewed_by VARCHAR(64) NULL,
    notes VARCHAR(500) NULL,
    reviewed_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_cv_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE company_services (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    category_id VARCHAR(64) NULL,
    name VARCHAR(180) NOT NULL,
    category VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    tags_json TEXT NULL,
    CONSTRAINT fk_cs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    INDEX idx_cs_company (company_id),
    INDEX idx_cs_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE portfolio_projects (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    name VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    technologies_json TEXT NULL,
    category VARCHAR(120) NOT NULL,
    portfolio_url VARCHAR(255) NULL,
    project_year INT NOT NULL,
    CONSTRAINT fk_pp_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pricing_rules (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL UNIQUE,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    default_hourly_rate DECIMAL(12,2) NOT NULL DEFAULT 1500.00,
    small_multiplier DECIMAL(6,3) NOT NULL DEFAULT 0.750,
    medium_multiplier DECIMAL(6,3) NOT NULL DEFAULT 1.000,
    large_multiplier DECIMAL(6,3) NOT NULL DEFAULT 1.500,
    low_risk_multiplier DECIMAL(6,3) NOT NULL DEFAULT 1.000,
    medium_risk_multiplier DECIMAL(6,3) NOT NULL DEFAULT 1.150,
    high_risk_multiplier DECIMAL(6,3) NOT NULL DEFAULT 1.300,
    max_discount_percent DECIMAL(5,2) NOT NULL DEFAULT 12.00,
    tax_percent DECIMAL(5,2) NOT NULL DEFAULT 18.00,
    tax_inclusive BOOLEAN NOT NULL DEFAULT FALSE,
    gst_registration_info VARCHAR(100) NULL,
    pricing_policy_notes TEXT NULL,
    show_public_pricing BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_pr_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pricing_catalogs (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL UNIQUE,
    active_version_id VARCHAR(64) NULL,
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_pc_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pricing_catalog_versions (
    id VARCHAR(64) PRIMARY KEY,
    catalog_id VARCHAR(64) NOT NULL,
    version_number INT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    source_file_name VARCHAR(255) NULL,
    import_summary VARCHAR(500) NULL,
    created_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    activated_at TIMESTAMP(6) NULL,
    CONSTRAINT fk_pcv_catalog FOREIGN KEY (catalog_id) REFERENCES pricing_catalogs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pricing_features (
    id VARCHAR(64) PRIMARY KEY,
    version_id VARCHAR(64) NOT NULL,
    feature_code VARCHAR(60) NOT NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    keywords_json TEXT NULL,
    aliases_json TEXT NULL,
    pricing_method VARCHAR(30) NOT NULL,
    fixed_price DECIMAL(14,2) NULL,
    base_hours DECIMAL(10,2) NULL,
    hourly_rate DECIMAL(12,2) NULL,
    complexity_multiplier DECIMAL(6,3) NULL,
    risk_multiplier DECIMAL(6,3) NULL,
    is_optional BOOLEAN NOT NULL DEFAULT FALSE,
    required BOOLEAN NOT NULL DEFAULT TRUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_pf_version FOREIGN KEY (version_id) REFERENCES pricing_catalog_versions(id) ON DELETE CASCADE,
    INDEX idx_pf_version (version_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feature_dependencies (
    id VARCHAR(64) PRIMARY KEY,
    feature_id VARCHAR(64) NOT NULL,
    depends_on_feature_name VARCHAR(200) NOT NULL,
    CONSTRAINT fk_fd_feature FOREIGN KEY (feature_id) REFERENCES pricing_features(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE dataset_uploads (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(30) NOT NULL,
    total_rows INT NOT NULL,
    valid_rows INT NOT NULL,
    error_count INT NOT NULL,
    errors_json TEXT NULL,
    status VARCHAR(30) NOT NULL,
    uploaded_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_du_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE customer_projects (
    id VARCHAR(64) PRIMARY KEY,
    customer_id VARCHAR(64) NOT NULL,
    title VARCHAR(220) NOT NULL,
    description TEXT NOT NULL,
    service_category VARCHAR(120) NOT NULL,
    objectives_json TEXT NULL,
    target_users VARCHAR(255) NULL,
    budget_min DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    budget_max DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    expected_timeline VARCHAR(120) NULL,
    platform_type VARCHAR(120) NULL,
    integrations_json TEXT NULL,
    hosting_preference VARCHAR(150) NULL,
    maintenance_needed BOOLEAN NOT NULL DEFAULT TRUE,
    security_requirements VARCHAR(300) NULL,
    core_requirements_json TEXT NULL,
    optional_requirements_json TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_proj_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_proj_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE conversations (
    id VARCHAR(64) PRIMARY KEY,
    inquiry_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    unread_by_customer INT NOT NULL DEFAULT 0,
    unread_by_company INT NOT NULL DEFAULT 0,
    scope_confirmed_by_customer BOOLEAN NOT NULL DEFAULT FALSE,
    documented_assumptions_json TEXT NULL,
    last_message_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    INDEX idx_conv_customer (customer_id),
    INDEX idx_conv_company (company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE company_inquiries (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(64) NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'NEW',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_inq_project FOREIGN KEY (project_id) REFERENCES customer_projects(id) ON DELETE CASCADE,
    CONSTRAINT fk_inq_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_inq_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    CONSTRAINT fk_inq_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    UNIQUE KEY uk_inq_proj_comp (project_id, company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE conversation_participants (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL,
    participant_id VARCHAR(64) NOT NULL,
    participant_name VARCHAR(150) NOT NULL,
    participant_type VARCHAR(30) NOT NULL,
    role_label VARCHAR(80) NOT NULL,
    CONSTRAINT fk_cp_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE messages (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL,
    sender_id VARCHAR(64) NOT NULL,
    sender_name VARCHAR(150) NOT NULL,
    sender_type VARCHAR(30) NOT NULL,
    message_type VARCHAR(30) NOT NULL DEFAULT 'TEXT',
    content TEXT NOT NULL,
    is_simulated_ai BOOLEAN NOT NULL DEFAULT FALSE,
    read_by_customer BOOLEAN NOT NULL DEFAULT FALSE,
    read_by_company BOOLEAN NOT NULL DEFAULT FALSE,
    metadata_json TEXT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_msg_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    INDEX idx_msg_conv_time (conversation_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE message_attachments (
    id VARCHAR(64) PRIMARY KEY,
    message_id VARCHAR(64) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(120) NULL,
    file_size BIGINT NULL,
    CONSTRAINT fk_ma_msg FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE project_requirements (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    feature_name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    source_message_id VARCHAR(64) NULL,
    status VARCHAR(40) NOT NULL,
    complexity VARCHAR(20) NOT NULL,
    risk VARCHAR(20) NOT NULL,
    dependencies_json TEXT NULL,
    human_corrected BOOLEAN NOT NULL DEFAULT FALSE,
    human_correction_note VARCHAR(400) NULL,
    optional_feature BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_req_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feature_matches (
    id VARCHAR(64) PRIMARY KEY,
    requirement_id VARCHAR(64) NOT NULL UNIQUE,
    catalog_feature_id VARCHAR(64) NULL,
    catalog_feature_name VARCHAR(200) NULL,
    confidence DECIMAL(4,2) NOT NULL DEFAULT 0.00,
    match_method VARCHAR(40) NOT NULL,
    needs_admin_attention BOOLEAN NOT NULL DEFAULT FALSE,
    manual_hours_override DECIMAL(10,2) NULL,
    manual_fixed_price_override DECIMAL(14,2) NULL,
    CONSTRAINT fk_fm_req FOREIGN KEY (requirement_id) REFERENCES project_requirements(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE requirement_suggestions (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL,
    feature_name VARCHAR(200) NOT NULL,
    rationale TEXT NOT NULL,
    recommended_complexity VARCHAR(20) NOT NULL,
    recommended_risk VARCHAR(20) NOT NULL,
    dependencies_json TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_rs_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE requirement_analyses (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL UNIQUE,
    scenario VARCHAR(180) NOT NULL,
    summary TEXT NOT NULL,
    completeness_score INT NOT NULL DEFAULT 0,
    checklist_json TEXT NOT NULL,
    missing_info_json TEXT NULL,
    clarification_questions_json TEXT NULL,
    ambiguities_json TEXT NULL,
    is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_ra_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pricing_rule_snapshots (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    default_hourly_rate DECIMAL(12,2) NOT NULL,
    small_multiplier DECIMAL(6,3) NOT NULL,
    medium_multiplier DECIMAL(6,3) NOT NULL,
    large_multiplier DECIMAL(6,3) NOT NULL,
    low_risk_multiplier DECIMAL(6,3) NOT NULL,
    medium_risk_multiplier DECIMAL(6,3) NOT NULL,
    high_risk_multiplier DECIMAL(6,3) NOT NULL,
    max_discount_percent DECIMAL(5,2) NOT NULL,
    tax_percent DECIMAL(5,2) NOT NULL,
    tax_inclusive BOOLEAN NOT NULL DEFAULT FALSE,
    gst_registration_info VARCHAR(100) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE estimates (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(64) NOT NULL,
    snapshot_id VARCHAR(64) NOT NULL,
    total_hours DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(14,2) NOT NULL,
    discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    tax_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    final_amount DECIMAL(14,2) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_est_snap FOREIGN KEY (snapshot_id) REFERENCES pricing_rule_snapshots(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE estimate_items (
    id VARCHAR(64) PRIMARY KEY,
    estimate_id VARCHAR(64) NOT NULL,
    requirement_id VARCHAR(64) NOT NULL,
    feature_name VARCHAR(200) NOT NULL,
    pricing_method VARCHAR(30) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    complexity VARCHAR(20) NOT NULL,
    risk VARCHAR(20) NOT NULL,
    base_hours DECIMAL(10,2) NOT NULL,
    complexity_multiplier DECIMAL(6,3) NOT NULL,
    risk_multiplier DECIMAL(6,3) NOT NULL,
    estimated_hours DECIMAL(10,2) NOT NULL,
    hourly_rate DECIMAL(12,2) NOT NULL,
    unit_price DECIMAL(14,2) NOT NULL,
    line_total DECIMAL(14,2) NOT NULL,
    optional_item BOOLEAN NOT NULL DEFAULT FALSE,
    included BOOLEAN NOT NULL DEFAULT TRUE,
    is_unknown_feature BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_ei_est FOREIGN KEY (estimate_id) REFERENCES estimates(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quotations (
    id VARCHAR(64) PRIMARY KEY,
    quotation_number VARCHAR(40) NOT NULL UNIQUE,
    inquiry_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(64) NOT NULL,
    project_title VARCHAR(220) NOT NULL,
    project_scope TEXT NOT NULL,
    current_version_id VARCHAR(64) NULL,
    status VARCHAR(40) NOT NULL,
    customer_decision_note VARCHAR(500) NULL,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_quot_company (company_id, status),
    INDEX idx_quot_customer (customer_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quotation_versions (
    id VARCHAR(64) PRIMARY KEY,
    quotation_id VARCHAR(64) NOT NULL,
    version_number INT NOT NULL,
    status VARCHAR(40) NOT NULL,
    snapshot_id VARCHAR(64) NOT NULL,
    total_hours DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(14,2) NOT NULL,
    discount_percent DECIMAL(5,2) NOT NULL,
    discount_amount DECIMAL(14,2) NOT NULL,
    tax_percent DECIMAL(5,2) NOT NULL,
    tax_amount DECIMAL(14,2) NOT NULL,
    final_amount DECIMAL(14,2) NOT NULL,
    assumptions_json TEXT NULL,
    exclusions_json TEXT NULL,
    estimated_delivery_timeline VARCHAR(150) NOT NULL,
    payment_terms VARCHAR(255) NOT NULL,
    validity_date VARCHAR(30) NOT NULL,
    maintenance_terms VARCHAR(255) NULL,
    support_terms VARCHAR(255) NULL,
    change_summary VARCHAR(400) NULL,
    created_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_qv_quot FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE,
    CONSTRAINT fk_qv_snap FOREIGN KEY (snapshot_id) REFERENCES pricing_rule_snapshots(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quotation_items (
    id VARCHAR(64) PRIMARY KEY,
    version_id VARCHAR(64) NOT NULL,
    requirement_id VARCHAR(64) NULL,
    catalog_feature_id VARCHAR(64) NULL,
    feature_name VARCHAR(200) NOT NULL,
    pricing_method VARCHAR(30) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    complexity VARCHAR(20) NOT NULL,
    risk VARCHAR(20) NOT NULL,
    base_hours DECIMAL(10,2) NOT NULL,
    complexity_multiplier DECIMAL(6,3) NOT NULL,
    risk_multiplier DECIMAL(6,3) NOT NULL,
    estimated_hours DECIMAL(10,2) NOT NULL,
    hourly_rate DECIMAL(12,2) NOT NULL,
    unit_price DECIMAL(14,2) NOT NULL,
    line_total DECIMAL(14,2) NOT NULL,
    optional_item BOOLEAN NOT NULL DEFAULT FALSE,
    included BOOLEAN NOT NULL DEFAULT TRUE,
    dependencies_json TEXT NULL,
    is_unknown_feature BOOLEAN NOT NULL DEFAULT FALSE,
    notes VARCHAR(400) NULL,
    CONSTRAINT fk_qi_ver FOREIGN KEY (version_id) REFERENCES quotation_versions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE quotation_approvals (
    id VARCHAR(64) PRIMARY KEY,
    quotation_id VARCHAR(64) NOT NULL,
    version_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    reviewer_id VARCHAR(64) NOT NULL,
    reviewer_name VARCHAR(150) NOT NULL,
    decision VARCHAR(40) NOT NULL,
    reason VARCHAR(500) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_qa_quot FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE negotiations (
    id VARCHAR(64) PRIMARY KEY,
    quotation_id VARCHAR(64) NOT NULL,
    inquiry_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_neg_quot FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE counter_offers (
    id VARCHAR(64) PRIMARY KEY,
    negotiation_id VARCHAR(64) NOT NULL,
    quotation_id VARCHAR(64) NOT NULL,
    version_id VARCHAR(64) NOT NULL,
    sender_role VARCHAR(30) NOT NULL,
    sender_id VARCHAR(64) NOT NULL,
    sender_name VARCHAR(150) NOT NULL,
    proposed_budget DECIMAL(14,2) NULL,
    requested_discount_percent DECIMAL(5,2) NULL,
    requested_timeline VARCHAR(120) NULL,
    removed_optional_ids_json TEXT NULL,
    message TEXT NOT NULL,
    ai_suggestions_json TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_co_neg FOREIGN KEY (negotiation_id) REFERENCES negotiations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE negotiation_events (
    id VARCHAR(64) PRIMARY KEY,
    negotiation_id VARCHAR(64) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    actor_id VARCHAR(64) NOT NULL,
    details VARCHAR(500) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_ne_neg FOREIGN KEY (negotiation_id) REFERENCES negotiations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE deals (
    id VARCHAR(64) PRIMARY KEY,
    quotation_id VARCHAR(64) NOT NULL UNIQUE,
    accepted_version_id VARCHAR(64) NOT NULL,
    accepted_version_number INT NOT NULL,
    inquiry_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    project_title VARCHAR(220) NOT NULL,
    agreed_amount DECIMAL(14,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    agreed_timeline VARCHAR(150) NOT NULL,
    confirmed_scope_json TEXT NULL,
    lifecycle_status VARCHAR(40) NOT NULL DEFAULT 'DEAL_CONFIRMED',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    completed_at TIMESTAMP(6) NULL,
    INDEX idx_deal_company (company_id),
    INDEX idx_deal_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE service_completions (
    id VARCHAR(64) PRIMARY KEY,
    deal_id VARCHAR(64) NOT NULL UNIQUE,
    requested_by VARCHAR(64) NULL,
    confirmed_by VARCHAR(64) NULL,
    notes VARCHAR(400) NULL,
    requested_at TIMESTAMP(6) NULL,
    confirmed_at TIMESTAMP(6) NULL,
    CONSTRAINT fk_sc_deal FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reviews (
    id VARCHAR(64) PRIMARY KEY,
    deal_id VARCHAR(64) NOT NULL UNIQUE,
    company_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    project_title VARCHAR(220) NOT NULL,
    overall_rating DECIMAL(3,2) NOT NULL,
    quality_of_work DECIMAL(3,2) NOT NULL,
    communication DECIMAL(3,2) NOT NULL,
    pricing_transparency DECIMAL(3,2) NOT NULL,
    timely_delivery DECIMAL(3,2) NOT NULL,
    customer_support DECIMAL(3,2) NOT NULL,
    comment TEXT NOT NULL,
    reported BOOLEAN NOT NULL DEFAULT FALSE,
    report_reason VARCHAR(400) NULL,
    moderation_status VARCHAR(30) NOT NULL DEFAULT 'VISIBLE',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_rev_deal FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE CASCADE,
    INDEX idx_rev_company (company_id, moderation_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE review_reports (
    id VARCHAR(64) PRIMARY KEY,
    review_id VARCHAR(64) NOT NULL,
    reported_by VARCHAR(64) NOT NULL,
    reason VARCHAR(400) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_rr_rev FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(500) NOT NULL,
    link_path VARCHAR(255) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    INDEX idx_notif_user (user_id, is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE saved_companies (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_saved_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    UNIQUE KEY uk_saved_user_company (user_id, company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(40) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NULL,
    field_name VARCHAR(80) NOT NULL,
    previous_value VARCHAR(500) NULL,
    new_value VARCHAR(500) NULL,
    modified_by VARCHAR(150) NOT NULL,
    reason VARCHAR(500) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    INDEX idx_audit_entity (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ai_classification_feedback (
    id VARCHAR(64) PRIMARY KEY,
    requirement_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    feature_name VARCHAR(200) NOT NULL,
    feature_description TEXT NULL,
    original_complexity VARCHAR(20) NOT NULL,
    corrected_complexity VARCHAR(20) NOT NULL,
    original_risk VARCHAR(20) NOT NULL,
    corrected_risk VARCHAR(20) NOT NULL,
    correction_reason VARCHAR(500) NULL,
    corrected_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    INDEX idx_aif_company (company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
