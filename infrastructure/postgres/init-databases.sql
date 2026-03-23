-- This script runs automatically when the PostgreSQL container is first created.
-- It creates multiple logical databases inside our single local Postgres container!

CREATE DATABASE identity_db;
CREATE DATABASE clinical_db;
CREATE DATABASE community_db;
CREATE DATABASE notification_db;
CREATE DATABASE api_gateway_db;
