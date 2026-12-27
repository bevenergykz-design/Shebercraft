# nurlikhin.kz, новая версия

Статический сайт, сборка не нужна. Всё лежит в `site/`.

- Локально: `npx serve site` или `python -m http.server -d site 8080`
- Выкладка: Netlify, папка `site` (настройки в `netlify.toml`)
- Перед переносом на nurlikhin.kz убрать `X-Robots-Tag: noindex` из `netlify.toml`
- Скан лицензии публикуем только в `site/img/licenziya.webp` (личные данные закрыты)
