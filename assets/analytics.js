const eventTypes = {
    page_view: 'de.getai.web.page-view.v1', login: 'de.getai.account.login.v1', login_failed: 'de.getai.account.login-failed.v1', registration: 'de.getai.account.registration.v1',
    download_click: 'de.getai.download.clicked.v1', product_click_chat4me: 'de.getai.product.chat4me.clicked.v1',
    product_click_buttle: 'de.getai.product.buttle.clicked.v1', product_click_powermesh: 'de.getai.product.powermesh.clicked.v1',
};
const downloadIds = { chat4me: ['chat4me-chrome-standard', 'chat4me-edge-standard', 'chat4me-firefox-standard'], powermesh: ['powermesh-homeassistant'] };

export function externalReferrer(referrer, currentUrl) {
    try {
        const source = new URL(referrer);
        const current = new URL(currentUrl);
        const host = source.hostname.toLowerCase();
        const own = current.hostname.toLowerCase();
        if (!['http:', 'https:'].includes(source.protocol) || source.username || source.password ||
            !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host) || host.length > 253 ||
            /\.(?:local|localhost|internal|lan|home|invalid)$/.test(host) ||
            host === own || host.endsWith(`.${own}`) || own.endsWith(`.${host}`)) return undefined;
        return host;
    } catch { return undefined; }
}

export async function recordAnalytics({ endpoint, site, page, event, consent, visitor, download, extended, referrer }) {
    if (consent !== true || globalThis.navigator?.globalPrivacyControl === true) {
        return false;
    }
    const hosts = { getai: 'getai.de', envmap: 'envmap.de', chat4me: 'chat4me.de', buttle: 'buttle.de', powermesh: 'powermesh.de' };
    if (globalThis.location?.hostname && hosts[site] && globalThis.location.hostname !== hosts[site]) return false;

    try {
        const type = eventTypes[event];
        if (!type || !globalThis.crypto?.randomUUID || event === 'download_click' && !downloadIds[site]?.includes(download)) return false;
        if (event === 'login_failed' && visitor !== undefined) return false;
        const payload = { site, page, event };
        if (extended === true && event === 'page_view') {
            payload.extended = true;
            if (referrer) payload.referrer = referrer;
        }
        if (event === 'download_click') payload.download = download;
        if (visitor !== undefined) {
            if (!/^[a-f0-9]{64}$/.test(visitor)) return false;
            payload.visitor = visitor;
        }
        const response = await fetch(endpoint, {
            method: 'POST',
            credentials: 'omit',
            headers: { 'Content-Type': 'application/cloudevents+json' },
            body: JSON.stringify({ specversion: '1.0', id: globalThis.crypto.randomUUID(), source: `urn:getai:web:${site}`, type,
                datacontenttype: 'application/json', dataschema: 'https://analytics.getai.de/schemas/web-event-v1.json', data: payload }),
            referrerPolicy: 'no-referrer',
            redirect: 'error',
            keepalive: true,
        });
        return response.status === 204;
    } catch {
        return false;
    }
}

export function initializeTracking({
    site,
    page,
    successEvent = '',
    documentRef = globalThis.document,
    storage,
    privacyControl = () => globalThis.navigator?.globalPrivacyControl === true,
    send = recordAnalytics,
    random = globalThis.crypto,
    now = Date.now,
    extendedTracking = true,
} = {}) {
    if (!/^[a-z0-9_]{1,40}$/.test(site) || (page !== '' && !/^[a-z0-9_]{1,40}$/.test(page))) return;
    try { storage ??= globalThis.localStorage; } catch { storage = null; }
    const version = extendedTracking ? 'v5' : 'v3';
    const choiceKey = `${site}.analytics.consent.${version}`;
    const visitorKey = `${site}.analytics.visitor.${version}`;
    try {
        storage?.removeItem?.(`${site}.analytics.visitor.v2`);
        storage?.removeItem?.(`${site}.analytics.consent.v2`);
        if (extendedTracking) {
            storage?.removeItem?.(`${site}.analytics.visitor.v3`);
            storage?.removeItem?.(`${site}.analytics.consent.v3`);
            storage?.removeItem?.(`${site}.analytics.visitor.v4`);
            storage?.removeItem?.(`${site}.analytics.consent.v4`);
        }
    } catch {}
    const lifetime = 30 * 86400000;
    const blocked = () => typeof privacyControl === 'function' ? privacyControl() : privacyControl;
    const read = key => {
        try { return JSON.parse(storage?.getItem(key) ?? 'null'); } catch { return null; }
    };
    const removeVisitor = () => { try { storage?.removeItem(visitorKey); } catch {} };
    let choice = read(choiceKey);
    let allowed = typeof choice?.allowed === 'boolean' && now() >= choice.savedAt && now() - choice.savedAt < lifetime ? choice.allowed : null;
    let visitor = null;
    if (blocked() || allowed !== true) removeVisitor();
    const events = new Set(['page_view', 'login', 'login_failed', 'registration', 'download_click',
        'product_click_chat4me', 'product_click_buttle', 'product_click_powermesh']);
    const visitorId = () => {
        if (visitor && now() - visitor.savedAt < lifetime) return visitor.id;
        const stored = read(visitorKey);
        if (/^[a-f0-9]{64}$/.test(stored?.id) && now() >= stored.savedAt && now() - stored.savedAt < lifetime) {
            visitor = stored;
            return visitor.id;
        }
        if (!random?.getRandomValues) return undefined;
        const bytes = random.getRandomValues(new Uint8Array(32));
        visitor = { id: Array.from(bytes, value => value.toString(16).padStart(2, '0')).join(''), savedAt: now() };
        try { storage?.setItem(visitorKey, JSON.stringify(visitor)); } catch {}
        return visitor.id;
    };
    const track = (event, download) => {
        if (!page || !events.has(event)) return;
        if (event === 'login_failed' && !extendedTracking) return;
        if (event === 'download_click' && !downloadIds[site]?.includes(download)) return;
        const current = read(choiceKey);
        if (blocked() || allowed !== true || (storage && current?.allowed !== true) ||
            now() - (current?.savedAt ?? choice?.savedAt ?? now()) >= lifetime) {
            removeVisitor();
            visitor = null;
            return;
        }
        const id = event === 'login_failed' ? undefined : visitorId();
        const referrer = extendedTracking && event === 'page_view' ? externalReferrer(documentRef.referrer, documentRef.location?.href) : undefined;
        void Promise.resolve(send({ endpoint: 'https://analytics.getai.de/collect.php', site, page, event, consent: true,
            ...(id ? { visitor: id } : {}), ...(event === 'download_click' ? { download } : {}),
            ...(extendedTracking && event === 'page_view' ? { extended: true, ...(referrer ? { referrer } : {}) } : {}) })).catch(() => {});
    };
    let panel = documentRef.querySelector('[data-analytics-consent]');
    if (!panel) {
        const english = documentRef.documentElement?.lang?.toLowerCase().startsWith('en');
        panel = documentRef.createElement('section');
        panel.setAttribute('data-analytics-consent', '');
        panel.setAttribute('role', 'region');
        panel.setAttribute('aria-label', english ? 'Statistics settings' : 'Statistik-Einstellungen');
        panel.className = 'analytics-consent';
        panel.dataset.analyticsSite = site;
        panel.dataset.labelReject = english ? 'Decline' : 'Ablehnen';
        panel.dataset.labelClose = english ? 'Close' : 'Schließen';
        panel.innerHTML = english
            ? '<div class="analytics-consent-copy"><h2>Voluntary usage statistics</h2><p>With your consent, you help us improve this service. You can change your decision at any time. Further information is available in our <a href="/datenschutz.php">privacy notice</a>.</p><p data-consent-gpc hidden>Global Privacy Control prevents collection.</p></div><div class="analytics-consent-actions"><button type="button" data-consent-reject>Decline</button><button type="button" data-consent-accept>Accept</button></div>'
            : '<div class="analytics-consent-copy"><h2>Freiwillige Nutzungsstatistik</h2><p>Mit Ihrer Zustimmung helfen Sie uns, dieses Angebot zu verbessern. Sie können Ihre Entscheidung jederzeit ändern. Weitere Informationen finden Sie in unserer <a href="/datenschutz.php">Datenschutzerklärung</a>.</p><p data-consent-gpc hidden>Global Privacy Control verhindert die Erfassung.</p></div><div class="analytics-consent-actions"><button type="button" data-consent-reject>Ablehnen</button><button type="button" data-consent-accept>Zustimmen</button></div>';
        if (site === 'powermesh') panel.querySelector('a').setAttribute('href', '/?r=security');
        if (site === 'buttle') {
            panel.querySelector('a').setAttribute('href', '#privacy');
            panel.querySelector('a').setAttribute('data-action', 'privacy');
        }
        documentRef.body.append(panel);
    }
    if (extendedTracking) {
        const english = documentRef.documentElement?.lang?.toLowerCase().startsWith('en');
        const copy = documentRef.createElement('p');
        copy.textContent = english ? 'Where offered, unsuccessful sign-ins are also counted with your consent, without a browser identifier or location.' : 'Soweit angeboten, werden mit Ihrer Zustimmung auch fehlgeschlagene Anmeldungen ohne Browserkennung oder Standort gezählt.';
        panel.querySelector('.analytics-consent-copy').append(copy);
    }
    const accept = panel.querySelector('[data-consent-accept]');
    const reject = panel.querySelector('[data-consent-reject]');
    const gpc = panel.querySelector('[data-consent-gpc]');
    if (gpc) gpc.hidden = !blocked();
    accept.disabled = blocked();
    reject.textContent = blocked() ? (panel.dataset?.labelClose || 'Schließen') : (panel.dataset?.labelReject || 'Ablehnen');
    panel.hidden = blocked() || allowed !== null;
    const save = value => {
        allowed = value;
        choice = { allowed: value, savedAt: now() };
        try { storage?.setItem(choiceKey, JSON.stringify(choice)); } catch {}
        if (!value) { removeVisitor(); visitor = null; }
        panel.hidden = true;
    };
    accept.addEventListener('click', () => {
        if (blocked()) { panel.hidden = true; return; }
        if (allowed === true && now() >= choice?.savedAt && now() - choice.savedAt < lifetime) {
            panel.hidden = true;
            return;
        }
        save(true);
        track('page_view');
    });
    reject.addEventListener('click', () => save(false));
    for (const button of documentRef.querySelectorAll('[data-consent-open]')) {
        button.addEventListener('click', event => { event?.preventDefault(); panel.hidden = false; });
    }
    documentRef.addEventListener('click', event => {
        if (event.target?.closest?.('[data-consent-open]')) {
            event.preventDefault();
            panel.hidden = false;
        }
    }, true);
    documentRef.addEventListener('getai:analytics', event => track(event.detail?.event, event.detail?.download));
    if (downloadIds[site]) documentRef.addEventListener('click', event => {
        if (event.defaultPrevented || event.button > 0) return;
        const link = event.target?.closest?.('a[href]');
        if (!link || link.getAttribute?.('aria-disabled') === 'true') return;
        let artifact = link.dataset?.analyticsDownload;
        try {
            const url = new URL(link.href, documentRef.location?.href);
            if (site === 'chat4me' && url.origin === 'https://chat4me.de') {
                const browser = url.pathname.match(/^\/downloads\/chat4me-(chrome|edge|firefox)\.zip$/)?.[1];
                if (browser) artifact = `chat4me-${browser}-standard`;
            }
        } catch { return; }
        if (downloadIds[site].includes(artifact)) track('download_click', artifact);
    });
    if (allowed === true && !blocked()) {
        track('page_view');
        if (successEvent) track(successEvent);
    }
    if (site === 'getai') {
        const products = { 'chat4me.de': 'product_click_chat4me', 'buttle.de': 'product_click_buttle', 'powermesh.de': 'product_click_powermesh' };
        documentRef.addEventListener('click', event => {
            const link = event.target?.closest?.('a[href]');
            if (!link) return;
            try { track(products[new URL(link.href, documentRef.location?.href).hostname.replace(/^www\./, '')]); } catch {}
        });
    }
    return { track };
}

if (typeof document !== 'undefined') {
    const script = document.querySelector('script[data-analytics-site]');
    if (script) initializeTracking({ site: script.dataset.analyticsSite, page: script.dataset.analyticsPage,
        successEvent: script.dataset.analyticsEvent, extendedTracking: script.dataset.analyticsExtended !== 'false' });
}