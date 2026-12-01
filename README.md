# Weinkeller

Mikas Weinkeller als Web-App: zum Home-Bildschirm hinzufügen, startet wie eine App, funktioniert auch offline.

- **App:** statische Dateien (`index.html`, `app.js`, `store.js`, `style.css`), gehostet über GitHub Pages.
- **Daten:** Supabase (Tabellen `orte`, `weine`, `flaschen`, je eine Zeile pro Eintrag mit JSON in `data`). Jede Zeile gehört einem Konto (Row Level Security). Änderungen werden zuerst auf dem Gerät gespeichert und im Hintergrund abgeglichen.
- **Foto-Import & Schätzungen:** Supabase Edge Function `claude` ruft die Claude-API auf. Der API-Schlüssel liegt nur dort als Secret `ANTHROPIC_API_KEY`.

## Einrichtung (einmalig)

1. **Datenbank:** Im Supabase-Projekt den SQL Editor öffnen, den Inhalt von `supabase/schema.sql` einfügen und ausführen.
2. **Funktion:** Edge Functions → neue Funktion `claude` anlegen, Inhalt von `supabase/functions/claude/index.ts` einfügen, deployen.
3. **Secret:** Edge Functions → Secrets → `ANTHROPIC_API_KEY` mit dem Schlüssel aus console.anthropic.com anlegen.
4. **Zugang:** In `config.js` die Project URL und den anon-Schlüssel eintragen (beides ist öffentlich).
5. **Konto:** App öffnen, „Neues Konto anlegen“, E-Mail bestätigen, anmelden. Danach unter Authentication → Sign In / Providers „Allow new users to sign up“ ausschalten, damit niemand sonst ein Konto anlegen kann.
6. **Bestand:** Unter „Mehr“ → „Sicherung einspielen“ die Datei `weinkeller-bestand-….json` wählen.

## Lokal testen

```
python3 -m http.server 8000
```

Ohne Einträge in `config.js` läuft die App nur lokal im Browser.
