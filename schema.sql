-- PostgreSQL. Apply to a test database after review.
-- The static site does not read or write this table.
BEGIN;
CREATE TABLE IF NOT EXISTS public.pulse_mebel_requests (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room text NOT NULL CHECK (char_length(btrim(room)) BETWEEN 1 AND 100),
    item text NOT NULL CHECK (char_length(btrim(item)) BETWEEN 1 AND 150),
    phone text NOT NULL CHECK (char_length(btrim(phone)) BETWEEN 5 AND 35),
    email text NOT NULL CHECK (char_length(btrim(email)) BETWEEN 3 AND 120),
    status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'closed')),
    created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pulse_mebel_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.pulse_mebel_requests FROM PUBLIC;
COMMIT;
