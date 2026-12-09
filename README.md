# getpos-web

Seit 09.12.2026 erneut deployt: Der gemeinsame Statistikclient ist mit den
übrigen Websites synchron; Getpos bleibt im bisherigen Modus ohne Login.

Seit 09.12.2026 deployt: Der gemeinsame Statistikclient bleibt für Getpos im
bisherigen Modus; die Website hat keinen Login und erfasst keine Anmeldefehler.
Der Modus wurde per HTTPS mit abgefangenen Analytics-Anfragen geprüft.

Seit 09.12.2026 deployt und per HTTPS geprüft: Die Statistik-Einstellungen stehen
im Footer neben Impressum und Datenschutz.

PHP-Teaser fuer die geplante Idee getpos Locate; seit 09.12.2026 auf
https://getpos.de veroeffentlicht und ueber HTTPS geprueft. Es gibt noch keinen
Standortdienst, keine Warteliste und keine API-Anbindung. Nach ausdruecklicher
Einwilligung werden Startseitenaufrufe ueber analytics.getai.de erfasst. Der
gemeinsame Client wird lokal ausgeliefert und nur auf https://getpos.de geladen;
auf Loopback und anderen Origins werden keine Ereignisse gesendet. Die Auswahl
ist widerrufbar; Global Privacy Control verhindert die Erfassung. Bilder und
Schriften werden nicht von externen Quellen geladen.

```sh
php -S 127.0.0.1:19093 -t .
```

Impressum und Datenschutzerklaerung enthalten die aus chat4me uebernommenen
Betreiberangaben; Hostingprotokolle, Aufbewahrung und rechtliche Vollstaendigkeit
sind noch zu pruefen. Der Teaser ist auf `noindex` gesetzt. Der Browser-Test hat
Analytics-Anfragen abgefangen; ein gespeichertes Live-Ereignis ist nicht bestaetigt.
Das Hosting verwendete bei der Pruefung PHP 7.4.33; diese nicht mehr unterstuetzte
Laufzeit muss auf eine unterstuetzte Version umgestellt werden. Deployment und
Pruefung sind im benachbarten `getpos-product` dokumentiert.

Bild: [Unsplash](https://unsplash.com/), lokal ausgeliefert; Quelldatei:
https://images.unsplash.com/photo-1519501025264-65ba15a82390.