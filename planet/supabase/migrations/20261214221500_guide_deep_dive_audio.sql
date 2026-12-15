-- Guide pages play the NotebookLM deep dive from the site's own storage.
-- The Notion "Deep Dive Audio" file is copied here by the content sync.
ALTER TABLE public.protocols
  ADD COLUMN IF NOT EXISTS deep_dive_audio_url text;
COMMENT ON COLUMN public.protocols.deep_dive_audio_url IS 'Public URL of the Guide deep dive audio, copied from the Notion "Deep Dive Audio" file.';

-- The general public bucket stops at 10 MB; podcast-length audio needs more.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('deep-dive-audio', 'deep-dive-audio', true, 209715200,
        ARRAY['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm'])
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;
