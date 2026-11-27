5 SEKUND — PRZYPAŁ EDITION
==========================

To jest pełny projekt gry przeglądarkowej: pokoje na kod, do 20 osób, lobby,
6-sekundowe tury, odpowiedzi, głosowanie, punkty i ranking. Kamerki/mikrofony
są obsługiwane przez LiveKit. Hosting: Netlify. Baza i sekrety: Supabase.

WAŻNE: nie da się uruchomić prawdziwej gry online samym wrzuceniem plików na
Netlify. Trzeba jednorazowo skonfigurować Supabase i LiveKit oraz wkleić klucze
do ustawień Netlify. Nigdy nie wysyłaj nikomu klucza service_role ani LiveKit
API secret i nie wpisuj ich do app.js.

1. SUPABASE (baza gry)
---------------------
1) Wejdź na https://supabase.com/ i utwórz projekt.
2) Otwórz SQL Editor -> New query.
3) Otwórz plik schema.sql z tego projektu, skopiuj całość, wklej do SQL Editor
   i kliknij Run.
4) Wejdź w Project Settings -> API. Skopiuj Project URL oraz service_role key
   (sekretny klucz; nie anon/public key).

2. LIVEKIT (kamerki i mikrofony)
-------------------------------
1) Wejdź na https://cloud.livekit.io/ i utwórz projekt.
2) Skopiuj WebSocket URL (zwykle zaczyna się od wss://), API Key i API Secret.
3) Darmowy limit i warunki LiveKit mogą się zmieniać. Przy 20 osobach z kamerami
   sprawdź limity transferu/minut przed większą imprezą. Sama gra tekstowa działa
   bez skonfigurowanego LiveKit, ale wtedy kamerki nie będą działały.

3. NETLIFY
----------
1) Rozpakuj ZIP na komputerze.
2) Wejdź na https://app.netlify.com/ -> Add new site -> Import an existing project.
3) Najprościej wrzuć projekt do prywatnego repozytorium GitHub, a następnie
   połącz repozytorium z Netlify. Alternatywnie użyj Netlify CLI:
      npm install
      npx netlify login
      npx netlify init
      npx netlify deploy --prod
4) W ustawieniach strony Netlify otwórz Site configuration -> Environment
   variables i dodaj dokładnie te zmienne:
      SUPABASE_URL = Project URL z Supabase
      SUPABASE_SERVICE_ROLE_KEY = service_role key z Supabase
      LIVEKIT_URL = WebSocket URL z LiveKit (wss://...)
      LIVEKIT_API_KEY = API Key z LiveKit
      LIVEKIT_API_SECRET = API Secret z LiveKit
5) Po dodaniu zmiennych uruchom nowy deploy (Deploys -> Trigger deploy).
6) Otwórz adres strony Netlify. Utwórz pokój, skopiuj kod i wyślij go ekipie.

4. JAK GRAĆ
------------
- Jedna osoba tworzy pokój i jest hostem.
- Pozostali wpisują nick i kod pokoju.
- Minimum 2, maksimum 20 osób.
- Host klika „Odpalamy to”.
- Wylosowany gracz ma 6 sekund na odpowiedź.
- Reszta głosuje „Zaliczam” albo „Nie zaliczam”.
- Host klika „Następny gracz”. Większość głosów „Zaliczam” daje punkt.
- Po turze każdego gracza pokazuje się ranking. Host może zresetować grę.
- Kamera i mikrofon są opcjonalne; przeglądarka poprosi o pozwolenie.

5. TEST LOKALNY
---------------
Wymagany Node.js 20+.
   npm install
   npx netlify dev
Otwórz adres pokazany przez Netlify CLI (zwykle http://localhost:8888).
Lokalnie również potrzebujesz zmiennych środowiskowych Supabase i LiveKit.

UWAGI
-----
- Gra używa HTTPS na Netlify; dostęp do kamery/mikrofonu wymaga bezpiecznego
  kontekstu i zgody użytkownika.
- Stan pokoju jest odświeżany pollingiem co ok. 1,1 s. To wersja MVP, nie
  profesjonalny system turniejowy; równoczesne akcje wielu osób mogą czasem
  wymagać ponownego odświeżenia.
- Pokoje nie mają jeszcze automatycznego usuwania po zakończeniu.
- Nie podawaj nikomu sekretów z paneli usług.
