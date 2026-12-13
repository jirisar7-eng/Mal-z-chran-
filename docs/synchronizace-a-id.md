# Synchronizace a jednotná ID Synthesis

Verze 1.18.22, stav LOCAL_TESTED. Nic z toho není nasazené, dokud
Jiří neschválí konkrétní verzi.

## ID schéma

Vychází z konvencí v Notion knihách Synthesis:

- čitelný prefix typu: `SYN-BACKUP-001`, `SYN-DEPLOY-004`,
  `SYN-PLUGIN-001`, `SYN-MINI-GOV-REPO-PROTECTION-001`,
  `ARK-BLD-001`, `EVD-YYYYMMDD-NNN`, `CMD-…`, `CAP-…`
  (stránky „16 — CODE-ID + COMMAND-ID", „Synthesis CMS mini",
  „23/G — Parametrický BIM registr");
- neměnné unikátní ID instance záznamu, duplicitní ID je chyba
  („Task Capsule Identity & Registry Foundation": `capsule_id`
  unikátní neměnný identifikátor, `task_id` logický identifikátor);
- entity s UUID a synchronizačními metadaty („Synthesis —
  Modulární Android platforma, AI a GitHub architektura").

Sekvenční číslo jako `SYN-BACKUP-001` nejde přidělovat offline na
více zařízeních bez kolizí, proto záznamy aplikace nesou UUID:

```
SYN-SAM-<TYP>-<uuid>
SYN-SAM-PROFILE-…    profil dítěte
SYN-SAM-SCENARIO-…   vlastní situace
SYN-SAM-DOCUMENT-…   synchronizační dokument na serveru
SYN-SAM-DEVICE-…     zařízení (náhodné, bez osobních údajů)
SYN-SAM-CONSENT-…    záznam souhlasu
SYN-SAM-EVENT-…      událost synchronizace
```

Pravidla: ID je stabilní a globálně unikátní, nikdy se nerecykluje,
smazaný záznam drží tombstone (`deletedAt`) se stejným ID, nové
záznamy vždy dostanou nové UUID. Staré ID (`p1`, `custom_<čas>`)
se při migraci přemapují a odkazy v pokroku, odznacích a aktivním
profilu se přepíšou. Vestavěné scénáře a odznaky mají stabilní
slovní ID z katalogu aplikace (nejsou to uživatelské záznamy),
stejně jako `SYN-RULEBOOK-ROOT` v Notionu.

## Synchronizace

- Lokální data primární, aplikace plně offline a bez účtu.
- Opt-in pro přihlášeného rodiče s ověřeným e-mailem, vlastní
  souhlas `sync_storage` oddělený od `server_ai`; záznam souhlasu
  s časem a verzí znění.
- Synchronizuje se: profily vč. krizové karty, pokrok, odznaky,
  vlastní situace, nastavení bez citlivých klíčů. Nikdy AI klíče,
  rodičovský PIN, session, aktivní profil.
- Dokumentový model `sync_documents` (profiles / progress /
  badges / custom_scenarios / settings) s verzováním a 409.
  Slučování: pokrok a odznaky bez ztráty (max / sjednocení),
  profily a situace po záznamech podle `updatedAt` s tombstony,
  nastavení poslední zápis.
- První zapnutí: sloučit (výchozí) / server / zařízení.
- Offline fronta (dirty dokumenty), pokus při změně, startu,
  návratu online i do popředí a každých 15 minut; selhání nikdy
  neblokuje trénink, stav vidí rodič v nastavení účtu.
- Odvolání souhlasu = okamžitý výmaz sync dokumentů ze serveru,
  výmaz účtu maže i sync dokumenty a záznamy souhlasů, export
  JSON rodiči (`GET /api/sync/export`).
- Backend: validace tvaru a ID, rekurzivní zákaz citlivých klíčů,
  limit těla 256 kB jen pro sync, rate limit 60/min, bez souhlasu
  403, cizí uživatel dokumenty nevidí, admin sync data nečte,
  payload nikdy do logů.

Právní revize podmínek stále čeká; produkční migrace proběhne až
s nasazením schválené verze.
