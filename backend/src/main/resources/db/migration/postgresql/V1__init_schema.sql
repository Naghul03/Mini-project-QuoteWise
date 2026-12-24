-- QuoteWise AI — PostgreSQL 16 Schema (V1)
-- All timestamps stored in UTC; converted to Asia/Kolkata (IST) on display.

CREATE TABLE roles (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(40) NOT NULL,
    company_id VARCHAR(64),
    phone_number VARCHAR(20),
    title VARCHAR(150),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    preferred_locale VARCHAR(10) NOT NULL DEFAULT 'en',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_company ON users(company_id);

CREATE TABLE customer_profiles (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(180),
    city VARCHAR(100),
    state VARCHAR(100),
    pin_code VARCHAR(10),
    phone_number VARCHAR(20),
    gstin VARCHAR(20),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE service_categories (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(300)
);

CREATE TABLE companies (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    tagline VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    logo_text VARCHAR(10) NOT NULL,
    logo_color VARCHAR(20) NOT NULL DEFAULT '#FF6B00',
    banner_accent VARCHAR(20) NOT NULL DEFAULT '#0A0A0A',
    business_email VARCHAR(190) NOT NULL,
    phone_number VARCHAR(20),
    website VARCHAR(255),
    state VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    pin_code VARCHAR(10),
    business_address VARCHAR(300),
    business_type VARCHAR(80),
    gstin VARCHAR(20),
    supports_remote BOOLEAN NOT NULL DEFAULT TRUE,
    year_established INT NOT NULL,
    team_size VARCHAR(40) NOT NULL,
    profile_status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
    verification_status VARCHAR(30) NOT NULL DEFAULT 'UNVERIFIED',
    is_new_company BOOLEAN NOT NULL DEFAULT TRUE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    availability VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    avg_response_hours INT NOT NULL DEFAULT 4,
    min_project_budget NUMERIC(14,2) NOT NULL DEFAULT 25000.00,
    max_project_budget NUMERIC(14,2) NOT NULL DEFAULT 1500000.00,
    technologies_json TEXT,
    average_rating NUMERIC(3,2),
    review_count INT NOT NULL DEFAULT 0,
    completed_deals_count INT NOT NULL DEFAULT 0,
    public_pricing_summary VARCHAR(400),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_companies_visibility ON companies(profile_status, verification_status);
CREATE INDEX idx_companies_location ON companies(state, city);

CREATE TABLE company_members (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(40) NOT NULL,
    title VARCHAR(120) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (company_id, user_id)
);

CREATE TABLE company_verifications (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL,
    reviewed_by VARCHAR(64),
    notes VARCHAR(500),
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE company_services (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    category_id VARCHAR(64),
    name VARCHAR(180) NOT NULL,
    category VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    tags_json TEXT
);
CREATE INDEX idx_cs_company ON company_services(company_id);

CREATE TABLE portfolio_projects (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    technologies_json TEXT,
    category VARCHAR(120) NOT NULL,
    portfolio_url VARCHAR(255),
    project_year INT NOT NULL
);

CREATE TABLE pricing_rules (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL UNIQUE REFERENCES companies(id) ON DELETE CASCADE,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    default_hourly_rate NUMERIC(12,2) NOT NULL DEFAULT 1500.00,
    small_multiplier NUMERIC(6,3) NOT NULL DEFAULT 0.750,
    medium_multiplier NUMERIC(6,3) NOT NULL DEFAULT 1.000,
    large_multiplier NUMERIC(6,3) NOT NULL DEFAULT 1.500,
    low_risk_multiplier NUMERIC(6,3) NOT NULL DEFAULT 1.000,
    medium_risk_multiplier NUMERIC(6,3) NOT NULL DEFAULT 1.150,
    high_risk_multiplier NUMERIC(6,3) NOT NULL DEFAULT 1.300,
    max_discount_percent NUMERIC(5,2) NOT NULL DEFAULT 12.00,
    tax_percent NUMERIC(5,2) NOT NULL DEFAULT 18.00,
    tax_inclusive BOOLEAN NOT NULL DEFAULT FALSE,
    gst_registration_info VARCHAR(100),
    pricing_policy_notes TEXT,
    show_public_pricing BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pricing_catalogs (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL UNIQUE REFERENCES companies(id) ON DELETE CASCADE,
    active_version_id VARCHAR(64),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pricing_catalog_versions (
    id VARCHAR(64) PRIMARY KEY,
    catalog_id VARCHAR(64) NOT NULL REFERENCES pricing_catalogs(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    source_file_name VARCHAR(255),
    import_summary VARCHAR(500),
    created_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    activated_at TIMESTAMPTZ
);

CREATE TABLE pricing_features (
    id VARCHAR(64) PRIMARY KEY,
    version_id VARCHAR(64) NOT NULL REFERENCES pricing_catalog_versions(id) ON DELETE CASCADE,
    feature_code VARCHAR(60) NOT NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    keywords_json TEXT,
    aliases_json TEXT,
    pricing_method VARCHAR(30) NOT NULL,
    fixed_price NUMERIC(14,2),
    base_hours NUMERIC(10,2),
    hourly_rate NUMERIC(12,2),
    complexity_multiplier NUMERIC(6,3),
    risk_multiplier NUMERIC(6,3),
    is_optional BOOLEAN NOT NULL DEFAULT FALSE,
    required BOOLEAN NOT NULL DEFAULT TRUE,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE feature_dependencies (
    id VARCHAR(64) PRIMARY KEY,
    feature_id VARCHAR(64) NOT NULL REFERENCES pricing_features(id) ON DELETE CASCADE,
    depends_on_feature_name VARCHAR(200) NOT NULL
);

CREATE TABLE dataset_uploads (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(30) NOT NULL,
    total_rows INT NOT NULL,
    valid_rows INT NOT NULL,
    error_count INT NOT NULL,
    errors_json TEXT,
    status VARCHAR(30) NOT NULL,
    uploaded_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE customer_projects (
    id VARCHAR(64) PRIMARY KEY,
    customer_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(220) NOT NULL,
    description TEXT NOT NULL,
    service_category VARCHAR(120) NOT NULL,
    objectives_json TEXT,
    target_users VARCHAR(255),
    budget_min NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    budget_max NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    expected_timeline VARCHAR(120),
    platform_type VARCHAR(120),
    integrations_json TEXT,
    hosting_preference VARCHAR(150),
    maintenance_needed BOOLEAN NOT NULL DEFAULT TRUE,
    security_requirements VARCHAR(300),
    core_requirements_json TEXT,
    optional_requirements_json TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
    documented_assumptions_json TEXT,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE company_inquiries (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) NOT NULL REFERENCES customer_projects(id) ON DELETE CASCADE,
    customer_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id VARCHAR(64) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    status VARCHAR(40) NOT NULL DEFAULT 'NEW',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (project_id, company_id)
);

CREATE TABLE conversation_participants (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    participant_id VARCHAR(64) NOT NULL,
    participant_name VARCHAR(150) NOT NULL,
    participant_type VARCHAR(30) NOT NULL,
    role_label VARCHAR(80) NOT NULL
);

CREATE TABLE messages (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id VARCHAR(64) NOT NULL,
    sender_name VARCHAR(150) NOT NULL,
    sender_type VARCHAR(30) NOT NULL,
    message_type VARCHAR(30) NOT NULL DEFAULT 'TEXT',
    content TEXT NOT NULL,
    is_simulated_ai BOOLEAN NOT NULL DEFAULT FALSE,
    read_by_customer BOOLEAN NOT NULL DEFAULT FALSE,
    read_by_company BOOLEAN NOT NULL DEFAULT FALSE,
    metadata_json TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE message_attachments (
    id VARCHAR(64) PRIMARY KEY,
    message_id VARCHAR(64) NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(120),
    file_size BIGINT
);

CREATE TABLE project_requirements (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    project_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    feature_name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    source_message_id VARCHAR(64),
    status VARCHAR(40) NOT NULL,
    complexity VARCHAR(20) NOT NULL,
    risk VARCHAR(20) NOT NULL,
    dependencies_json TEXT,
    human_corrected BOOLEAN NOT NULL DEFAULT FALSE,
    human_correction_note VARCHAR(400),
    optional_feature BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE feature_matches (
    id VARCHAR(64) PRIMARY KEY,
    requirement_id VARCHAR(64) NOT NULL UNIQUE REFERENCES project_requirements(id) ON DELETE CASCADE,
    catalog_feature_id VARCHAR(64),
    catalog_feature_name VARCHAR(200),
    confidence NUMERIC(4,2) NOT NULL DEFAULT 0.00,
    match_method VARCHAR(40) NOT NULL,
    needs_admin_attention BOOLEAN NOT NULL DEFAULT FALSE,
    manual_hours_override NUMERIC(10,2),
    manual_fixed_price_override NUMERIC(14,2)
);

CREATE TABLE requirement_suggestions (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    feature_name VARCHAR(200) NOT NULL,
    rationale TEXT NOT NULL,
    recommended_complexity VARCHAR(20) NOT NULL,
    recommended_risk VARCHAR(20) NOT NULL,
    dependencies_json TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE requirement_analyses (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL UNIQUE REFERENCES conversations(id) ON DELETE CASCADE,
    scenario VARCHAR(180) NOT NULL,
    summary TEXT NOT NULL,
    completeness_score INT NOT NULL DEFAULT 0,
    checklist_json TEXT NOT NULL,
    missing_info_json TEXT,
    clarification_questions_json TEXT,
    ambiguities_json TEXT,
    is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pricing_rule_snapshots (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    default_hourly_rate NUMERIC(12,2) NOT NULL,
    small_multiplier NUMERIC(6,3) NOT NULL,
    medium_multiplier NUMERIC(6,3) NOT NULL,
    large_multiplier NUMERIC(6,3) NOT NULL,
    low_risk_multiplier NUMERIC(6,3) NOT NULL,
    medium_risk_multiplier NUMERIC(6,3) NOT NULL,
    high_risk_multiplier NUMERIC(6,3) NOT NULL,
    max_discount_percent NUMERIC(5,2) NOT NULL,
    tax_percent NUMERIC(5,2) NOT NULL,
    tax_inclusive BOOLEAN NOT NULL DEFAULT FALSE,
    gst_registration_info VARCHAR(100)
);

CREATE TABLE estimates (
    id VARCHAR(64) PRIMARY KEY,
    company_id VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(64) NOT NULL,
    snapshot_id VARCHAR(64) NOT NULL REFERENCES pricing_rule_snapshots(id),
    total_hours NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(14,2) NOT NULL,
    discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    tax_percent NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0.00,
    final_amount NUMERIC(14,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE estimate_items (
    id VARCHAR(64) PRIMARY KEY,
    estimate_id VARCHAR(64) NOT NULL REFERENCES estimates(id) ON DELETE CASCADE,
    requirement_id VARCHAR(64) NOT NULL,
    feature_name VARCHAR(200) NOT NULL,
    pricing_method VARCHAR(30) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    complexity VARCHAR(20) NOT NULL,
    risk VARCHAR(20) NOT NULL,
    base_hours NUMERIC(10,2) NOT NULL,
    complexity_multiplier NUMERIC(6,3) NOT NULL,
    risk_multiplier NUMERIC(6,3) NOT NULL,
    estimated_hours NUMERIC(10,2) NOT NULL,
    hourly_rate NUMERIC(12,2) NOT NULL,
    unit_price NUMERIC(14,2) NOT NULL,
    line_total NUMERIC(14,2) NOT NULL,
    optional_item BOOLEAN NOT NULL DEFAULT FALSE,
    included BOOLEAN NOT NULL DEFAULT TRUE,
    is_unknown_feature BOOLEAN NOT NULL DEFAULT FALSE
);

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
    current_version_id VARCHAR(64),
    status VARCHAR(40) NOT NULL,
    customer_decision_note VARCHAR(500),
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE quotation_versions (
    id VARCHAR(64) PRIMARY KEY,
    quotation_id VARCHAR(64) NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    status VARCHAR(40) NOT NULL,
    snapshot_id VARCHAR(64) NOT NULL REFERENCES pricing_rule_snapshots(id),
    total_hours NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(14,2) NOT NULL,
    discount_percent NUMERIC(5,2) NOT NULL,
    discount_amount NUMERIC(14,2) NOT NULL,
    tax_percent NUMERIC(5,2) NOT NULL,
    tax_amount NUMERIC(14,2) NOT NULL,
    final_amount NUMERIC(14,2) NOT NULL,
    assumptions_json TEXT,
    exclusions_json TEXT,
    estimated_delivery_timeline VARCHAR(150) NOT NULL,
    payment_terms VARCHAR(255) NOT NULL,
    validity_date VARCHAR(30) NOT NULL,
    maintenance_terms VARCHAR(255),
    support_terms VARCHAR(255),
    change_summary VARCHAR(400),
    created_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE quotation_items (
    id VARCHAR(64) PRIMARY KEY,
    version_id VARCHAR(64) NOT NULL REFERENCES quotation_versions(id) ON DELETE CASCADE,
    requirement_id VARCHAR(64),
    catalog_feature_id VARCHAR(64),
    feature_name VARCHAR(200) NOT NULL,
    pricing_method VARCHAR(30) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    complexity VARCHAR(20) NOT NULL,
    risk VARCHAR(20) NOT NULL,
    base_hours NUMERIC(10,2) NOT NULL,
    complexity_multiplier NUMERIC(6,3) NOT NULL,
    risk_multiplier NUMERIC(6,3) NOT NULL,
    estimated_hours NUMERIC(10,2) NOT NULL,
    hourly_rate NUMERIC(12,2) NOT NULL,
    unit_price NUMERIC(14,2) NOT NULL,
    line_total NUMERIC(14,2) NOT NULL,
    optional_item BOOLEAN NOT NULL DEFAULT FALSE,
    included BOOLEAN NOT NULL DEFAULT TRUE,
    dependencies_json TEXT,
    is_unknown_feature BOOLEAN NOT NULL DEFAULT FALSE,
    notes VARCHAR(400)
);

CREATE TABLE quotation_approvals (
    id VARCHAR(64) PRIMARY KEY,
    quotation_id VARCHAR(64) NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    version_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    reviewer_id VARCHAR(64) NOT NULL,
    reviewer_name VARCHAR(150) NOT NULL,
    decision VARCHAR(40) NOT NULL,
    reason VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE negotiations (
    id VARCHAR(64) PRIMARY KEY,
    quotation_id VARCHAR(64) NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    inquiry_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE counter_offers (
    id VARCHAR(64) PRIMARY KEY,
    negotiation_id VARCHAR(64) NOT NULL REFERENCES negotiations(id) ON DELETE CASCADE,
    quotation_id VARCHAR(64) NOT NULL,
    version_id VARCHAR(64) NOT NULL,
    sender_role VARCHAR(30) NOT NULL,
    sender_id VARCHAR(64) NOT NULL,
    sender_name VARCHAR(150) NOT NULL,
    proposed_budget NUMERIC(14,2),
    requested_discount_percent NUMERIC(5,2),
    requested_timeline VARCHAR(120),
    removed_optional_ids_json TEXT,
    message TEXT NOT NULL,
    ai_suggestions_json TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE negotiation_events (
    id VARCHAR(64) PRIMARY KEY,
    negotiation_id VARCHAR(64) NOT NULL REFERENCES negotiations(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    actor_id VARCHAR(64) NOT NULL,
    details VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
    agreed_amount NUMERIC(14,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    agreed_timeline VARCHAR(150) NOT NULL,
    confirmed_scope_json TEXT,
    lifecycle_status VARCHAR(40) NOT NULL DEFAULT 'DEAL_CONFIRMED',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE TABLE service_completions (
    id VARCHAR(64) PRIMARY KEY,
    deal_id VARCHAR(64) NOT NULL UNIQUE REFERENCES deals(id) ON DELETE CASCADE,
    requested_by VARCHAR(64),
    confirmed_by VARCHAR(64),
    notes VARCHAR(400),
    requested_at TIMESTAMPTZ,
    confirmed_at TIMESTAMPTZ
);

CREATE TABLE reviews (
    id VARCHAR(64) PRIMARY KEY,
    deal_id VARCHAR(64) NOT NULL UNIQUE REFERENCES deals(id) ON DELETE CASCADE,
    company_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(64) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    project_title VARCHAR(220) NOT NULL,
    overall_rating NUMERIC(3,2) NOT NULL,
    quality_of_work NUMERIC(3,2) NOT NULL,
    communication NUMERIC(3,2) NOT NULL,
    pricing_transparency NUMERIC(3,2) NOT NULL,
    timely_delivery NUMERIC(3,2) NOT NULL,
    customer_support NUMERIC(3,2) NOT NULL,
    comment TEXT NOT NULL,
    reported BOOLEAN NOT NULL DEFAULT FALSE,
    report_reason VARCHAR(400),
    moderation_status VARCHAR(30) NOT NULL DEFAULT 'VISIBLE',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE review_reports (
    id VARCHAR(64) PRIMARY KEY,
    review_id VARCHAR(64) NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    reported_by VARCHAR(64) NOT NULL,
    reason VARCHAR(400) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(500) NOT NULL,
    link_path VARCHAR(255) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE saved_companies (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id VARCHAR(64) NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, company_id)
);

CREATE TABLE audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(40) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64),
    field_name VARCHAR(80) NOT NULL,
    previous_value VARCHAR(500),
    new_value VARCHAR(500),
    modified_by VARCHAR(150) NOT NULL,
    reason VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ai_classification_feedback (
    id VARCHAR(64) PRIMARY KEY,
    requirement_id VARCHAR(64) NOT NULL,
    company_id VARCHAR(64) NOT NULL,
    feature_name VARCHAR(200) NOT NULL,
    feature_description TEXT,
    original_complexity VARCHAR(20) NOT NULL,
    corrected_complexity VARCHAR(20) NOT NULL,
    original_risk VARCHAR(20) NOT NULL,
    corrected_risk VARCHAR(20) NOT NULL,
    correction_reason VARCHAR(500),
    corrected_by VARCHAR(150) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
