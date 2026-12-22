#!/bin/bash
# Checks a running copy of the app from the outside. Usage: docker/smoke.sh http://127.0.0.1:8080
set -u
base=$1
failed=0

check() { # name, expected text, actual text
    if grep -qiF -- "$2" <<<"$3"; then
        echo "PASS  $1"
    else
        echo "FAIL  $1 (expected: $2)"
        failed=1
    fi
}

https=(-H 'X-Forwarded-Proto: https' -H 'X-Forwarded-For: 203.0.113.9')
# HTTP/1.1, because later versions leave out the words after the status number.
https+=(--http1.1)
home=$(curl -si "${https[@]}" "$base/")

check 'landing page opens' '200 OK' "$home"
check 'page text is in the HTML' 'A clear start for every child.' "$home"
check 'session cookie is https-only' '; secure' "$home"
check 'framing is refused' 'X-Frame-Options: DENY' "$home"
check 'admission form opens' '200 OK' "$(curl -si "${https[@]}" "$base/admission")"
check 'portal needs a sign-in' "/login" "$(curl -si "${https[@]}" "$base/app")"
check 'component preview is off' '404 Not Found' "$(curl -si "${https[@]}" "$base/_components")"
check 'environment file is not served' '404 Not Found' "$(curl -si "${https[@]}" "$base/.env")"

asset=$(grep -oE '/build/assets/[^"]+\.js' <<<"$home" | head -1)
check 'scripts are served and kept' 'immutable' "$(curl -sI "$base$asset")"

exit $failed
