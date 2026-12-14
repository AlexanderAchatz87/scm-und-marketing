# Supply Chain & Marketing – E-Learning

Begleitendes E-Learning zur Lehrveranstaltung „Supply Chain & Marketing“ (FHWN Campus Wieselburg, Produktmarketing & Projektmanagement).

Die Studierenden bearbeiten pro Vorlesungsblock eine Gruppenarbeit (ca. 30–45 Minuten) am fiktiven Fallunternehmen **Feldkraut Getränkemanufaktur GmbH** und präsentieren ihre Ergebnisse auf 3–5 Folien.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite und Kapitelübersicht |
| `unternehmen.html` | Porträt des Fallunternehmens (gilt für alle Kapitel) |
| `kapitel-1.html` | Kapitel 1: Grundlagen des SCM |
| `kapitel-2.html` … `kapitel-5.html` | Kapitel 2 bis 5 |
| `assets/style.css` | Gestaltung |
| `scorm/` | SCORM-Paket für Moodle: Startseite, SCORM-Anbindung, Build-Skript |

Reines HTML und CSS: kein Build-Schritt, keine externen Abhängigkeiten, kein Login, keine Datenspeicherung.

## Veröffentlichung über GitHub Pages

Repository → **Settings** → **Pages** → *Source: Deploy from a branch* → Branch `main`, Ordner `/ (root)` → **Save**.
Die Seite ist danach unter `https://<benutzername>.github.io/scm-und-marketing/` erreichbar.

## Lokal ansehen

`index.html` im Browser öffnen.

## SCORM-Paket für Moodle

Das E-Learning gibt es zusätzlich als **SCORM-1.2-Paket**, z. B. wenn die Website im FH-Netz gesperrt ist.

- Bauen: `python3 scorm/build.py` → `downloads/scm-und-marketing-scorm.zip`
- Bei jedem Push baut der Workflow das Paket automatisch neu; es liegt dann unter `/downloads/scm-und-marketing-scorm.zip` der veröffentlichten Seite.
- Neue HTML-Seiten im Hauptordner und Dateien in `assets/` werden automatisch aufgenommen.

Verhalten in Moodle: Beim ersten Öffnen Status *incomplete*, sobald alle Seiten geöffnet wurden *completed*. Beim nächsten Öffnen geht es auf der zuletzt besuchten Seite weiter.

In Moodle: *Aktivität anlegen → SCORM-Paket* → ZIP hochladen. Empfohlen: *Darstellung → Anzeige: Aktuelles Fenster*, *Inhaltsstruktur überspringen: Immer*, *Aktivitätsabschluss: Status „abgeschlossen“ erforderlich*.
