#!/bin/sh
# Starts one copy of the app: page renderer, database update, then the web server.
set -e

# Laravel adds small templates while running, and only /tmp is sure to be writable.
export VIEW_COMPILED_PATH=/tmp/views
cp -r storage/framework/views "$VIEW_COMPILED_PATH"

node bootstrap/ssr/app.js &

# Stops here, and takes no traffic, if the database cannot be brought up to date.
php artisan app:release ${EXAMPLE_CONTENT:+--example-content}

# Without the renderer pages still open, only without text for search engines.
# So give it up to three seconds, then start either way.
tries=0
until curl -fso /dev/null http://127.0.0.1:13714/health || [ "$tries" -ge 30 ]; do
    tries=$((tries + 1))
    sleep 0.1
done

exec apache2-foreground
