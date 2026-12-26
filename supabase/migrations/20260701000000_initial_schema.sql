-- Esquema inicial: crea las tablas profiles y game_stats.
--
-- Escrito el 2026-12-26 a partir de la base de datos real, para poder
-- reconstruirla desde cero. Las tablas se crearon a mano en su día, antes de
-- usar migraciones. Aquí NO aparece lo que añaden las migraciones siguientes:
-- las puntuaciones por fase y la función record_game_session.

-- ------------------------------------------------------------
-- profiles: un perfil por usuario registrado
-- ------------------------------------------------------------
CREATE TABLE public.profiles (
  -- El mismo identificador que en auth.users. Si se borra el usuario,
  -- se borra también su perfil (ON DELETE CASCADE).
  id               UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  alias            TEXT NOT NULL,
  birth_year       INTEGER,
  country_code     TEXT,
  bio              TEXT,
  school_name      TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  city             TEXT,
  level            SMALLINT DEFAULT '1'::smallint,
  preferred_locale TEXT,

  CONSTRAINT profiles_alias_format
    CHECK (alias ~ '^[a-z0-9](?:[a-z0-9_-]{2,23})$'),
  CONSTRAINT profiles_birth_year_check
    CHECK (birth_year IS NULL OR (birth_year >= 1900 AND birth_year <= EXTRACT(year FROM now())::integer)),
  CONSTRAINT profiles_country_code_check
    CHECK (country_code IS NULL OR country_code ~ '^[A-Z]{2}$'),
  CONSTRAINT profiles_bio_length_check
    CHECK (bio IS NULL OR char_length(bio) <= 280),
  CONSTRAINT profiles_school_name_length_check
    CHECK (school_name IS NULL OR char_length(school_name) <= 120),
  CONSTRAINT profiles_preferred_locale_check
    CHECK (preferred_locale IS NULL OR preferred_locale IN ('es', 'en', 'fr', 'de', 'it'))
);

-- No puede haber dos alias iguales, aunque cambien las mayúsculas.
CREATE UNIQUE INDEX profiles_alias_lower_key ON public.profiles (lower(alias));

-- Al modificar un perfil, anota la fecha automáticamente.
CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

CREATE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------
-- game_stats: progreso, una fila por usuario y juego
-- ------------------------------------------------------------
CREATE TABLE public.game_stats (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  game_id        VARCHAR(50) NOT NULL,
  games_played   INTEGER NOT NULL DEFAULT 0,
  monthly_stats  JSONB NOT NULL DEFAULT '{}'::jsonb,
  yearly_history JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  rank           SMALLINT DEFAULT '1'::smallint,

  CONSTRAINT unique_user_game UNIQUE (user_id, game_id)
);

-- ------------------------------------------------------------
-- Seguridad por filas (RLS): sin una regla que lo permita, no hay acceso
-- ------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are readable by authenticated users"
ON public.profiles FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- No hay reglas de escritura en game_stats: solo escribe record_game_session.
CREATE POLICY "Users can read own game stats"
ON public.game_stats FOR SELECT TO authenticated
USING (auth.uid() = user_id);
