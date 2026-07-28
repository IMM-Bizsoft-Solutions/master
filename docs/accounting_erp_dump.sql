--
-- PostgreSQL database dump
--

\restrict fjDWKnt9SNb5tM3XNs5pqPEIwXutW7UQnNrYTsyfOpI2KLbDmOpOYieA04Xob9P

-- Dumped from database version 16.14 (Homebrew)
-- Dumped by pg_dump version 16.14 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY master.voucher_detail DROP CONSTRAINT IF EXISTS voucher_detail_voucher_id_fkey;
ALTER TABLE IF EXISTS ONLY master.voucher_detail DROP CONSTRAINT IF EXISTS voucher_detail_ledger_id_fkey;
ALTER TABLE IF EXISTS ONLY master.party DROP CONSTRAINT IF EXISTS party_ledger_id_fkey;
ALTER TABLE IF EXISTS ONLY master.ledger DROP CONSTRAINT IF EXISTS ledger_ledger_group_id_fkey;
ALTER TABLE IF EXISTS ONLY master.bank_account DROP CONSTRAINT IF EXISTS bank_account_ledger_id_fkey;
DROP INDEX IF EXISTS master.ix_master_user_role_role_code;
DROP INDEX IF EXISTS master.ix_master_product_item_item_name;
DROP INDEX IF EXISTS master.ix_master_product_item_item_code;
DROP INDEX IF EXISTS master.ix_master_product_item_id;
DROP INDEX IF EXISTS master.ix_master_party_gstin;
DROP INDEX IF EXISTS master.ix_master_ledger_name;
DROP INDEX IF EXISTS master.ix_master_ledger_gstin;
DROP INDEX IF EXISTS master.ix_master_ledger_group_name;
DROP INDEX IF EXISTS master.ix_master_hsn_code_code;
DROP INDEX IF EXISTS master.ix_master_custom_field_value_record_id;
DROP INDEX IF EXISTS master.ix_master_custom_field_value_field_id;
DROP INDEX IF EXISTS master.ix_master_cost_center_name;
DROP INDEX IF EXISTS master.ix_master_audit_log_entity_id;
DROP INDEX IF EXISTS master.ix_master_audit_log_entity;
DROP INDEX IF EXISTS master.ix_master_app_module_module_code;
DROP INDEX IF EXISTS master.ix_master_app_features_feature_code;
ALTER TABLE IF EXISTS ONLY master.voucher_sequence DROP CONSTRAINT IF EXISTS voucher_sequence_voucher_type_key;
ALTER TABLE IF EXISTS ONLY master.voucher_sequence DROP CONSTRAINT IF EXISTS voucher_sequence_pkey;
ALTER TABLE IF EXISTS ONLY master.voucher_header DROP CONSTRAINT IF EXISTS voucher_header_pkey;
ALTER TABLE IF EXISTS ONLY master.voucher_detail DROP CONSTRAINT IF EXISTS voucher_detail_pkey;
ALTER TABLE IF EXISTS ONLY master.user_rolemap DROP CONSTRAINT IF EXISTS user_rolemap_pkey;
ALTER TABLE IF EXISTS ONLY master.user_role DROP CONSTRAINT IF EXISTS user_role_pkey;
ALTER TABLE IF EXISTS ONLY master.user_master DROP CONSTRAINT IF EXISTS user_master_user_email_key;
ALTER TABLE IF EXISTS ONLY master.user_master DROP CONSTRAINT IF EXISTS user_master_pkey;
ALTER TABLE IF EXISTS ONLY master.user_login_audit DROP CONSTRAINT IF EXISTS user_login_audit_pkey;
ALTER TABLE IF EXISTS ONLY master.user_attr DROP CONSTRAINT IF EXISTS user_attr_pkey;
ALTER TABLE IF EXISTS ONLY master.unit_master DROP CONSTRAINT IF EXISTS unit_master_pkey;
ALTER TABLE IF EXISTS ONLY master.system_setting DROP CONSTRAINT IF EXISTS system_setting_pkey;
ALTER TABLE IF EXISTS ONLY master.product_item DROP CONSTRAINT IF EXISTS product_item_pkey;
ALTER TABLE IF EXISTS ONLY master.party DROP CONSTRAINT IF EXISTS party_pkey;
ALTER TABLE IF EXISTS ONLY master.lov DROP CONSTRAINT IF EXISTS lov_pkey;
ALTER TABLE IF EXISTS ONLY master.ledger DROP CONSTRAINT IF EXISTS ledger_pkey;
ALTER TABLE IF EXISTS ONLY master.ledger_group DROP CONSTRAINT IF EXISTS ledger_group_pkey;
ALTER TABLE IF EXISTS ONLY master.hsn_code DROP CONSTRAINT IF EXISTS hsn_code_pkey;
ALTER TABLE IF EXISTS ONLY master.gst_rate DROP CONSTRAINT IF EXISTS gst_rate_pkey;
ALTER TABLE IF EXISTS ONLY master.customer_signup DROP CONSTRAINT IF EXISTS customer_signup_pkey;
ALTER TABLE IF EXISTS ONLY master.custom_field_value DROP CONSTRAINT IF EXISTS custom_field_value_pkey;
ALTER TABLE IF EXISTS ONLY master.custom_field_definition DROP CONSTRAINT IF EXISTS custom_field_definition_pkey;
ALTER TABLE IF EXISTS ONLY master.cost_center DROP CONSTRAINT IF EXISTS cost_center_pkey;
ALTER TABLE IF EXISTS ONLY master.company DROP CONSTRAINT IF EXISTS company_pkey;
ALTER TABLE IF EXISTS ONLY master.bank_account DROP CONSTRAINT IF EXISTS bank_account_pkey;
ALTER TABLE IF EXISTS ONLY master.audit_log DROP CONSTRAINT IF EXISTS audit_log_pkey;
ALTER TABLE IF EXISTS ONLY master.app_module DROP CONSTRAINT IF EXISTS app_module_pkey;
ALTER TABLE IF EXISTS ONLY master.app_features DROP CONSTRAINT IF EXISTS app_features_pkey;
ALTER TABLE IF EXISTS ONLY master.app_feature_rolemap DROP CONSTRAINT IF EXISTS app_feature_rolemap_pkey;
ALTER TABLE IF EXISTS master.product_item ALTER COLUMN id DROP DEFAULT;
DROP TABLE IF EXISTS master.voucher_sequence;
DROP TABLE IF EXISTS master.voucher_header;
DROP TABLE IF EXISTS master.voucher_detail;
DROP TABLE IF EXISTS master.user_rolemap;
DROP TABLE IF EXISTS master.user_role;
DROP TABLE IF EXISTS master.user_master;
DROP TABLE IF EXISTS master.user_login_audit;
DROP TABLE IF EXISTS master.user_attr;
DROP TABLE IF EXISTS master.unit_master;
DROP TABLE IF EXISTS master.system_setting;
DROP SEQUENCE IF EXISTS master.product_item_id_seq;
DROP TABLE IF EXISTS master.product_item;
DROP TABLE IF EXISTS master.party;
DROP TABLE IF EXISTS master.lov;
DROP TABLE IF EXISTS master.ledger_group;
DROP TABLE IF EXISTS master.ledger;
DROP TABLE IF EXISTS master.hsn_code;
DROP TABLE IF EXISTS master.gst_rate;
DROP TABLE IF EXISTS master.customer_signup;
DROP TABLE IF EXISTS master.custom_field_value;
DROP TABLE IF EXISTS master.custom_field_definition;
DROP TABLE IF EXISTS master.cost_center;
DROP TABLE IF EXISTS master.company;
DROP TABLE IF EXISTS master.bank_account;
DROP TABLE IF EXISTS master.audit_log;
DROP TABLE IF EXISTS master.app_module;
DROP TABLE IF EXISTS master.app_features;
DROP TABLE IF EXISTS master.app_feature_rolemap;
DROP SCHEMA IF EXISTS master;
--
-- Name: master; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA master;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: app_feature_rolemap; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.app_feature_rolemap (
    id uuid NOT NULL,
    app_feature_id uuid,
    user_role_id uuid,
    allow_write character varying(1),
    allow_delete character varying(1),
    active character varying(1),
    created_date timestamp with time zone DEFAULT now(),
    modified_date timestamp with time zone DEFAULT now()
);


--
-- Name: app_features; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.app_features (
    id uuid NOT NULL,
    feature_name character varying(100) NOT NULL,
    feature_url character varying(255),
    feature_code character varying(50) NOT NULL,
    active character varying(1),
    app_module_id uuid,
    key_type character varying(1),
    created_time timestamp with time zone DEFAULT now(),
    updated_time timestamp with time zone DEFAULT now()
);


--
-- Name: app_module; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.app_module (
    id uuid NOT NULL,
    module_name character varying(100) NOT NULL,
    module_code character varying(50) NOT NULL,
    active character varying(1),
    module_dis_order integer,
    created_time timestamp with time zone DEFAULT now(),
    updated_time timestamp with time zone DEFAULT now()
);


--
-- Name: audit_log; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.audit_log (
    id uuid NOT NULL,
    entity character varying(50),
    entity_id character varying(50),
    entity_name character varying(100),
    action character varying(15),
    changes text,
    actor character varying(100),
    created_date timestamp with time zone DEFAULT now()
);


--
-- Name: bank_account; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.bank_account (
    id uuid NOT NULL,
    account_type character varying(10),
    bank_name character varying(100),
    account_number character varying(30),
    ifsc_code character varying(11),
    branch character varying(100),
    upi_id character varying(60),
    ledger_id uuid,
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: company; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.company (
    id uuid NOT NULL,
    company_name character varying(100) NOT NULL,
    gstin character varying(15),
    pan character varying(10),
    state_code character varying(2),
    address text,
    city character varying(50),
    state character varying(50),
    pincode character varying(10),
    email character varying(100),
    mobile character varying(20),
    financial_year_start date,
    financial_year_end date,
    currency character varying(5),
    is_default character varying(1),
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: cost_center; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.cost_center (
    id uuid NOT NULL,
    name character varying(100) NOT NULL,
    code character varying(20),
    kind character varying(15),
    parent_id uuid,
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: custom_field_definition; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.custom_field_definition (
    id uuid NOT NULL,
    module character varying(20) NOT NULL,
    field_name character varying(50) NOT NULL,
    field_label character varying(100),
    field_type character varying(15),
    options text,
    is_required character varying(1),
    default_value character varying(100),
    display_order integer,
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: custom_field_value; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.custom_field_value (
    id uuid NOT NULL,
    field_id uuid NOT NULL,
    record_id character varying(50) NOT NULL,
    value text,
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: customer_signup; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.customer_signup (
    id uuid NOT NULL,
    user_name character varying(100),
    useremail character varying(100),
    first_name character varying(100),
    last_name character varying(100),
    mobile character varying(20),
    created_by character varying(100),
    created_date timestamp with time zone,
    modified_by character varying(100),
    modified_date timestamp with time zone,
    active character varying(10)
);


--
-- Name: gst_rate; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.gst_rate (
    id uuid NOT NULL,
    rate numeric(5,2) NOT NULL,
    tax_type character varying(20),
    description character varying(100),
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: hsn_code; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.hsn_code (
    id uuid NOT NULL,
    code character varying(10) NOT NULL,
    description character varying(255),
    gst_rate numeric(5,2),
    kind character varying(1),
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: ledger; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.ledger (
    id uuid NOT NULL,
    name character varying(50),
    ledger_group_id uuid,
    category character varying(30),
    balance_type character varying(2),
    opening_balance numeric,
    opening_balance_date date,
    description text,
    gstin character varying(15),
    gst_type character varying(20),
    default_gst_rate numeric(5,2),
    hsn_sac character varying(10),
    address text,
    contact_person character varying(100),
    email character varying(100),
    mobile character varying(20),
    credit_limit numeric(18,2),
    payment_terms character varying(30),
    default_narration character varying(100),
    tags character varying(255),
    cost_center_id uuid,
    custom_fields json,
    is_bank character varying(1),
    is_cash character varying(1),
    is_frozen character varying(1),
    active character varying(1),
    is_system character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: ledger_group; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.ledger_group (
    id uuid NOT NULL,
    name character varying(50),
    parent_id uuid,
    key_group character varying(1),
    balance_type character varying(2),
    hierarchy_path character varying(255),
    active character varying(1),
    is_system character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: lov; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.lov (
    id uuid NOT NULL,
    key_grp character varying(50) NOT NULL,
    key_txt character varying(100) NOT NULL,
    key_value character varying(10) NOT NULL,
    active character varying(1),
    display_order integer,
    key_type character varying(1),
    created_by character varying(50),
    updated_by character varying(50),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: party; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.party (
    id uuid NOT NULL,
    name_contact_info json,
    address_info json,
    payment_info json,
    additional_info json,
    gstin character varying(15),
    pan character varying(10),
    gst_type character varying(20),
    custom_fields json,
    active character varying(1),
    ledger_id uuid,
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone,
    key_group character varying(1)
);


--
-- Name: product_item; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.product_item (
    id integer NOT NULL,
    item_code character varying(50) NOT NULL,
    item_name character varying(100) NOT NULL,
    item_type character varying(1),
    hsn_sac character varying(10),
    unit character varying(20),
    description text,
    purchase_rate numeric(15,2),
    sale_rate numeric(15,2),
    gst_percent numeric(5,2),
    tax_category character varying(30),
    track_inventory character varying(1),
    opening_stock numeric(15,3),
    min_stock_level numeric(15,3),
    max_stock_level numeric(15,3),
    warehouse character varying(50),
    custom_fields json,
    status character varying(20),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: product_item_id_seq; Type: SEQUENCE; Schema: master; Owner: -
--

CREATE SEQUENCE master.product_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: product_item_id_seq; Type: SEQUENCE OWNED BY; Schema: master; Owner: -
--

ALTER SEQUENCE master.product_item_id_seq OWNED BY master.product_item.id;


--
-- Name: system_setting; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.system_setting (
    id uuid NOT NULL,
    key_name character varying(100),
    key_value character varying(100),
    key_type character varying(1),
    active character varying(1),
    created_by character varying(100),
    created_date timestamp with time zone,
    modified_by character varying(100),
    modified_date timestamp with time zone,
    sys_module character varying(50)
);


--
-- Name: unit_master; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.unit_master (
    id uuid NOT NULL,
    unit_name character varying(50) NOT NULL,
    unit_symbol character varying(10) NOT NULL,
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: user_attr; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.user_attr (
    id uuid NOT NULL,
    user_id uuid,
    attr_name character varying(100),
    attr_value character varying(255),
    active character varying(10),
    created_by character varying(100),
    created_date timestamp with time zone,
    modified_by character varying(100),
    modified_date timestamp with time zone
);


--
-- Name: user_login_audit; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.user_login_audit (
    id uuid NOT NULL,
    user_id uuid,
    log_in_date timestamp with time zone,
    log_out_date timestamp with time zone,
    created_by character varying(100),
    created_date timestamp with time zone,
    modified_by character varying(100),
    modified_date timestamp with time zone
);


--
-- Name: user_master; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.user_master (
    id uuid NOT NULL,
    user_name character varying(100),
    user_email character varying(100),
    oauthid character varying(100),
    gender character varying(10),
    first_name character varying(100),
    last_name character varying(100),
    profession character varying(100),
    nationality character varying(100),
    aca_qualification character varying(100),
    marital_status character varying(30),
    org_id uuid,
    created_by character varying,
    created_date timestamp with time zone DEFAULT now(),
    modified_by character varying,
    modified_date timestamp with time zone DEFAULT now(),
    active character varying(1),
    dob date,
    alt_email_id character varying(35),
    user_state character varying(15),
    user_type character varying(2)
);


--
-- Name: user_role; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.user_role (
    id uuid NOT NULL,
    role_code character varying(50) NOT NULL,
    role_name character varying(100) NOT NULL,
    active character varying(1),
    created_time timestamp with time zone DEFAULT now(),
    updated_time timestamp with time zone DEFAULT now()
);


--
-- Name: user_rolemap; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.user_rolemap (
    id uuid NOT NULL,
    user_role_id uuid,
    user_id uuid,
    active character varying(1),
    modified_by character varying,
    modified_date timestamp with time zone DEFAULT now(),
    created_by character varying,
    created_date timestamp with time zone DEFAULT now()
);


--
-- Name: voucher_detail; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.voucher_detail (
    id uuid NOT NULL,
    voucher_id uuid NOT NULL,
    line_no integer NOT NULL,
    ledger_id uuid NOT NULL,
    cost_center_id uuid,
    debit_amount numeric(18,2),
    credit_amount numeric(18,2),
    remarks character varying(30),
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: voucher_header; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.voucher_header (
    id uuid NOT NULL,
    voucher_no character varying(50),
    voucher_type character varying(10),
    voucher_date date,
    reference_no character varying(50),
    narration character varying(50),
    voucher_status character varying(15),
    total_debit numeric(18,2),
    total_credit numeric(18,2),
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: voucher_sequence; Type: TABLE; Schema: master; Owner: -
--

CREATE TABLE master.voucher_sequence (
    id uuid NOT NULL,
    voucher_type character varying(10) NOT NULL,
    prefix character varying(10) NOT NULL,
    last_number integer,
    number_width integer,
    active character varying(1),
    created_by character varying(100),
    modified_by character varying(100),
    created_date timestamp with time zone,
    modified_date timestamp with time zone
);


--
-- Name: product_item id; Type: DEFAULT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.product_item ALTER COLUMN id SET DEFAULT nextval('master.product_item_id_seq'::regclass);


--
-- Data for Name: app_feature_rolemap; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.app_feature_rolemap (id, app_feature_id, user_role_id, allow_write, allow_delete, active, created_date, modified_date) FROM stdin;
81a809a2-abb9-43d4-93e3-3958b43f18d9	da45b6e9-9a7c-4993-beb9-852fe0dd8574	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
abca6cfb-1568-4bbb-ae15-0bf0112772a4	2aa6dabc-0d0f-4f2c-b645-377cc375ded8	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
6453eb35-acaa-4372-a656-b12461ffa676	0bd7cbad-ab30-4486-8879-5ee891e3b306	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
a82840d3-a820-4dbf-9b2c-4ac1777af814	56033407-f0f8-4cca-ae39-7aae55a50916	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
bd4fdcd0-2e75-4c0b-8fc0-89899fcffaf6	dbcf4fea-c7fd-439c-9ba4-f7ef00643d81	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
d0a97af2-99a6-4601-a279-316ef9c5379b	cdbf10cb-9abd-4469-b568-be5b6a0c7662	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
ef39cdde-f705-473f-8549-51fe761a1c3d	10a13e15-cfb9-4622-b6d7-ce29a14208fd	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
91d1ee7a-7dea-4819-9450-6c755141b03c	49ac2764-677e-4a9b-9055-abd23615b347	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
33019c99-9de9-45a1-81e3-a3f82486c414	521e5763-ae6c-4444-ac0c-517f281a8f72	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
c0321904-7f78-41d5-b7ea-0e17888e70ce	9f98a5ef-fc04-4856-a861-e5ac0bd1de19	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
2ffed359-c4d2-451f-b1a9-e7cfdc67dab7	0ad0d208-4c1f-4b1f-b8cc-a813f24539dc	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
32c2704b-8151-454c-926d-c547bd2463ee	760f56e2-3f20-40e0-b46f-9095e0c1132b	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
5751e243-7919-4135-b573-8b2eef4511fd	9de9e6af-1fd6-461b-93af-7e86c3d49a14	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
af1916c2-98a6-4051-984d-133d259b738f	8d89339c-d3a2-4798-93e1-bdc9a2ad8f1d	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
8409f3f7-77e0-4eba-bd98-432847396b6d	b1d25466-0bf2-47a9-91a5-cfeec50087a4	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
7bdd8aad-a113-4d49-89c1-b5654f46edd9	26c85990-896c-48c8-841f-324c17e0642e	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
3a315039-d0ad-4898-beae-54a08f468c1f	35ceacb0-ff37-4bf1-8f4f-adf7d9349e72	e5b1fa4c-525c-44fc-b68d-d95312affe78	Y	Y	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: app_features; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.app_features (id, feature_name, feature_url, feature_code, active, app_module_id, key_type, created_time, updated_time) FROM stdin;
da45b6e9-9a7c-4993-beb9-852fe0dd8574	Company	/app/companies	COMPANY	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
2aa6dabc-0d0f-4f2c-b645-377cc375ded8	Ledger Groups	/app/ledger-groups	LEDGER_GROUP	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
0bd7cbad-ab30-4486-8879-5ee891e3b306	Ledgers	/app/ledgers	LEDGER	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
56033407-f0f8-4cca-ae39-7aae55a50916	Customers	/app/customers	CUSTOMER	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
dbcf4fea-c7fd-439c-9ba4-f7ef00643d81	Vendors	/app/vendors	VENDOR	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
cdbf10cb-9abd-4469-b568-be5b6a0c7662	Products / Items	/app/products	ITEMS	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
10a13e15-cfb9-4622-b6d7-ce29a14208fd	Bank & Cash	/app/banks	BANK_CASH	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
49ac2764-677e-4a9b-9055-abd23615b347	GST Setup	/app/gst	GST_SETUP	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
521e5763-ae6c-4444-ac0c-517f281a8f72	Cost Centers	/app/cost-centers	COST_CENTER	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
9f98a5ef-fc04-4856-a861-e5ac0bd1de19	Units	/app/units	UNITS	Y	a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
0ad0d208-4c1f-4b1f-b8cc-a813f24539dc	Vouchers	/app/vouchers	VOUCHER	Y	76262005-c4d7-46cb-bcad-a696f63fff41	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
760f56e2-3f20-40e0-b46f-9095e0c1132b	Reports	/app/reports	REPORT	Y	3dd2f443-acaf-47dd-8dce-815523e1fdc1	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
9de9e6af-1fd6-461b-93af-7e86c3d49a14	List of Values	/app/lov	LOV	Y	e33f9447-59bd-4306-8719-7687a65f7375	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
8d89339c-d3a2-4798-93e1-bdc9a2ad8f1d	Custom Fields	/app/custom-fields	CUSTOM_FIELD	Y	e33f9447-59bd-4306-8719-7687a65f7375	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
b1d25466-0bf2-47a9-91a5-cfeec50087a4	User Roles	/app/roles	USER_ROLE	Y	e33f9447-59bd-4306-8719-7687a65f7375	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
26c85990-896c-48c8-841f-324c17e0642e	Users	/app/users	USER_MASTER	Y	e33f9447-59bd-4306-8719-7687a65f7375	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
35ceacb0-ff37-4bf1-8f4f-adf7d9349e72	System Settings	/app/settings	SYSTEM_SETTING	Y	e33f9447-59bd-4306-8719-7687a65f7375	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: app_module; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.app_module (id, module_name, module_code, active, module_dis_order, created_time, updated_time) FROM stdin;
a6d0829a-96cc-43a4-9fb6-07d8ee07d87f	Masters	MASTERS	Y	1	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
76262005-c4d7-46cb-bcad-a696f63fff41	Transactions	TRANSACTIONS	Y	2	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
3dd2f443-acaf-47dd-8dce-815523e1fdc1	Reports	REPORTS	Y	3	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
e33f9447-59bd-4306-8719-7687a65f7375	Administration	ADMIN	Y	4	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: audit_log; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.audit_log (id, entity, entity_id, entity_name, action, changes, actor, created_date) FROM stdin;
\.


--
-- Data for Name: bank_account; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.bank_account (id, account_type, bank_name, account_number, ifsc_code, branch, upi_id, ledger_id, active, created_by, modified_by, created_date, modified_date) FROM stdin;
\.


--
-- Data for Name: company; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.company (id, company_name, gstin, pan, state_code, address, city, state, pincode, email, mobile, financial_year_start, financial_year_end, currency, is_default, active, created_by, modified_by, created_date, modified_date) FROM stdin;
0372b835-3ee8-4ff5-a523-5d262146b2c7	My Company	\N	\N	33	\N	\N	Tamil Nadu	\N	\N	\N	2026-04-01	2027-03-31	INR	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: cost_center; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.cost_center (id, name, code, kind, parent_id, active, created_by, modified_by, created_date, modified_date) FROM stdin;
a09803a6-3d70-4593-bbe1-0f9aa7b11c86	Head Office	HO	BRANCH	\N	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
da0a8605-308e-4142-8686-16d0d5361730	Sales	SAL	DEPARTMENT	\N	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
6d796b7d-0b94-4c2f-9944-a056d2ddb143	Operations	OPS	DEPARTMENT	\N	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: custom_field_definition; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.custom_field_definition (id, module, field_name, field_label, field_type, options, is_required, default_value, display_order, active, created_by, modified_by, created_date, modified_date) FROM stdin;
\.


--
-- Data for Name: custom_field_value; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.custom_field_value (id, field_id, record_id, value, created_date, modified_date) FROM stdin;
\.


--
-- Data for Name: customer_signup; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.customer_signup (id, user_name, useremail, first_name, last_name, mobile, created_by, created_date, modified_by, modified_date, active) FROM stdin;
\.


--
-- Data for Name: gst_rate; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.gst_rate (id, rate, tax_type, description, active, created_by, modified_by, created_date, modified_date) FROM stdin;
ad8d1ea3-4cdf-4eea-a747-74d09f55da0a	0.00	BOTH	Nil rated	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
38418979-d2bf-4b02-abc0-7c10b46de6e0	0.25	BOTH	Rough precious stones	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
9a761d43-fe8a-4871-8646-49c4936227bb	3.00	BOTH	Gold and jewellery	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
8cab8418-f84a-4cc2-8741-abc530156497	5.00	BOTH	Essential goods	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
29c12888-c9d4-42d0-b468-53a1c5131cfb	12.00	BOTH	Standard goods	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
4bf9d359-8e0f-4300-8843-7340a95f7d35	18.00	BOTH	Standard rate	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
0d38d735-442d-4d1e-a04f-76e755c0b4dc	28.00	BOTH	Luxury / sin goods	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: hsn_code; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.hsn_code (id, code, description, gst_rate, kind, active, created_by, modified_by, created_date, modified_date) FROM stdin;
99920526-4a26-4e3e-9247-b1d8497fab62	8471	Automatic data processing machines: computers, laptops	18.00	G	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
00a485e8-8646-4993-a6ca-5e3d969a0ddd	9401	Seats and chairs, office furniture	18.00	G	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
312f9c9c-18ff-46fb-878a-7f7b139e7fc2	4802	Uncoated paper for writing and printing	12.00	G	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
bc8f6515-0d31-4779-8722-afb95d09e7e9	8544	Insulated wire and cables, USB cables	18.00	G	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
f65fb060-d16f-4162-83a0-f1079f359f71	8539	Electric lamps, LED bulbs	12.00	G	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
7e82d58a-09e4-43fd-9445-45f61c9dcd40	6109	T-shirts, singlets, knitted or crocheted	5.00	G	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
a23b215b-24e4-406b-ad13-a6e8f9dd9132	3004	Medicaments for therapeutic use	12.00	G	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
11ba7c7e-37f3-4fd9-8ac5-0ef21e7ff571	998313	IT consulting and support services	18.00	S	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
51279bfa-60f4-4405-9849-24449ac0e3f6	998314	IT design and development services	18.00	S	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
301fcde8-e2f8-4af1-99fd-1fde36b09179	997212	Rental or leasing of buildings	18.00	S	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
f75a543b-d620-481c-bdb2-df9869914445	996511	Road transport of goods	5.00	S	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
737a90c5-7460-4a09-97d3-ec71c0451db6	998222	Accounting and bookkeeping services	18.00	S	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: ledger; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.ledger (id, name, ledger_group_id, category, balance_type, opening_balance, opening_balance_date, description, gstin, gst_type, default_gst_rate, hsn_sac, address, contact_person, email, mobile, credit_limit, payment_terms, default_narration, tags, cost_center_id, custom_fields, is_bank, is_cash, is_frozen, active, is_system, created_by, modified_by, created_date, modified_date) FROM stdin;
0c09bf41-59c6-42da-8c3c-0cfb2a3d30ba	Cash	b9908e6f-d65e-4adc-845e-736ef041a617	cash	DR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	Y	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
36b401eb-0916-4ed4-94ab-08c5d5a83e74	Sales Account	39cf453b-c334-41a3-9a30-d1cf3fa6d846	income	CR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
187c92fa-e3cf-4305-8d34-8a1b7d878c7e	Purchase Account	c5344576-a1a2-448b-a325-a23241417a4f	expense	DR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
8f481f56-a785-412d-ac4f-3555f0619fc4	Output CGST	94307b88-6384-4c12-84b0-09d972fc3ae2	tax	CR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
ad6ea5f9-4a7c-4be8-aa94-f556d329e03d	Output SGST	94307b88-6384-4c12-84b0-09d972fc3ae2	tax	CR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
3ca7e9d7-e5e6-490c-a6c0-98b6439bf6e5	Output IGST	94307b88-6384-4c12-84b0-09d972fc3ae2	tax	CR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
7f5d405e-ded2-4587-890e-a3e64b42505c	Input CGST	94307b88-6384-4c12-84b0-09d972fc3ae2	tax	DR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
33d8ca6f-d1cb-4a4e-86ab-80003551528b	Input SGST	94307b88-6384-4c12-84b0-09d972fc3ae2	tax	DR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
c701ed61-5b82-447b-a75e-320263327f4e	Input IGST	94307b88-6384-4c12-84b0-09d972fc3ae2	tax	DR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
aa3e2a71-fe8d-407d-98ba-e96639cabd5c	TDS Payable	94307b88-6384-4c12-84b0-09d972fc3ae2	tax	CR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
3c999740-c854-4159-ba6d-78440a4479f8	Round Off	9b8d541a-8ef8-4aad-a4d9-01d88ce6979a	expense	DR	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	N	N	N	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: ledger_group; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.ledger_group (id, name, parent_id, key_group, balance_type, hierarchy_path, active, is_system, created_by, modified_by, created_date, modified_date) FROM stdin;
b514218f-ee6c-4da6-952b-139101bfffae	Assets	\N	P	DR	Assets	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
c2ecca00-4dfa-4fe5-aa4f-2a4a4a821585	Liabilities	\N	P	CR	Liabilities	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
aee3f2b6-af91-43ca-bcf8-3b0eda6810bb	Income	\N	P	CR	Income	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
82f96647-6e20-445e-8145-b414b295fb0b	Expenses	\N	P	DR	Expenses	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
cc24f658-1f39-48c9-8b3c-fd2638906085	Current Assets	b514218f-ee6c-4da6-952b-139101bfffae	M	DR	Assets > Current Assets	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
9e67686e-64f1-43ce-b9dc-a642eba03ebd	Fixed Assets	b514218f-ee6c-4da6-952b-139101bfffae	M	DR	Assets > Fixed Assets	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
7ee90340-f4a2-48ab-9647-5f3229b922b2	Investments	b514218f-ee6c-4da6-952b-139101bfffae	M	DR	Assets > Investments	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
03e1359c-52a1-40f6-aaa8-7cd03c558a19	Current Liabilities	c2ecca00-4dfa-4fe5-aa4f-2a4a4a821585	M	CR	Liabilities > Current Liabilities	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
237436b9-36ab-40d1-a961-c5a67ca711c6	Loans (Liability)	c2ecca00-4dfa-4fe5-aa4f-2a4a4a821585	M	CR	Liabilities > Loans (Liability)	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
cf9de127-a087-4130-92c7-458735b4f90c	Capital Account	c2ecca00-4dfa-4fe5-aa4f-2a4a4a821585	M	CR	Liabilities > Capital Account	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
0f21da33-97b9-4453-9198-8004f30dfcc7	Sales Accounts	aee3f2b6-af91-43ca-bcf8-3b0eda6810bb	M	CR	Income > Sales Accounts	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
35b5acd3-6408-4624-8edf-92f0080154c9	Direct Income	aee3f2b6-af91-43ca-bcf8-3b0eda6810bb	M	CR	Income > Direct Income	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
6edff96a-8d46-43eb-a0f5-cd9767132597	Indirect Income	aee3f2b6-af91-43ca-bcf8-3b0eda6810bb	M	CR	Income > Indirect Income	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
121fef2e-4c3e-477f-8c31-6ba2b530ca64	Purchase Accounts	82f96647-6e20-445e-8145-b414b295fb0b	M	DR	Expenses > Purchase Accounts	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
b9333407-6b73-4cd4-b317-7c923954c99b	Direct Expenses	82f96647-6e20-445e-8145-b414b295fb0b	M	DR	Expenses > Direct Expenses	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
18ed2fec-0106-43d4-8253-e53076e7e9cb	Indirect Expenses	82f96647-6e20-445e-8145-b414b295fb0b	M	DR	Expenses > Indirect Expenses	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
04b8c5c1-e7a4-433f-be71-9d50c356782c	Bank Accounts	cc24f658-1f39-48c9-8b3c-fd2638906085	S	DR	Assets > Current Assets > Bank Accounts	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
b9908e6f-d65e-4adc-845e-736ef041a617	Cash-in-hand	cc24f658-1f39-48c9-8b3c-fd2638906085	S	DR	Assets > Current Assets > Cash-in-hand	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
52e3c3fa-2beb-45cc-9625-5249f7d7644c	Sundry Debtors	cc24f658-1f39-48c9-8b3c-fd2638906085	S	DR	Assets > Current Assets > Sundry Debtors	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
8b80a9b1-e500-45f5-8173-d088cefda651	Stock-in-hand	cc24f658-1f39-48c9-8b3c-fd2638906085	S	DR	Assets > Current Assets > Stock-in-hand	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
597d49dc-2623-48f6-8ab1-95fb6aa1471f	Loans & Advances (Asset)	cc24f658-1f39-48c9-8b3c-fd2638906085	S	DR	Assets > Current Assets > Loans & Advances (Asset)	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
6d3b3dc9-a426-47be-978c-d4c8c363b343	Sundry Creditors	03e1359c-52a1-40f6-aaa8-7cd03c558a19	S	CR	Liabilities > Current Liabilities > Sundry Creditors	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
94307b88-6384-4c12-84b0-09d972fc3ae2	Duties & Taxes	03e1359c-52a1-40f6-aaa8-7cd03c558a19	S	CR	Liabilities > Current Liabilities > Duties & Taxes	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
26e14928-954f-4e78-8c95-9c8065627a09	Provisions	03e1359c-52a1-40f6-aaa8-7cd03c558a19	S	CR	Liabilities > Current Liabilities > Provisions	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
39cf453b-c334-41a3-9a30-d1cf3fa6d846	Sales Accounts	0f21da33-97b9-4453-9198-8004f30dfcc7	S	CR	Income > Sales Accounts > Sales Accounts	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
c5344576-a1a2-448b-a325-a23241417a4f	Purchase Accounts	121fef2e-4c3e-477f-8c31-6ba2b530ca64	S	DR	Expenses > Purchase Accounts > Purchase Accounts	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
9b8d541a-8ef8-4aad-a4d9-01d88ce6979a	Office Expenses	18ed2fec-0106-43d4-8253-e53076e7e9cb	S	DR	Expenses > Indirect Expenses > Office Expenses	Y	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: lov; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.lov (id, key_grp, key_txt, key_value, active, display_order, key_type, created_by, updated_by, created_at, updated_at) FROM stdin;
020dd255-078c-4a79-afd6-037b82800566	BALANCE_TYPE	Debit	DR	Y	1	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
054f27af-3768-4dbb-9d98-7c8c9378d412	BALANCE_TYPE	Credit	CR	Y	2	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
9c5919ce-2ac5-4361-bfd0-0c03384bb908	STATUS	Active	Y	Y	1	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
a28b2d08-3d36-495e-ae06-18786288219d	STATUS	Inactive	N	Y	2	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
df0c55ec-796a-42ac-b8a4-df2b7616a659	GST_TYPE	Registered	REG	Y	1	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
7c021a26-72d2-4f55-8d93-22d72e62a2b7	GST_TYPE	Unregistered	UNREG	Y	2	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
939fd020-d909-4576-b2d5-deb93da87efd	GST_TYPE	Composition	COMP	Y	3	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
395da30d-52f1-4b4f-9ead-331eda0a9cf0	GST_TYPE	Exempt	EXEMPT	Y	4	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
c9554d2c-d8bf-4e3e-9631-b5197434442a	PARTY_TYPE	Customer	C	Y	1	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
4470f02a-0631-4567-a20b-18cecd910dbb	PARTY_TYPE	Vendor	V	Y	2	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
a8acf50d-cd14-49c4-8ebf-980f08631278	PARTY_TYPE	Both	B	Y	3	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
1270c4da-6d66-440a-834a-12de601e0a6a	PAYMENT_TERMS	Due on receipt	DUE	Y	1	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
56c0338d-41d0-43d9-8aa8-26605e0813e1	PAYMENT_TERMS	Net 15	NET15	Y	2	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
2b033c77-2a24-4816-8c80-76ab4a04dd48	PAYMENT_TERMS	Net 30	NET30	Y	3	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
cf666fc8-8399-4131-bd1d-97f871a2e203	PAYMENT_TERMS	Net 45	NET45	Y	4	G	system	system	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: party; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.party (id, name_contact_info, address_info, payment_info, additional_info, gstin, pan, gst_type, custom_fields, active, ledger_id, created_by, modified_by, created_date, modified_date, key_group) FROM stdin;
\.


--
-- Data for Name: product_item; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.product_item (id, item_code, item_name, item_type, hsn_sac, unit, description, purchase_rate, sale_rate, gst_percent, tax_category, track_inventory, opening_stock, min_stock_level, max_stock_level, warehouse, custom_fields, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: system_setting; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.system_setting (id, key_name, key_value, key_type, active, created_by, created_date, modified_by, modified_date, sys_module) FROM stdin;
\.


--
-- Data for Name: unit_master; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.unit_master (id, unit_name, unit_symbol, active, created_by, modified_by, created_date, modified_date) FROM stdin;
dec7992f-71d5-46bf-9cd0-95e8429aeacf	Pieces	PCS	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
025131ab-046a-4eeb-91e5-6d107c1835b2	Numbers	NOS	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
7f5aa857-83c1-48aa-a1e7-f9b4b82cd3fd	Kilogram	KG	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
f24e2672-77f9-4a1c-b045-f2abefdc1f5a	Gram	GM	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
2f943a09-1adf-4489-8059-957d66bbb674	Litre	LTR	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
b1159b37-af6f-444e-b18a-0b6e412e2723	Metre	MTR	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
396872b1-90a0-45c1-94d7-fae479060ee7	Box	BOX	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
439634d8-a2a2-4b13-a7c9-96ada01686fa	Ream	REAM	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
d7fcc53c-9010-4d0e-8f55-8ac1c7ba4cc4	Dozen	DOZ	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
4f506592-4931-4df8-8b26-fad57e9f1315	Hour	HR	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: user_attr; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.user_attr (id, user_id, attr_name, attr_value, active, created_by, created_date, modified_by, modified_date) FROM stdin;
8276a0f2-3eba-4e29-898b-63dd1411461b	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	PWD	$2b$12$Zc3n/M2sPuTq9b15Bfjm7OlFxZa078cxYu6h/9BLSEkyAEwbly23m	Y	\N	\N	\N	\N
90745e67-d9a2-408c-8a9d-73720ce80d30	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	FORCE_PWD_CHANGE	Y	N	\N	\N	\N	\N
\.


--
-- Data for Name: user_login_audit; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.user_login_audit (id, user_id, log_in_date, log_out_date, created_by, created_date, modified_by, modified_date) FROM stdin;
47865b90-62a1-4404-bfca-6a2aae280971	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-23 17:14:50.694804+05:30	\N	\N	2026-07-23 17:14:50.694823+05:30	\N	\N
bf9e1bff-59d0-4165-aa16-e0d9fe59d6b2	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-23 17:25:14.198057+05:30	\N	\N	2026-07-23 17:25:14.198092+05:30	\N	\N
154de584-a00d-4437-b134-4b65246ba5c4	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-23 17:30:25.031614+05:30	\N	\N	2026-07-23 17:30:25.031618+05:30	\N	\N
9e8db628-6a37-41c0-bbbb-22e6557fd955	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-24 04:15:58.546107+05:30	\N	\N	2026-07-24 04:15:58.546112+05:30	\N	\N
2d44fd6a-2624-4da9-9190-985b048b4ff8	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-24 04:22:56.986564+05:30	\N	\N	2026-07-24 04:22:56.98657+05:30	\N	\N
99044964-f459-4a8f-bd52-2dd8d735ed58	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-24 04:25:56.234291+05:30	\N	\N	2026-07-24 04:25:56.234295+05:30	\N	\N
9faa1589-f4dc-41ef-8b6d-c94830e27337	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-24 04:27:54.517576+05:30	\N	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-24 04:27:54.51758+05:30	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	\N
3cee06d6-fc4d-4d99-b7ed-d3e058c4465a	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	2026-07-24 04:33:29.094184+05:30	\N	\N	2026-07-24 04:33:29.094189+05:30	\N	\N
\.


--
-- Data for Name: user_master; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.user_master (id, user_name, user_email, oauthid, gender, first_name, last_name, profession, nationality, aca_qualification, marital_status, org_id, created_by, created_date, modified_by, modified_date, active, dob, alt_email_id, user_state, user_type) FROM stdin;
5197c64b-e2a9-4cbe-b288-6c026cf4c2be	admin	admin@immbiz.local	\N	\N	Admin	User	\N	\N	\N	\N	\N	\N	2026-07-23 22:44:18.841965+05:30	\N	2026-07-23 22:44:18.841965+05:30	Y	\N	\N	\N	S
\.


--
-- Data for Name: user_role; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.user_role (id, role_code, role_name, active, created_time, updated_time) FROM stdin;
e5b1fa4c-525c-44fc-b68d-d95312affe78	ADMIN	Administrator	Y	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: user_rolemap; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.user_rolemap (id, user_role_id, user_id, active, modified_by, modified_date, created_by, created_date) FROM stdin;
77716187-67d6-4f6e-a1eb-6f4e5284bbb0	e5b1fa4c-525c-44fc-b68d-d95312affe78	5197c64b-e2a9-4cbe-b288-6c026cf4c2be	Y	\N	2026-07-23 22:44:18.841965+05:30	\N	2026-07-23 22:44:18.841965+05:30
\.


--
-- Data for Name: voucher_detail; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.voucher_detail (id, voucher_id, line_no, ledger_id, cost_center_id, debit_amount, credit_amount, remarks, active, created_by, modified_by, created_date, modified_date) FROM stdin;
\.


--
-- Data for Name: voucher_header; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.voucher_header (id, voucher_no, voucher_type, voucher_date, reference_no, narration, voucher_status, total_debit, total_credit, active, created_by, modified_by, created_date, modified_date) FROM stdin;
\.


--
-- Data for Name: voucher_sequence; Type: TABLE DATA; Schema: master; Owner: -
--

COPY master.voucher_sequence (id, voucher_type, prefix, last_number, number_width, active, created_by, modified_by, created_date, modified_date) FROM stdin;
7565b75b-0b94-4c98-b840-ddfc96671eda	JOURNAL	JV	0	4	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
de71558f-8455-4736-9ca0-2ba1287bd2cd	SALES	SV	0	4	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
375a8301-8b83-4d9e-9028-b49b7b7d5ff6	PURCHASE	PV	0	4	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
c7cc1b31-884e-4824-ab5b-16ad0b0dffc9	RECEIPT	RV	0	4	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
b4c63bb2-4d74-462d-96e9-41fbe55985d8	PAYMENT	PMT	0	4	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
0415bc9c-6cec-40a0-a669-ed599c2bf822	CONTRA	CV	0	4	Y	\N	\N	2026-07-23 22:44:18.841965+05:30	2026-07-23 22:44:18.841965+05:30
\.


--
-- Name: product_item_id_seq; Type: SEQUENCE SET; Schema: master; Owner: -
--

SELECT pg_catalog.setval('master.product_item_id_seq', 1, false);


--
-- Name: app_feature_rolemap app_feature_rolemap_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.app_feature_rolemap
    ADD CONSTRAINT app_feature_rolemap_pkey PRIMARY KEY (id);


--
-- Name: app_features app_features_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.app_features
    ADD CONSTRAINT app_features_pkey PRIMARY KEY (id);


--
-- Name: app_module app_module_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.app_module
    ADD CONSTRAINT app_module_pkey PRIMARY KEY (id);


--
-- Name: audit_log audit_log_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);


--
-- Name: bank_account bank_account_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.bank_account
    ADD CONSTRAINT bank_account_pkey PRIMARY KEY (id);


--
-- Name: company company_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.company
    ADD CONSTRAINT company_pkey PRIMARY KEY (id);


--
-- Name: cost_center cost_center_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.cost_center
    ADD CONSTRAINT cost_center_pkey PRIMARY KEY (id);


--
-- Name: custom_field_definition custom_field_definition_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.custom_field_definition
    ADD CONSTRAINT custom_field_definition_pkey PRIMARY KEY (id);


--
-- Name: custom_field_value custom_field_value_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.custom_field_value
    ADD CONSTRAINT custom_field_value_pkey PRIMARY KEY (id);


--
-- Name: customer_signup customer_signup_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.customer_signup
    ADD CONSTRAINT customer_signup_pkey PRIMARY KEY (id);


--
-- Name: gst_rate gst_rate_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.gst_rate
    ADD CONSTRAINT gst_rate_pkey PRIMARY KEY (id);


--
-- Name: hsn_code hsn_code_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.hsn_code
    ADD CONSTRAINT hsn_code_pkey PRIMARY KEY (id);


--
-- Name: ledger_group ledger_group_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.ledger_group
    ADD CONSTRAINT ledger_group_pkey PRIMARY KEY (id);


--
-- Name: ledger ledger_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.ledger
    ADD CONSTRAINT ledger_pkey PRIMARY KEY (id);


--
-- Name: lov lov_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.lov
    ADD CONSTRAINT lov_pkey PRIMARY KEY (id);


--
-- Name: party party_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.party
    ADD CONSTRAINT party_pkey PRIMARY KEY (id);


--
-- Name: product_item product_item_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.product_item
    ADD CONSTRAINT product_item_pkey PRIMARY KEY (id);


--
-- Name: system_setting system_setting_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.system_setting
    ADD CONSTRAINT system_setting_pkey PRIMARY KEY (id);


--
-- Name: unit_master unit_master_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.unit_master
    ADD CONSTRAINT unit_master_pkey PRIMARY KEY (id);


--
-- Name: user_attr user_attr_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.user_attr
    ADD CONSTRAINT user_attr_pkey PRIMARY KEY (id);


--
-- Name: user_login_audit user_login_audit_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.user_login_audit
    ADD CONSTRAINT user_login_audit_pkey PRIMARY KEY (id);


--
-- Name: user_master user_master_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.user_master
    ADD CONSTRAINT user_master_pkey PRIMARY KEY (id);


--
-- Name: user_master user_master_user_email_key; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.user_master
    ADD CONSTRAINT user_master_user_email_key UNIQUE (user_email);


--
-- Name: user_role user_role_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.user_role
    ADD CONSTRAINT user_role_pkey PRIMARY KEY (id);


--
-- Name: user_rolemap user_rolemap_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.user_rolemap
    ADD CONSTRAINT user_rolemap_pkey PRIMARY KEY (id);


--
-- Name: voucher_detail voucher_detail_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.voucher_detail
    ADD CONSTRAINT voucher_detail_pkey PRIMARY KEY (id);


--
-- Name: voucher_header voucher_header_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.voucher_header
    ADD CONSTRAINT voucher_header_pkey PRIMARY KEY (id);


--
-- Name: voucher_sequence voucher_sequence_pkey; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.voucher_sequence
    ADD CONSTRAINT voucher_sequence_pkey PRIMARY KEY (id);


--
-- Name: voucher_sequence voucher_sequence_voucher_type_key; Type: CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.voucher_sequence
    ADD CONSTRAINT voucher_sequence_voucher_type_key UNIQUE (voucher_type);


--
-- Name: ix_master_app_features_feature_code; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_app_features_feature_code ON master.app_features USING btree (feature_code);


--
-- Name: ix_master_app_module_module_code; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_app_module_module_code ON master.app_module USING btree (module_code);


--
-- Name: ix_master_audit_log_entity; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_audit_log_entity ON master.audit_log USING btree (entity);


--
-- Name: ix_master_audit_log_entity_id; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_audit_log_entity_id ON master.audit_log USING btree (entity_id);


--
-- Name: ix_master_cost_center_name; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_cost_center_name ON master.cost_center USING btree (name);


--
-- Name: ix_master_custom_field_value_field_id; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_custom_field_value_field_id ON master.custom_field_value USING btree (field_id);


--
-- Name: ix_master_custom_field_value_record_id; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_custom_field_value_record_id ON master.custom_field_value USING btree (record_id);


--
-- Name: ix_master_hsn_code_code; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_hsn_code_code ON master.hsn_code USING btree (code);


--
-- Name: ix_master_ledger_group_name; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_ledger_group_name ON master.ledger_group USING btree (name);


--
-- Name: ix_master_ledger_gstin; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_ledger_gstin ON master.ledger USING btree (gstin);


--
-- Name: ix_master_ledger_name; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_ledger_name ON master.ledger USING btree (name);


--
-- Name: ix_master_party_gstin; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_party_gstin ON master.party USING btree (gstin);


--
-- Name: ix_master_product_item_id; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_product_item_id ON master.product_item USING btree (id);


--
-- Name: ix_master_product_item_item_code; Type: INDEX; Schema: master; Owner: -
--

CREATE UNIQUE INDEX ix_master_product_item_item_code ON master.product_item USING btree (item_code);


--
-- Name: ix_master_product_item_item_name; Type: INDEX; Schema: master; Owner: -
--

CREATE UNIQUE INDEX ix_master_product_item_item_name ON master.product_item USING btree (item_name);


--
-- Name: ix_master_user_role_role_code; Type: INDEX; Schema: master; Owner: -
--

CREATE INDEX ix_master_user_role_role_code ON master.user_role USING btree (role_code);


--
-- Name: bank_account bank_account_ledger_id_fkey; Type: FK CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.bank_account
    ADD CONSTRAINT bank_account_ledger_id_fkey FOREIGN KEY (ledger_id) REFERENCES master.ledger(id);


--
-- Name: ledger ledger_ledger_group_id_fkey; Type: FK CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.ledger
    ADD CONSTRAINT ledger_ledger_group_id_fkey FOREIGN KEY (ledger_group_id) REFERENCES master.ledger_group(id);


--
-- Name: party party_ledger_id_fkey; Type: FK CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.party
    ADD CONSTRAINT party_ledger_id_fkey FOREIGN KEY (ledger_id) REFERENCES master.ledger(id);


--
-- Name: voucher_detail voucher_detail_ledger_id_fkey; Type: FK CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.voucher_detail
    ADD CONSTRAINT voucher_detail_ledger_id_fkey FOREIGN KEY (ledger_id) REFERENCES master.ledger(id);


--
-- Name: voucher_detail voucher_detail_voucher_id_fkey; Type: FK CONSTRAINT; Schema: master; Owner: -
--

ALTER TABLE ONLY master.voucher_detail
    ADD CONSTRAINT voucher_detail_voucher_id_fkey FOREIGN KEY (voucher_id) REFERENCES master.voucher_header(id);


--
-- PostgreSQL database dump complete
--

\unrestrict fjDWKnt9SNb5tM3XNs5pqPEIwXutW7UQnNrYTsyfOpI2KLbDmOpOYieA04Xob9P

