-- User Master Tables Creation Script
-- Run this script in PostgreSQL to create user_master and user_rolemap tables

-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_master table
CREATE TABLE IF NOT EXISTS master.user_master (
    id uuid DEFAULT uuid_generate_v4() NOT NULL,
    user_name varchar(100) NULL,
    user_email varchar(100) NULL,
    oauthid varchar(100) NULL,
    gender varchar(10) NULL,
    first_name varchar(100) NULL,
    last_name varchar(100) NULL,
    profession varchar(100) NULL,
    nationality varchar(100) NULL,
    aca_qualification varchar(100) NULL,
    marital_status varchar(30) NULL,
    org_id uuid NULL,
    created_by int4 NULL,
    created_date timestamp NULL,
    modified_by int4 NULL,
    modified_date timestamp NULL,
    active varchar(1) NULL DEFAULT 'Y',
    dob date NULL,
    alt_email_id varchar(35) NULL,
    user_state varchar(15) NULL,
    user_type varchar(2) NULL DEFAULT 'S',
    CONSTRAINT user_master_pkey PRIMARY KEY (id),
    CONSTRAINT user_email UNIQUE (user_email)
);

-- Create user_rolemap table
CREATE TABLE IF NOT EXISTS master.user_rolemap (
    id uuid DEFAULT uuid_generate_v4() NOT NULL,
    user_role_id uuid NULL,
    user_id uuid NULL,
    active varchar(1) NULL DEFAULT 'Y',
    modified_by int4 NULL,
    modified_date timestamp NULL,
    created_by int4 NULL,
    created_date timestamp NULL,
    CONSTRAINT user_rolemap_pkey PRIMARY KEY (id)
);

-- Verify tables created
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'master' 
AND table_name IN ('user_master', 'user_rolemap');