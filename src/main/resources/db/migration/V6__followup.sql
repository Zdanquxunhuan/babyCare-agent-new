CREATE TABLE followup (
    id VARCHAR(48) PRIMARY KEY,
    order_id VARCHAR(32) NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    customer_id VARCHAR(32) NOT NULL REFERENCES customer (id),
    title VARCHAR(120) NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    channel VARCHAR(24) NOT NULL DEFAULT '微信',
    due_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'pending',
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_followup_customer ON followup (customer_id, status);
CREATE INDEX idx_followup_due ON followup (due_at);
CREATE UNIQUE INDEX uq_followup_order ON followup (order_id);