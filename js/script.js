(function () {
    const PROXY_LIST_URL = 'https://blog1703.github.io/tgonline/proxies.txt';
    const FETCH_TIMEOUT = 10000;
    const AUTO_REFRESH_INTERVAL = 30 * 60 * 1000;

    let cachedProxies = [];
    let currentIndex = -1;
    let currentProxyUrl = '';
    let isLoading = false;
    let lastContentHash = '';
    let statusTimer = null;

    const getProxyBtn = document.getElementById('getProxyBtn');
    const resultArea = document.getElementById('resultArea');
    const proxyLinkDiv = document.getElementById('proxyLink');
    const connectBtn = document.getElementById('connectBtn');
    const statusMsg = document.getElementById('statusMsg');
    const updateTimeSpan = document.getElementById('updateTime');
    const totalCountSpan = document.getElementById('totalCount');
    const attemptNumSpan = document.getElementById('attemptNum');
    const totalNumSpan = document.getElementById('totalNum');

    function simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        return hash.toString();
    }

    function setStatus(text, isHtml = false) {
        if (!statusMsg) return;
        clearTimeout(statusTimer);
        if (isHtml) {
            statusMsg.innerHTML = text;
        } else {
            statusMsg.textContent = text;
        }
    }

    function setTempStatus(text, fallback = 'Готово', delay = 2000) {
        setStatus(text);
        statusTimer = setTimeout(() => {
            if (statusMsg && statusMsg.textContent === text) {
                statusMsg.textContent = fallback;
            }
        }, delay);
    }

    function isValidProxyLink(line) {
        if (!line.startsWith('tg://proxy?')) return false;
        const query = line.slice('tg://proxy?'.length);
        const params = new URLSearchParams(query);
        const server = (params.get('server') || '').trim();
        const port = (params.get('port') || '').trim();
        const secret = (params.get('secret') || '').trim();

        if (!server || server.toLowerCase() === 'unknown' || server.includes(':')) return false;
        const portNum = Number(port);
        if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) return false;
        if (!secret || secret.includes('@')) return false;

        return true;
    }

    async function fetchTextWithTimeout(url, timeout = FETCH_TIMEOUT) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const bustUrl = `${url}?t=${Date.now()}`;
            const response = await fetch(bustUrl, {
                signal: controller.signal,
                cache: 'no-store'
            });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return await response.text();
        } finally {
            clearTimeout(timeoutId);
        }
    }

    async function loadProxies({ silent = false, force = false } = {}) {
        if (isLoading) return false;
        isLoading = true;

        if (!silent) {
            setStatus('<span class="loader"></span> Загрузка...', true);
            if (getProxyBtn) getProxyBtn.disabled = true;
        }

        try {
            const text = await fetchTextWithTimeout(PROXY_LIST_URL);
            const newHash = simpleHash(text);

            if (!force && lastContentHash === newHash && cachedProxies.length > 0) {
                if (!silent) setStatus('Список актуален');
                return true;
            }

            const proxies = text
                .split(/\r?\n/)
                .map(line => line.trim())
                .filter(isValidProxyLink);

            if (!proxies.length) {
                throw new Error('Список пуст');
            }

            lastContentHash = newHash;
            cachedProxies = proxies;
            currentIndex = -1;

            const updateMatch = text.match(/# Updated:\s*(.+)/);
            if (updateMatch && updateTimeSpan) {
                updateTimeSpan.textContent = 'Обновлено: ' + updateMatch[1].trim();
            }

            if (totalCountSpan) totalCountSpan.textContent = proxies.length;
            if (totalNumSpan) totalNumSpan.textContent = proxies.length;

            if (silent) {
                setTempStatus('Список обновлён');
            } else {
                setStatus('Готово');
            }

            return true;
        } catch (err) {
            if (!silent) {
                const msg = err.name === 'AbortError'
                    ? 'Ошибка: таймаут загрузки'
                    : 'Ошибка загрузки';
                setStatus(msg);
            }
            return false;
        } finally {
            if (!silent && getProxyBtn) getProxyBtn.disabled = false;
            isLoading = false;
        }
    }

    function showNextProxy() {
        if (!cachedProxies.length) return false;

        currentIndex = (currentIndex + 1) % cachedProxies.length;
        currentProxyUrl = cachedProxies[currentIndex];

        if (proxyLinkDiv) proxyLinkDiv.textContent = currentProxyUrl;
        if (attemptNumSpan) attemptNumSpan.textContent = currentIndex + 1;

        if (connectBtn && connectBtn.tagName === 'A') {
            connectBtn.removeAttribute('target');
            connectBtn.href = currentProxyUrl;
        }

        return true;
    }

    async function handleGetProxy() {
        if (isLoading) {
            setStatus('Загрузка, подождите...');
            return;
        }

        if (!cachedProxies.length) {
            if (getProxyBtn) {
                getProxyBtn.disabled = true;
                getProxyBtn.innerHTML = '<span class="loader"></span> Поиск';
            }
            const loaded = await loadProxies();
            if (getProxyBtn) {
                getProxyBtn.disabled = false;
                getProxyBtn.textContent = 'Получить рабочий connect';
            }
            if (!loaded) return;
        }

        if (showNextProxy()) {
            if (resultArea) resultArea.style.display = 'block';
            setStatus('Готово');
        } else {
            setStatus('Нет доступных');
        }
    }

    async function copyToClipboard(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (err) {
            // падаем на фоллбэк ниже
        }

        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();

        let success = false;
        try {
            success = document.execCommand('copy');
        } catch (err) {
            success = false;
        } finally {
            document.body.removeChild(textarea);
        }
        return success;
    }

    if (proxyLinkDiv) {
        proxyLinkDiv.addEventListener('click', async () => {
            if (!currentProxyUrl) return;
            const ok = await copyToClipboard(currentProxyUrl);
            setTempStatus(ok ? '✅ Ссылка скопирована!' : '❌ Ошибка копирования');
        });
    }

    if (connectBtn) {
        connectBtn.addEventListener('click', (e) => {
            if (!currentProxyUrl) return;
            e.preventDefault();
            window.location.href = currentProxyUrl;
        });
    }

    if (getProxyBtn) {
        getProxyBtn.addEventListener('click', handleGetProxy);
    }

    setInterval(() => {
        if (!document.hidden) {
            loadProxies({ silent: true });
        }
    }, AUTO_REFRESH_INTERVAL);

    loadProxies();

    document.querySelectorAll('.faq-question').forEach(item => {
        item.addEventListener('click', () => {
            item.parentElement.classList.toggle('active');
        });
    });

    const burgerIcon = document.getElementById('burgerIcon');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeMenu = document.getElementById('closeMenu');

    if (burgerIcon && mobileMenu) {
        const toggleMenu = () => mobileMenu.classList.toggle('show');
        burgerIcon.addEventListener('click', toggleMenu);
        if (closeMenu) closeMenu.addEventListener('click', toggleMenu);
        mobileMenu.addEventListener('click', (e) => {
            if (e.target === mobileMenu) toggleMenu();
        });
    }
})();
