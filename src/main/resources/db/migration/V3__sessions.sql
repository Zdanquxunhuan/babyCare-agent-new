CREATE TABLE chat_session (
    id VARCHAR(48) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL,
    guide_id VARCHAR(64) NOT NULL,
    customer_id VARCHAR(32) NOT NULL REFERENCES customer (id),
    phase VARCHAR(24) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE session_event (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(48) NOT NULL REFERENCES chat_session (id) ON DELETE CASCADE,
    seq INTEGER NOT NULL,
    type VARCHAR(48) NOT NULL,
    payload TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_session_event_seq UNIQUE (session_id, seq)
);

CREATE INDEX idx_session_event_session ON session_event (session_id, seq);
CREATE INDEX idx_chat_session_customer ON chat_session (customer_id);
