# MTProto для Telegram — автообновляемый список серверов

Открытый проект с автоматическим парсером и валидатором MTProto-серверов для Telegram. Список обновляется по расписанию через GitHub Actions, очищается от невалидных записей и доступен как прямо здесь, так и через веб-интерфейс.

### Быстрый доступ
* **Веб-интерфейс для подключения в 1 клик:** [Открыть сервис (GitHub Pages)](https://blog1703.github.io/tgonline/)
* **Полный список серверов (`proxies.txt`):** [Открыть файл](https://blog1703.github.io/tgonline/proxies.txt)

---

## Свежие MTProto-серверы

<!-- PROXIES_START -->
Последнее обновление: **2026-12-18 01:39:41 (MSK)** | Всего в списке: **53**

| # | Сервер | Порт | Подключение |
| :-: | :--- | :-: | :-: |
| 1 | `62.60.223.25` | `8080` | [Подключиться](https://t.me/proxy?server=62.60.223.25&port=8080&secret=EERighJJvXrFGRMCIMJdCQ) |
| 2 | `62.60.223.15` | `8080` | [Подключиться](https://t.me/proxy?server=62.60.223.15&port=8080&secret=EERighJJvXrFGRMCIMJdCQ) |
| 3 | `62.60.223.20` | `8080` | [Подключиться](https://t.me/proxy?server=62.60.223.20&port=8080&secret=EERighJJvXrFGRMCIMJdCQ) |
| 4 | `media.mkim.click` | `443` | [Подключиться](https://t.me/proxy?server=media.mkim.click&port=443&secret=ee2dfa3526fc70b7abd7a09eade6ccea1f61732e6d6b696d2e636c69636b) |
| 5 | `web.mtp-roto.info` | `8443` | [Подключиться](https://t.me/proxy?server=web.mtp-roto.info&port=8443&secret=EERighJJvXrFGRMCIMjdCQ) |
| 6 | `media.kimt.click` | `443` | [Подключиться](https://t.me/proxy?server=media.kimt.click&port=443&secret=ee1b153cf06dbd43c6085c359a6702eb936d61782e6b696d742e636c69636b) |
| 7 | `apple.brenktech.com` | `8443` | [Подключиться](https://t.me/proxy?server=apple.brenktech.com&port=8443&secret=ee801b67c6a7ac77c031e32ba25b8381006170706c652e6272656e6b746563682e636f6d) |
| 8 | `tg.veter-vpn.click` | `443` | [Подключиться](https://t.me/proxy?server=tg.veter-vpn.click&port=443&secret=83e8079788d28caf7f76b88e295ba451) |
| 9 | `anchorpolar.brenktech.com` | `8443` | [Подключиться](https://t.me/proxy?server=anchorpolar.brenktech.com&port=8443&secret=ee801b67c6a7ac77c031e32ba25b838100616e63686f72706f6c61722e6272656e6b746563682e636f6d) |
| 10 | `85.133.196.45` | `8443` | [Подключиться](https://t.me/proxy?server=85.133.196.45&port=8443&secret=EERighJJvXrFGRMCIMJdCQ) |
| 11 | `yyfdchiyf.co.uk` | `443` | [Подключиться](https://t.me/proxy?server=yyfdchiyf.co.uk&port=443&secret=EERighJJvXrFGRMCIMJdCQ) |
| 12 | `85.133.196.50` | `8443` | [Подключиться](https://t.me/proxy?server=85.133.196.50&port=8443&secret=EERighJJvXrFGRMCIMJdCQ) |
| 13 | `45.94.31.240` | `443` | [Подключиться](https://t.me/proxy?server=45.94.31.240&port=443&secret=EERighJJvXrFGRMCIMJdCQ) |
| 14 | `ru-download.antenna-mzt.live` | `443` | [Подключиться](https://t.me/proxy?server=ru-download.antenna-mzt.live&port=443&secret=eef97c7439529552d91724a5156037228c72752d646f776e6c6f61642e616e74656e6e612d6d7a742e6c697665) |
| 15 | `185.19.40.108` | `4455` | [Подключиться](https://t.me/proxy?server=185.19.40.108&port=4455&secret=dd104462821249bd7ac519130220c25d09) |
<!-- PROXIES_END -->

> Если ссылка `t.me` не открывается в браузере вашего провайдера, воспользуйтесь [веб-интерфейсом](https://blog1703.github.io/tgonline/) — там выдаются прямые ссылки `tg://proxy`.

---

## Как подключить MTProto в Telegram

1. Нажмите **«Подключиться»** в таблице выше или перейдите на [страницу сервиса](https://blog1703.github.io/tgonline/).
2. Подтвердите добавление прокси в открывшемся окне Telegram.
3. Если сервер перегружен или недоступен — выберите следующий вариант из списка.

---

## Как устроен проект

* **Сбор и валидация (Python):** парсер собирает свежие MTProto-ссылки (`tg://proxy` и `https://t.me/proxy`), нормализует их, отсекает битые порты, заглушки и мусор, обновляя `proxies.txt` и таблицу в `README.md`.
* **Автоматизация (GitHub Actions):** workflow запускает скрипт по расписанию и автоматически публикует обновления.
* **Фронтенд (HTML / CSS / JS):** статическая страница на GitHub Pages подгружает свежий `proxies.txt` без кэширования и обновляет список в фоне.
