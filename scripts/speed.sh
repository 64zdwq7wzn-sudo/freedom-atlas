#!/bin/bash
set -eu
export CHROME_PATH=${CHROME_PATH:-$(node --input-type=module -e "import c from '@sparticuz/chromium';console.log(await c.executablePath())")}
python3 -m http.server 4178 --bind 127.0.0.1 -d dist >/dev/null 2>&1 &
pid=$!
trap 'kill "$pid"' EXIT
for s in home district; do
 route=""
 if [ "$s" = district ];then route="district/IN-27/";fi
 node_modules/.bin/lighthouse "http://127.0.0.1:4178/$route" --chrome-flags="--headless --no-sandbox --disable-dev-shm-usage --no-proxy-server" --only-categories=performance,accessibility --quiet --output=json --output-path=/tmp/lh-$s.json
 node -e "const r=require('/tmp/lh-$s.json');console.log('$s',r.lighthouseVersion,Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,v.score*100])),Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift'].map(k=>[k,r.audits[k].displayValue])))"
done
