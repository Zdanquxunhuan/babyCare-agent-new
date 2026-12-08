ALTER TABLE chat_session ADD COLUMN plan_json TEXT;

CREATE TABLE checkout_idempotency (
    idempotency_key VARCHAR(80) PRIMARY KEY,
    session_id VARCHAR(48) NOT NULL,
    order_id VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);