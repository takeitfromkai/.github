<p><a href="https://github.com/takeitfromkai"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/language_ru_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/language_ru.svg" width="27%" alt="English · Русский (перейти на английский)" /></picture></a><a href="https://t.me/whybabyfvce"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_ru_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_ru.svg" width="41%" alt="Написать в Telegram" /></picture></a><a href="https://x.com/whybabyface"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_ru_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_ru.svg" width="32%" alt="Написать в X" /></picture></a></p>

<picture>
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/stack_ru_mobile.png">
  <img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/stack_ru.png" alt="Над ладонью короля светится знак Python, а Kai показывает, как проверяет вызов изменённой функции в тесте, как сабагенты пишут только в свои папки и как общая память даёт Codex, Pi и ZCode доступ к решениям из Claude Code, перечисляет TypeScript, Blood, C++, Rust, Swift, Node.js, React, FastAPI, Docker, Redis, SQLite и TanStack, плагины и эвалы DeepSeek Harness, свой форк ZCode, хуки и /swarm в Claude Code, guard-плагины Hermes, память и Git-хуки Codex, ACP, LSP, MCP и Claude Agent SDK для интеграций, agent-browser, Browser Use, Cua Driver, Ardia, Playwright и Accessibility API для управления браузером и окнами macOS на Mac, Blender, FFmpeg, Remotion, Metal, DaVinci Resolve и OpenCV для видео и графики, pytest, Vitest, V8 coverage и git patch-id для проверок, а также два языка, которые изучает, &#8212; Zig и Rattle от Anthropic.">
</picture>

**Если вашей команде приходится перепроверять каждую правку агента, покажите мне задачу, с которой он не справился.** Я помогу выбрать, какие проверки автоматизировать, а какие оставить за человеком.

<p align="center"><a href="https://t.me/whybabyfvce"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_ru_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/telegram_ru.svg" width="41%" alt="Написать в Telegram" /></picture></a><a href="https://x.com/whybabyface"><picture><source media="(max-width: 760px)" srcset="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_ru_mobile.svg" /><img src="https://raw.githubusercontent.com/takeitfromkai/.github/main/profile/assets/x_ru.svg" width="32%" alt="Написать в X" /></picture></a></p>

## Какие проблемы возникали и как я их решил

- **Агент сказал «готово», а тесты проверили другие функции.** Теперь каждая изменённая функция должна выполниться хотя бы в одном успешном тесте. Иначе система отвечает «не доказано». [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/changed-code-ran.ru.md)
- **С одним агентом мы уже приняли решение, а другой продолжал работать по-старому.** Теперь Claude Code, Codex, Pi, ZCode и Antigravity при запуске читают одни и те же записи по проекту. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/memory.ru.md)
- **При очистке папки проекта агент мог удалить файлы за её пределами.** Проверка перед запуском блокирует команду, если замечает такую попытку. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/shell-guard.ru.md)
- **Два агента могли затереть правки друг друга.** Если после чтения файл изменился, моё расширение для Pi отклоняет правку. Агенту приходится перечитать файл. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/edit.ru.md)
- **Что, если сервер упадёт во время запуска агента?** Я присваиваю каждому запуску номер. Перед повтором система проверяет по нему, началась ли работа. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/launch.ru.md)
- **В длинном чате ответ начинался через 26 секунд.** С каждым сообщением заново уходили 46 больших скриншотов. С 10 снимками меньшего размера ожидание сократилось до 2 секунд. Теперь расширение убирает старые снимки группами. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/context.ru.md)
- **Сабагент мог менять чужие файлы.** В расширении для Pi я ограничил запись на уровне macOS. Даже запущенные сабагентом скрипты могут писать только в разрешённые папки. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/sandbox.ru.md)
- **После вызова инструмента Gemini выдавал ошибку.** Я исправил передачу данных. Теперь поле, которое терялось по пути, возвращается модели в следующем запросе. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/context.ru.md#у-каждой-модели-свои-настройки)

## Кто решает, куда нажать

Я задаю цель, агент выбирает следующий шаг по тому, что видит на экране. В браузере ему помогают agent-browser и Browser Use, в приложениях на Mac он действует через Cua Driver.

Когда человек одобрит пост, его можно опубликовать в X через браузер. Сценарий сверит аккаунт, нажмёт «Опубликовать» и проверит, появился ли пост. Если результат неясен, сценарий остановится, чтобы избежать повтора. [Как устроено](https://github.com/takeitfromkai/.github/blob/main/profile/docs/browser.ru.md)

## Над какими системами я работал

**Производство видео.** Моя платформа помогает находить идеи, делать ролики и отслеживать результаты. К декабрю 2026 года в ней было 327 публикаций.

**YouTube.** Систему для выпуска роликов я развиваю вместе с кофаундером. Я сделал пульт управления, работал над озвучкой и настроил восстановление очереди рендера после сбоя. Я сопоставляю провалы на графике удержания с фразами из ролика.

**Заметки.** Я перенёс на Rust сервер заметок с открытым кодом. В одном замере он занял [3 МБ памяти в простое вместо 84 МБ](https://github.com/takeitfromkai/.github/blob/main/profile/docs/rust-port.ru.md).

**Управление окнами.** На моём Mac четыре обработчика смены рабочего стола вместе занимали около 163 мс. После переделки один вызов занял 12 мс.

## Для инженеров

Если команда `cd` не сработает, агент может удалить файлы не в той папке. Вот как моя защита проверяет команды перед запуском.

```text
BLOCK  cd build; rm -rf *
allow  cd build && rm -rf *
BLOCK  rm -rf "$DIR/"
allow  rm -rf "${DIR:?}/"
BLOCK  bash -c 'rm -rf ~'
allow  git commit -m "rm -rf ~"
```

Если папки `build` нет, в первой строке `rm` всё равно запустится в текущей папке. Во второй строке `&&` остановит выполнение до удаления.

Я взял из журнала агентов 9&nbsp;461 команду и проверил каждую старой и новой защитой. Сами команды повторно не запускал.

| Защита | Регулярки | Парсер |
|---|---:|---:|
| Тревог | 13 | 13 |
| Ложных | 13 | 0 |

Все 13 команд, которые отметил парсер, нарушали заданное правило. Большинство удаляло собственные папки агента за пределами проекта. Регулярки пропустили все эти команды.

В парсере 1&nbsp;330 строк кода вместо двадцати, но он не видит, что делает скрипт в команде `python3 x.py`. В отдельном тесте 27 из 60 специально составленных команд прошли через защиту. Поэтому сабагенты в Pi работают ещё и в песочнице. [Метод, код и ограничения](https://github.com/takeitfromkai/.github/blob/main/profile/docs/shell-guard.ru.md)

| Технология | Какую задачу решает |
|---|---|
| `sys.monitoring`, покрытие V8 | [Какие функции тест запустил на самом деле](https://github.com/takeitfromkai/.github/blob/main/profile/docs/changed-code-ran.ru.md) · [Код примера](https://github.com/takeitfromkai/.github/blob/main/profile/same-line.mjs) |
| Откат правок по одной | [Упадёт ли тест агента, если вернуть ошибку](https://github.com/takeitfromkai/.github/blob/main/profile/docs/retry-test.ru.md) · [Код примера](https://github.com/takeitfromkai/.github/blob/main/profile/replay.mjs) |
| SQLite FTS5, `SessionStart` | [Как исключить черновики из поиска и стартовой подборки](https://github.com/takeitfromkai/.github/blob/main/profile/docs/memory.ru.md) |
| Кэш промпта | [Почему я убираю старые скриншоты по пять](https://github.com/takeitfromkai/.github/blob/main/profile/docs/context.ru.md) |
| Песочница macOS, `kill -0` | [Запрет записи и поиск процессов, которые агент забыл](https://github.com/takeitfromkai/.github/blob/main/profile/docs/sandbox.ru.md) |
| `O_EXLOCK`, inode | [Два агента правят один файл](https://github.com/takeitfromkai/.github/blob/main/profile/docs/edit.ru.md) |
| `flock`, `fsync`, время старта процесса | [После сбоя: какой агент ещё работает?](https://github.com/takeitfromkai/.github/blob/main/profile/docs/launch.ru.md) |
| CDP, `flock` | [Публикация через браузер без повторного клика вслепую](https://github.com/takeitfromkai/.github/blob/main/profile/docs/browser.ru.md) |
| MCP, Rust | [Как старый сервер отменяет правки нового](https://github.com/takeitfromkai/.github/blob/main/profile/docs/rust-port.ru.md) |
| Стратифицированный точный тест | [Как учесть разницу между аккаунтами](https://github.com/takeitfromkai/.github/blob/main/profile/docs/rule-statistics.ru.md) |
| Таймкоды символов | [Почему озвучка обрывалась при HTTP 200](https://github.com/takeitfromkai/.github/blob/main/profile/docs/voice.ru.md) |

В свой форк ZCode и расширение для Pi я встроил общие проверки вызовов инструментов и результатов работы агента. В Pi для этого хватило открытого API.

## Открытый код

[shrink-claude-chats](https://github.com/takeitfromkai/shrink-claude-chats) убирает встроенные картинки из старых чатов Claude Code. На копиях 60 моих чатов размер уменьшился с 638 до 290&nbsp;МБ.

[Авторы и лицензии значков](https://github.com/takeitfromkai/.github/blob/main/profile/docs/credits.ru.md)
