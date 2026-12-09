<?php
declare(strict_types=1);
$titles = ['impressum' => 'Impressum', 'datenschutz' => 'Datenschutz'];
if (!isset($legalPage, $titles[$legalPage])) {
    http_response_code(404);
    exit;
}
?>
<!doctype html>
<html lang="de">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title><?= htmlspecialchars($titles[$legalPage], ENT_QUOTES, 'UTF-8') ?> | getpos</title>
    <link rel="stylesheet" href="assets/style.css">
    <link rel="stylesheet" href="assets/analytics.css">
    <script type="module" src="assets/tracking.js?v=20261209-2" data-analytics-site="getpos" data-analytics-page="" data-analytics-extended="false"></script>
</head>
<body>
    <header class="header"><a class="brand" href="./">get<span>pos</span><span class="brand-dot">.</span></a><a class="header-link legal-back" href="./">Zur Startseite <span aria-hidden="true">↗</span></a></header>
    <main class="legal-content">
        <?php if ($legalPage === 'impressum'): ?>
        <p class="kicker">KONTAKT UND ANBIETER</p>
        <h1>Impressum</h1>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>Maximilian Risch<br>Ganschower Str. 3<br>18276 Zehna<br>Deutschland</p>
        <h2>Kontakt</h2>
        <p>E-Mail: <a href="mailto:kontakt@chat4me.de">kontakt@chat4me.de</a></p>
        <?php else: ?>
        <p class="kicker">TRANSPARENT UND VERSTÄNDLICH</p>
        <h1>Datenschutz</h1>
        <p>Stand: 8. Dezember 2026. Diese Hinweise gelten für den getpos-Teaser. Ein Standortdienst, eine Warteliste und Nutzerkonten sind nicht verfügbar.</p>
        <h2>Verantwortlicher und Kontakt</h2>
        <p>Maximilian Risch<br>Ganschower Str. 3<br>18276 Zehna<br>Deutschland<br>E-Mail: <a href="mailto:kontakt@chat4me.de">kontakt@chat4me.de</a></p>
        <h2>Website und Hosting</h2>
        <p>Die Website wird bei netcup GmbH, Emmy-Noether-Straße 10, 76131 Karlsruhe, gehostet. Bei jedem Aufruf werden technisch notwendige Verbindungsdaten wie die IP-Adresse verarbeitet. Zugriffs- und Fehlerprotokolle können außerdem Zeitpunkt, angeforderte Dateien, Browserangaben und Herkunft enthalten. Die konkreten Protokoll- und Aufbewahrungsfristen sowie Vertragsregelungen und Backups beim Hosting sind noch zu prüfen.</p>
        <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist die sichere und zuverlässige Bereitstellung der Website.</p>
        <h2>Freiwillige Nutzungsstatistik</h2>
        <p>Nur nach Ihrer ausdrücklichen Einwilligung wird der Aufruf der Startseite an unseren bei netcup betriebenen Dienst analytics.getai.de übermittelt. Dabei werden eine feste Website- und Seitenkennung, das Ereignis und eine zufällige, nur für getpos verwendete Browserkennung übertragen. Keine vollständigen URLs, Formularinhalte oder Standortanfragen werden als Ereignisdaten gesendet. Es werden keine produktübergreifenden Profile erstellt. Die Verarbeitung ist pseudonym, nicht garantiert anonym.</p>
        <p>Die Auswahl und die zufällige Kennung werden im lokalen Browserspeicher abgelegt und gelten höchstens 30 Tage. Über „Statistik-Einstellungen“ können Sie Ihre Entscheidung jederzeit ändern oder widerrufen. Ein Widerruf beendet zukünftige Übertragungen und entfernt die Kennung. Global Privacy Control verhindert die Erfassung. Sie können gespeicherte Daten auch über Ihre Browsereinstellungen löschen.</p>
        <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. a DSGVO und für den Zugriff auf Ihr Endgerät § 25 Abs. 1 TDDDG. Die Einwilligung ist freiwillig und kann mit Wirkung für die Zukunft widerrufen werden.</p>
        <p>Der Analytics-Server erhält bei einer Übertragung technisch die Verbindungs-IP und Browserangaben. Soweit aktiviert, wird die IP für eine ungefähre Standortzuordnung kurzfristig auf ein IPv4-/24- beziehungsweise IPv6-/48-Netz gekürzt und lokal mit einer GeoLite2-Datenbank ausgewertet. Die vollständige IP-Adresse wird nicht in der Analytics-Datenbank gespeichert; Hosting-Protokolle sind davon getrennt. Gespeichert werden Tageszähler und, soweit bestimmbar, Land und Stadt. Pseudonyme Tageszähler sollen höchstens 30 Tage, reine Ereignisaggregate 180 Tage aufbewahrt werden. Die Löschung setzt einen eingerichteten und kontrollierten Wartungsjob voraus; andernfalls ist eine längere Aufbewahrung möglich. Serverlogs und Backups sind gesondert zu betrachten.</p>
        <p>Der getpos-Teaser übermittelt keine zusätzlichen Browser- oder Betriebssystemkategorien und keine Herkunftsdomains an die Statistik. Ohne Zustimmung oder bei Global Privacy Control werden keine Statistikereignisse gesendet.</p>
        <h2>Kontakt per E-Mail</h2>
        <p>Wenn Sie uns per E-Mail kontaktieren, verarbeiten wir Ihre Angaben zur Bearbeitung Ihrer Anfrage und für Anschlussfragen. Rechtsgrundlage ist je nach Anfrage Art. 6 Abs. 1 lit. b oder lit. f DSGVO. Wir löschen die Angaben, wenn sie hierfür nicht mehr benötigt werden und keine gesetzlichen Aufbewahrungspflichten entgegenstehen. Auch beim E-Mail-Anbieter können Verbindungs- und Zustelldaten entstehen.</p>
        <h2>Ihre Rechte</h2>
        <p>Sie haben im Rahmen der gesetzlichen Voraussetzungen Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie ein Widerspruchsrecht. Eine Einwilligung können Sie jederzeit für die Zukunft widerrufen. Wenden Sie sich dazu an die oben genannte Kontaktadresse.</p>
        <p>Außerdem haben Sie das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren.</p>
        <?php endif; ?>
    </main>
    <footer><a class="brand" href="./">get<span>pos</span><span class="brand-dot">.</span></a><p>Standort neu gedacht.</p><nav aria-label="Rechtliches"><a href="impressum.php">Impressum</a><a href="datenschutz.php">Datenschutz</a><a href="datenschutz.php" data-consent-open>Statistik-Einstellungen</a></nav></footer>
</body>
</html>