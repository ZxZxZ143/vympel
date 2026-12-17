# Снять noindex с фото товаров на api.vympel.kz

Статус: **применено 17.12.2026**, источник подтверждён на сервере ([выкладка](DEPLOY.md)). Текст ниже написан до применения.

## Что измерено

- Все ответы `https://api.vympel.kz`, включая JSON и `/media/...`, идут с `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`.
- В репозитории этого значения нет: ни в backend, ни в Compose, ни в шаблонах Nginx.

## Где источник

По [записи о переносе домена](../vympel-kz-domain-2026-11-24/DEPLOY.md), блоки `api.vympel.kz` остались только в файле хоста `/etc/nginx/sites-available/vympel-domain-preview`. Значит, заголовок почти наверняка там. Это вывод по документам: сам файл на сервере не читался.

## Правка

Сначала убедиться в источнике:

```sh
sudo grep -rn "X-Robots-Tag" /etc/nginx/
```

В начало файла, вне блоков `server`, добавить:

```nginx
# JSON API остаётся закрытым, фото открыты для поиска по картинкам.
map $uri $vympel_api_robots {
    default   "noindex, nofollow, noarchive, nosnippet";
    ~^/media/ "";
}
```

Существующую строку `add_header X-Robots-Tag "..." always;` заменить, не добавляя вторую:

```nginx
add_header X-Robots-Tag $vympel_api_robots always;
```

Nginx не отправляет заголовок с пустым значением. Если строка найдётся сразу в нескольких блоках `location`, заменить её в каждом: наследование `add_header` при этом не меняется.

## Порядок

1. Сохранить копию файла вне `sites-enabled`.
2. Внести правку, выполнить `sudo nginx -t`, затем `sudo systemctl reload nginx` (без простоя).
3. Проверить: у фото заголовка нет, у JSON он остался, CORS не изменился.

```sh
sh deployment/scripts/verify-public-indexing.sh https://vympel.kz https://vympel.kz "<URL любого фото товара>"
```

Сейчас эта команда падает на шаге с фото, то есть проблему она видит. Откат: вернуть копию файла, `nginx -t`, `reload`.
