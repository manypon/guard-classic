# Guard Classic

> Неофициальное бесплатное расширение, возвращающее привычное оформление форума [Arizona Guard](https://forum.arzguard.com/).

[**Сайт Guard Classic**](https://guard-classic.vercel.app/) — установка, обновления и поддержка.


> **Обновление по архивам:** исходники Chromium/Opera 1.0.14 и Firefox 1.0.9 включают уточнённую геометрию, типографику, профили, темы и формы на основе тёмных архивов 2025–2026. Firefox 1.0.9 одобрена и опубликована в Mozilla Add-ons 31 декабря 2026 года. Сборки Chromium и Opera пока остаются тестовыми. Те же архивные правки доступны в Stylus 1.0.19.

> **Тестовые исходники 1 января 2027:** Firefox 1.0.10 и Chromium/Opera 1.0.15 восстанавливают название Arizona Guard Forum и эмблему во вкладке, при выключении темы возвращают исходные название и иконку. Firefox 1.0.10 отправлена в Mozilla Add-ons и ожидает проверки; опубликованная версия 1.0.9 и Stylus пока не менялись.

## Скачать

| Браузер | Версия | Установка |
| --- | --- | --- |
| Firefox (настольная версия) | 1.0.9 | [Установить из Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/arizona-guard-classic/) |
| Stylus (CSS-тема) | 1.0.19 | [UserStyles.world](https://userstyles.world/style/32316/guard-classic-for-arizona-guard) или [прямая установка](https://raw.githubusercontent.com/manypon/guard-classic/main/stylus/guard-classic.user.css) |
| Chrome / Chromium | 1.0.13 | [Скачать ZIP](https://github.com/manypon/guard-classic/releases/download/v1.0.13/Guard-Classic-Chromium-1.0.13.zip) |
| Microsoft Edge | 1.0.13 | [Скачать ZIP Chromium](https://github.com/manypon/guard-classic/releases/download/v1.0.13/Guard-Classic-Chromium-1.0.13.zip); тест в Edge пока не выполнен |
| Opera | 1.0.13 | [Скачать ZIP Opera](https://github.com/manypon/guard-classic/releases/download/v1.0.13/Guard-Classic-Opera-1.0.13.zip); отправлена на модерацию в [Opera Add-ons](https://addons.opera.com/ru/extensions/details/guard-classic-for-arizona-guard/) |

## Возможности

- Прежний логотип загружается с официального домена форума, без копирования в пакет.
- Классическое оформление навигации, разделов, списков тем, профилей и публикаций.
- Переключение между привычным и текущим интерфейсом одним нажатием.
- Локальная работа без регистрации в расширении, телеметрии и передачи данных.
- Сохранение выбора оформления в настройках браузера.

## Установка через Stylus

1. Установите [Stylus для Chrome/Chromium](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne) или [Stylus для Firefox](https://addons.mozilla.org/firefox/addon/styl-us/).
2. Откройте [карточку Guard Classic на UserStyles.world](https://userstyles.world/style/32316/guard-classic-for-arizona-guard) и нажмите Install, либо откройте [Guard Classic UserCSS](https://raw.githubusercontent.com/manypon/guard-classic/main/stylus/guard-classic.user.css) и подтвердите «Install style».

Это самостоятельная CSS-тема, а не пакет расширения. Её можно включать и выключать через Stylus; не включайте одновременно обычное расширение Guard Classic. Совместимость конкретных мобильных браузеров не проверялась.

## Установка Chromium

1. Скачайте актуальный ZIP Chromium из таблицы выше и распакуйте в постоянную папку.
2. Откройте `chrome://extensions` (Chrome), `edge://extensions` (Edge) или `opera://extensions` (Opera).
3. Включите режим разработчика и нажмите «Загрузить распакованное расширение».
4. Выберите папку с `manifest.json`, откройте форум и, если нужно, обновите страницу.

Для обновления скачайте новую версию, замените файлы в папке расширения и нажмите «Перезагрузить» в менеджере расширений. ZIP не является пакетом из магазина. Не отключайте защитные механизмы браузера.

## Firefox

Версия 1.0.9 прошла проверку Mozilla и [опубликована в Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/arizona-guard-classic/). Требуется Firefox 140 или новее. Обновление одобрено 31 декабря 2026 года и доступно через обычные обновления Firefox. Неподписанный [ZIP 1.0.8](https://github.com/manypon/guard-classic/releases/download/v1.0.13/Guard-Classic-Firefox-AMO-1.0.8.zip) остаётся архивной сборкой. Неподписанный исходный ZIP предназначен только для разработки: его можно временно загрузить через `about:debugging#/runtime/this-firefox`, выбрав `manifest.json` в распакованной папке. Обычная установка требует подписи Mozilla.

## Исходники

- `stylus/` — отдельная тема UserCSS для менеджера Stylus.
- `chromium/` — расширение Manifest V3, тестовые исходники 1.0.15.
- `firefox/` — исходники 1.0.10, отправленной на проверку Mozilla (опубликована 1.0.9).
- `opera/manifest.json` — вариант манифеста для Opera Add-ons. Для сборки скопируйте содержимое `chromium/`, замените `manifest.json` этим файлом и упакуйте содержимое папки в ZIP. Отличие — `short_name` из 12 символов.

Не требуется сборщик или установка зависимостей.

## Конфиденциальность

Расширение работает исключительно на `https://forum.arzguard.com/*`, меняет визуальное оформление; не отправляет личные данные, не управляет аккаунтом и не изменяет процессы аутентификации. Подробнее: [PRIVACY.md](PRIVACY.md).

## Поддержка

[Открыть issue](https://github.com/manypon/guard-classic/issues/new). Укажите браузер, версию расширения, страницу и описание проблемы. Перед прикреплением скриншотов скройте личные данные.

## Лицензия

Код — [MIT](LICENSE), © 2026 manypon. Шрифты Poppins имеют отдельную лицензию SIL Open Font License (см. `assets/fonts/OFL.txt` в каждой сборке). Arizona Guard и Cerberus — названия сторонних проектов; расширение не связано с их администрацией.
