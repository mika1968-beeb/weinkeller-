/* Supabase-Zugang. Beide Werte sind öffentlich (Schutz über Anmeldung + Zeilenrechte in der Datenbank).
   Leer lassen = App läuft nur lokal auf dem Gerät. */
window.WEINKELLER_CONFIG = {
  SUPABASE_URL: "https://tkkfcmkzrqrygahzveeu.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_Unt01ADEcV3eSSjQ3UvpQA_VTAhQ1g3",
  // Foto-Import und Schätzungen über Claude (braucht die Edge Function "claude" und ANTHROPIC_API_KEY)
  CLAUDE: false,
};
