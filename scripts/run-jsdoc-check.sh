#!/usr/bin/env bash
# Только локальные проверки JSDoc в этом репозитории. Без разрешения и лимитов Biome не запускаем.
set -eu
fail() { printf '%s\n' "$1" >&2; exit 2; }

[[ ${2-} == --confirm ]] || fail 'Проверка не запущена. Нужно отдельное разрешение пользователя на эту команду и аргумент --confirm.'
[[ -z ${BIOME_BINARY-} ]] || fail 'Проверка не запущена: снимите BIOME_BINARY. Путь к npm-обёртке в этой переменной вызывает рекурсивный запуск.'
root=$(cd -- "${BASH_SOURCE[0]%/*}/.." && pwd -P)
play="$root/playground/jsdoc-lint"
case $1 in
  file|format-preview)
    [[ $# == 3 && $3 =~ ^examples/[a-zA-Z0-9_-]+\.(ts|tsx|cts|mts)$ ]] || fail 'Укажите один файл, например --confirm examples/documented.ts.'
    cd -- "$play"
    [[ -f $3 && ! -L $3 ]] || fail 'Пример не найден или является символической ссылкой.'
    ;;
  suite)
    [[ $# == 2 ]] || fail 'Для интеграционных тестов нужен только аргумент --confirm.'
    cd -- "$root"
    ;;
  *) fail 'Неизвестный вид проверки.' ;;
esac
[[ -f /sys/fs/cgroup/cgroup.controllers ]] && command -v systemd-run >/dev/null || fail 'Нужны Linux с cgroup v2 и пользовательский systemd. Без ограничения ресурсов запуск запрещён.'
# Запускаем только нативный файл из установленного пакета, никогда не npm-обёртку.
case $(uname -m) in
  x86_64) arch=x64 ;;
  aarch64) arch=arm64 ;;
  *) fail 'Нет поддерживаемой локальной сборки для этой платформы.' ;;
esac
libc=-musl
if [[ $(getconf GNU_LIBC_VERSION 2>/dev/null) == glibc* ]]; then libc=''; fi
cli="$play/node_modules/@biomejs/cli-linux-$arch$libc/biome"
[[ -f $cli && -x $cli ]] && IFS= read -r -N4 magic < "$cli" && [[ $magic == $'\x7fELF' ]] || fail 'Нативный Biome не найден в плейграунде. Другой CLI не запускаем.'
case $1 in
  file) cmd=("$cli" lint --max-diagnostics=20 "$3") ;;
  format-preview)
    # Форматируем стандартный ввод. Путь задаёт язык и конфиг, файл не перезаписывается.
    cmd=("$cli" format --stdin-file-path "$3")
    exec < "$3"
    ;;
  suite) cmd=(node --test --test-concurrency=1 "$play/biome.test.mjs") ;;
esac

# Имя общее у всех проверок: systemd не создаст вторую группу, пока занята первая.
exec systemd-run --user --scope --quiet --collect --unit=js-reference-jsdoc \
  -p CPUQuota=50% -p MemoryMax=512M -p MemorySwapMax=0 -p TasksMax=64 -p RuntimeMaxSec=45s \
  bash -eu -c '
    # Контроллеры могут быть недоступны пользовательскому systemd. Проверяем реальные лимиты до запуска Node.
    cg=/sys/fs/cgroup$(while IFS=: read -r id controllers path; do if [[ $id == 0 ]]; then printf %s "$path"; break; fi; done < /proc/self/cgroup)
    read -r quota period < "$cg/cpu.max"
    read -r bytes < "$cg/memory.max"
    read -r swap < "$cg/memory.swap.max"
    read -r tasks < "$cg/pids.max"
    if ! [[ $quota =~ ^[0-9]+$ && $bytes =~ ^[0-9]+$ && $tasks =~ ^[0-9]+$ && $swap == 0 ]] ||
       (( quota * 2 > period || bytes > 536870912 || tasks > 64 )); then
      echo "Лимиты группы не установлены. Biome не запущен." >&2; exit 2
    fi
    export JSDOC_TEST_CLI="$1" RAYON_NUM_THREADS=1 TOKIO_WORKER_THREADS=1
    shift
    unset BIOME_BINARY
    exec "$@"
  ' bash "$cli" "${cmd[@]}"
