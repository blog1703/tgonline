import ipaddress
import random
import re
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import parse_qs, urlparse

import requests
from bs4 import BeautifulSoup


DOMAIN_RE = re.compile(
    r'^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$'
)
# Подходит и для hex-секретов (обычные, dd..., ee...), и для base64/base64url
SECRET_RE = re.compile(r'^[A-Za-z0-9_=-]{16,256}$')


def is_valid_server(server: str) -> bool:
    """Проверяет, что server — это валидный IP или домен (отсекает Unknown и мусор)."""
    if not server or server in {'unknown', 'none', 'null', 'hidden', 'n/a'}:
        return False

    try:
        ipaddress.ip_address(server.strip('[]'))
        return True
    except ValueError:
        pass

    return len(server) <= 253 and bool(DOMAIN_RE.match(server))


def clean_and_build_proxy(server: str, port: str, secret: str) -> str | None:
    """Чистит и валидирует параметры, возвращая каноническую ссылку tg://proxy."""
    if not (server and port and secret):
        return None

    server = server.strip().lower()
    port = str(port).strip()
    # На всякий случай отрезаем прилипший @username в хвосте, регистр secret сохраняем (важно для base64)
    secret = secret.strip().split('@')[0].strip()

    if not is_valid_server(server):
        return None

    if not (port.isdigit() and 1 <= int(port) <= 65535):
        return None

    if not SECRET_RE.match(secret):
        return None

    return f"tg://proxy?server={server}&port={port}&secret={secret}"


def extract_proxy_from_url(raw_url: str) -> str | None:
    """Извлекает и нормализует прокси из ссылок tg://proxy и https://t.me/proxy."""
    parsed = urlparse(raw_url.strip())

    is_tg_proxy = parsed.scheme == 'tg' and parsed.netloc == 'proxy'
    is_web_proxy = (
        parsed.scheme in ('http', 'https')
        and parsed.netloc in ('t.me', 'telegram.me', 'telegram.dog')
        and parsed.path.rstrip('/') == '/proxy'
    )

    if not (is_tg_proxy or is_web_proxy):
        return None

    params = parse_qs(parsed.query)
    server = params.get('server', [''])[0]
    port = params.get('port', [''])[0]
    secret = params.get('secret', [''])[0]

    return clean_and_build_proxy(server, port, secret)


def get_proxies_from_channel(channel_name: str, limit: int = 30) -> list[str]:
    """Парсит прокси-ссылки из публичного Telegram-канала."""
    try:
        url = f"https://t.me/s/{channel_name}?r={random.randint(1, 1000000)}"
        print(f"Парсинг {url}...")

        headers = {
            'User-Agent': (
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                'AppleWebKit/537.36 (KHTML, like Gecko) '
                'Chrome/120.0.0.0 Safari/537.36'
            ),
            'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
            'Cache-Control': 'no-cache',
        }

        response = requests.get(url, headers=headers, timeout=15)
        response.encoding = 'utf-8'

        if response.status_code != 200:
            print(f"Ошибка HTTP: {response.status_code}")
            return []

        soup = BeautifulSoup(response.text, 'html.parser')
        proxy_links: set[str] = set()

        # Способ 1: ссылки из кнопок и текста (и tg://proxy, и https://t.me/proxy)
        for link in soup.find_all('a', href=True):
            proxy_link = extract_proxy_from_url(link['href'])
            if proxy_link:
                proxy_links.add(proxy_link)
                if len(proxy_links) >= limit:
                    break

        # Способ 2: добираем из текста сообщений, если не достигли лимита
        if len(proxy_links) < limit:
            messages = soup.find_all('div', class_='tgme_widget_message_text')
            for msg in messages:
                # separator='\n' не даёт тегам <br> склеивать строки
                text = msg.get_text(separator='\n')

                server_match = re.search(r'Server:\s*([^\s\n]+)', text, re.IGNORECASE)
                port_match = re.search(r'Port:\s*(\d+)', text, re.IGNORECASE)
                secret_match = re.search(r'Secret:\s*([^\s\n@]+)', text, re.IGNORECASE)

                if server_match and port_match and secret_match:
                    proxy_link = clean_and_build_proxy(
                        server_match.group(1),
                        port_match.group(1),
                        secret_match.group(1),
                    )
                    if proxy_link:
                        proxy_links.add(proxy_link)
                        if len(proxy_links) >= limit:
                            break

        print(f"Найдено {len(proxy_links)} валидных прокси в канале @{channel_name}")
        return list(proxy_links)

    except Exception as e:
        print(f"Ошибка при парсинге @{channel_name}: {e}")
        return []


def get_moscow_time() -> datetime:
    """Возвращает текущее время по Москве."""
    utc_now = datetime.now(timezone.utc)
    moscow_tz = timezone(timedelta(hours=3))
    return utc_now.astimezone(moscow_tz)


def main():
    channels = [
        'ProxyMTProto',
        'TProxyRU',
    ]

    all_proxies: list[str] = []

    for channel in channels:
        print(f"\n🚀 Парсинг канала @{channel}...")
        proxies = get_proxies_from_channel(channel, limit=40)
        all_proxies.extend(proxies)
        time.sleep(3)

    # Убираем дубликаты
    unique_proxies = sorted(set(all_proxies))

    if unique_proxies:
        moscow_time = get_moscow_time()
        time_str = moscow_time.strftime('%Y-%m-%d %H:%M:%S')

        content = f"# Updated: {time_str} (MSK)\n"
        content += f"# Total proxies: {len(unique_proxies)}\n"
        content += f"# Sources: {', '.join(channels)}\n"
        content += "\n"
        content += "\n".join(unique_proxies)

        with open('proxies.txt', 'w', encoding='utf-8') as f:
            f.write(content)

        print(f"\n✅ Сохранено {len(unique_proxies)} уникальных прокси в файл proxies.txt")
        print(f"   Время обновления: {time_str} (MSK)")
        print(f"   Источники: {', '.join(channels)}")

        print("\n📋 Примеры (первые 5):")
        for i, p in enumerate(unique_proxies[:5]):
            display = p[:80] + "..." if len(p) > 80 else p
            print(f"   {i + 1}. {display}")
    else:
        print("\n❌ Прокси не найдены, файл не обновлён")


if __name__ == "__main__":
    main()
