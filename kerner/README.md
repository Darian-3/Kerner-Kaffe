# KERNER – Shop-Grundgerüst

Next.js 15 · TypeScript · Tailwind CSS 4 · Supabase (Datenbank, Login, Bildspeicher)

## Einrichten

1. Auf supabase.com ein Projekt anlegen und im SQL-Editor den Inhalt von `supabase/schema.sql` ausführen.
2. `.env.example` nach `.env.local` kopieren und Projekt-URL und Anon-Key (Project Settings → API) eintragen.
3. In Supabase unter Authentication → Users ein Konto mit E-Mail und Passwort anlegen und es im SQL-Editor zum Administrator machen:
   `insert into profiles (id, full_name, role) select id, 'Inhaber', 'admin' from auth.users where email = 'DEINE@MAIL';`
4. Unter Authentication die Registrierung neuer Nutzer ausschalten. Konten legst nur du an.
5. `npm install`, dann `npm run dev`. Shop: http://localhost:3000, Verwaltung: http://localhost:3000/admin

## Was schon funktioniert

- Datenbankschema mit den Rollen Administrator, Mitarbeiter und Lagerverwaltung. Die Zugriffsregeln gelten auf Datenbankebene (Row Level Security). Die Lagerverwaltung darf per Trigger nur den Lagerbestand ändern.
- Login unter /admin und Dashboard mit Produkten, Bestellungen, Umsatz und niedrigem Lagerbestand.
- Produkte hinzufügen, bearbeiten und löschen, mit Bildupload, Rabattpreis, Varianten, Bestseller, Neuheit und Entwurf oder veröffentlicht.
- Startseite mit den veröffentlichten Produkten aus der Datenbank.

## Noch nicht gebaut

Warenkorb und Checkout, Stripe (braucht deine Stripe-Testschlüssel), Produktseiten, Suche und Filter, Favoriten, Verwaltung von Bestellungen, Kategorien, Mitarbeitern und Website-Inhalten (Tabellen und Rechte dafür sind im Schema schon angelegt), Rechtstexte und Cookie-Einstellungen.

## Vor dem Livegang

Impressum, Datenschutzerklärung, Widerrufsbelehrung, AGB, Cookie-Einwilligung und der Button „Zahlungspflichtig bestellen“ müssen ergänzt und rechtlich geprüft werden. Der Code wurde noch nicht gegen eine echte Supabase-Instanz getestet.
