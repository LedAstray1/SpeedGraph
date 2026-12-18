# SpeedGraph

Приложение для анализа спидранов из файлов LiveSplit (.lss). Интерфейс — HTML, CSS и JavaScript; настольное приложение — Tauri 2. Данные обрабатываются локально.

## Готовая версия для Windows

Сборка **Build Windows** для Windows x64 запускается только вручную: Actions → Build Windows → Run workflow. Коммиты и push не запускают сборку автоматически.

1. После завершения сборки откройте её страницу.
2. В разделе **Artifacts** скачайте **SpeedGraph-Windows-x64**.
3. Распакуйте архив. Запустите `SpeedGraph.exe` без установки (нужен WebView2) или установщик `SpeedGraph_…_x64-setup.exe`.

Артефакты доступны пользователям с правом чтения репозитория до окончания срока хранения GitHub. Публичные релизы не создаются. Приложение пока не подписано цифровой подписью; Windows может предупреждать об неизвестном издателе. Сборки расходуют доступные минуты GitHub Actions.

## Запуск веб-версии

Откройте `index.html` в браузере. Установка зависимостей, сервер и сборка не нужны.

## Локальная разработка настольной версии

На Windows установите [Node.js LTS](https://nodejs.org/), [Rust](https://rustup.rs/), [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) (компонент Desktop development with C++) и [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/), если он ещё не установлен. См. [проверку требований Tauri](https://v2.tauri.app/start/prerequisites/).

В терминале из корня репозитория:

```powershell
npm ci
npm run tauri dev
```

При изменении файлов в корне перезапустите команду или выполните `npm run web:build`, чтобы обновить копию в dist/.

Сборка релизной версии:

```powershell
npm run tauri build
```

Обычно исполняемый файл находится в `src-tauri/target/release/SpeedGraph.exe`, а установщик — в `src-tauri/target/release/bundle/nsis/`.

## Linux (в перспективе)

Конфигурация предусматривает форматы Debian и AppImage. Для сборки на Linux потребуется Rust и системные библиотеки WebKitGTK согласно руководству Tauri. Автоматическая сборка Linux пока отключена.

## Структура

- `index.html`, `app.js`, `style.css`, `files/` — общая веб-версия.
- `scripts/prepare-web.mjs` — готовит web-ресурсы в `dist/` для включения в приложение.
- `src-tauri/` — Rust, настройки окон и установщика.
- `.github/workflows/build-windows.yml` — автоматическая сборка Windows.

Интерфейс использует локальный шрифт Manrope (`files/Manrope-LICENSE.txt`); `LICENSE` относится к сохранённому шрифту Inter. Персональные файлы .lss и сгенерированные файлы сборки исключены из Git.
