export const TOOL_EXAMPLES: Record<string, string[]> = {
  "api-checker": [
    "Paste a sk-... OpenAI key and pick OpenAI to verify it works.",
    "Try Anthropic with a claude key to see model list latency.",
    "Pick xAI (Grok) and paste an xAI key to list models at api.x.ai."
  ],
  "http-playground": [
    "GET https://httpbin.org/get with no body to inspect headers.",
    "POST https://httpbin.org/post with JSON body: {\"hello\":\"world\"}."
  ],
  "webhook-inbox": [
    "{\"event\":\"payment.completed\",\"amount\":49,\"currency\":\"USD\"}",
    "{\"type\":\"user.signup\",\"email\":\"dev@example.com\",\"plan\":\"pro\"}"
  ],
  "curl-runner": [
    "curl -X POST https://api.example.com/v1/items -H \"Authorization: Bearer token\" -d '{\"name\":\"demo\"}'",
    "curl -I https://example.com"
  ],
  "websocket-console": [
    "Try a ws request against a public test endpoint.",
    "Connect, send frames, and watch a live message log."
  ],
  "sse-viewer": [
    "Try a sse request against a public test endpoint.",
    "Subscribe to server-sent events and assemble chunks."
  ],
  "openapi-try": [
    "Try a swagger request against a public test endpoint.",
    "Paste an OpenAPI JSON file and explore listed paths."
  ],
  "rate-limit-decoder": [
    "Try a ratelimit request against a public test endpoint.",
    "Decode X-RateLimit and Retry-After response headers."
  ],
  "dns-lookup": [
    "Try a dns request against a public test endpoint.",
    "Build dig-style queries and interpret common record types."
  ],
  "ssl-checker": [
    "Try a ssl request against a public test endpoint.",
    "Decode PEM certificates and read expiry-related fields."
  ],
  "cors-builder": [
    "Try a cors request against a public test endpoint.",
    "Generate and explain Access-Control headers safely."
  ],
  "url-parser": [
    "Try a url request against a public test endpoint.",
    "Break URLs into protocol, host, path, hash, and params."
  ],
  "query-json": [
    "Try a querystring request against a public test endpoint.",
    "Convert query strings to JSON objects and back."
  ],
  "cidr-calc": [
    "Try a ip request against a public test endpoint.",
    "Validate IPv4 CIDR blocks and show network ranges."
  ],
  "port-lookup": [
    "Try a ports request against a public test endpoint.",
    "Search well-known TCP/UDP ports and common services."
  ],
  "base64": [
    "Encode: Hello, Chisel!",
    "Decode: SGVsbG8sIENoaXNlbCE="
  ],
  "url-encode": [
    "Encode or decode a short urlencode string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "html-entities": [
    "Encode or decode a short html string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "hex-text": [
    "Encode or decode a short hex string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "hash-lab": [
    "Encode or decode a short sha string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "hmac": [
    "Encode or decode a short hmac string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "jwt": [
    "Paste a Bearer token from DevTools and decode header + payload.",
    "Inspect exp claim to see when the token expires."
  ],
  "uuid": [
    "Encode or decode a short uuid string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "password": [
    "Encode or decode a short password string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "totp": [
    "Encode or decode a short totp string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "file-checksum": [
    "Encode or decode a short checksum string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "pem-decoder": [
    "Encode or decode a short pem string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "secret-redactor": [
    "Encode or decode a short redact string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "diff": [
    "Compare two config files before deploying.",
    "Paste old vs new API response JSON."
  ],
  "json": [
    "{\"users\":[{\"id\":1,\"name\":\"Ada\"},{\"id\":2,\"name\":\"Lin\"}]}",
    "Paste minified JSON from a log file and format it."
  ],
  "yaml-json": [
    "Format messy yaml from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "xml-format": [
    "Format messy xml from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "csv-json": [
    "Format messy csv from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "toml-json": [
    "Format messy toml from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "markdown": [
    "Format messy markdown from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "regex": [
    "Format messy regex from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "sql-format": [
    "Format messy sql from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "graphql-format": [
    "Format messy graphql from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "case-convert": [
    "Format messy case from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "line-tools": [
    "Format messy lines from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "escape": [
    "Format messy escape from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "fake-data": [
    "Format messy faker from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "env-editor": [
    "Format messy env from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "counter": [
    "Format messy count from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "invisible-chars": [
    "Format messy unicode from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "html-md": [
    "Format messy html from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "slug": [
    "Format messy slug from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "dupe-lines": [
    "Format messy duplicates from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "timestamp": [
    "1700000000000 → readable UTC date",
    "2024-01-01T00:00:00Z → unix ms"
  ],
  "timezone": [
    "Convert a timezone value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "cron": [
    "Convert a cron value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "semver": [
    "Convert a semver value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "changelog": [
    "Convert a changelog value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "commit-helper": [
    "Convert a commit value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gitignore": [
    "Convert a gitignore value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "ulid-time": [
    "Convert a ulid value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "relative-time": [
    "Convert a relative value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "sla-calc": [
    "Convert a sla value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "color-lab": [
    "#5a8f14 → RGB, HSL, and contrast hints",
    "rgb(90, 143, 20) → hex for CSS variables"
  ],
  "css-units": [
    "Plug in a px value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "gradient": [
    "Plug in a gradient value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "flex-grid": [
    "Plug in a flexbox value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "shadow-radius": [
    "Plug in a shadow value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "image-base64": [
    "Plug in a image value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "og-preview": [
    "Plug in a og value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "svg-format": [
    "Plug in a svg value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "type-scale": [
    "Plug in a typography value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "aspect-ratio": [
    "Plug in a aspect value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "palette-image": [
    "Plug in a palette value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "clamp-calc": [
    "Plug in a clamp value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "dead-pixel": [
    "Run a quick dead pixel fixer check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "stuck-pixel": [
    "Run a quick stuck pixel agitator check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "uniformity": [
    "Run a quick screen uniformity test check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "backlight": [
    "Run a quick backlight bleed check check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "refresh-test": [
    "Run a quick refresh / motion test check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "input-lag": [
    "Run a quick click latency test check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "keyboard-tester": [
    "Run a quick keyboard tester check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "mouse-tracer": [
    "Run a quick mouse path tracer check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "gamepad": [
    "Run a quick gamepad tester check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "mic-meter": [
    "Run a quick mic level meter check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "speaker-test": [
    "Run a quick speaker channel test check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "webcam": [
    "Run a quick webcam probe check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "clipboard-sandbox": [
    "Run a quick clipboard sandbox check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "file-inspector": [
    "Run a quick file inspector check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "transfer-eta": [
    "Run a quick transfer time estimator check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "line-endings": [
    "Run a quick crlf ↔ lf detector check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "safe-area": [
    "Run a quick safe area simulator check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "colorblind": [
    "Run a quick color blindness simulator check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "focus-timer": [
    "Run a quick focus timer check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "speed-feel": [
    "Start with a small throttle sample.",
    "Throttle blob downloads to feel 3G / LTE / fiber."
  ],
  "string-forensics": [
    "Start with a small encoding sample.",
    "Detect double-encoding, Zalgo, and RTL overrides."
  ],
  "binary-peek": [
    "Start with a small hex sample.",
    "Hex + ASCII view with magic-byte detection."
  ],
  "glitch": [
    "Start with a small glitch sample.",
    "Corrupt image bytes safely and export the chaos."
  ],
  "ascii-art": [
    "Start with a small ascii sample.",
    "Turn images into monospace ASCII art."
  ],
  "midi-pad": [
    "Start with a small midi sample.",
    "Keyboard synth tones with optional WebMIDI."
  ],
  "illusion-lab": [
    "Start with a small illusion sample.",
    "Calibrated illusions for judging display quirks."
  ],
  "steganography": [
    "Start with a small steganography sample.",
    "Hide and reveal short messages in PNG LSBs."
  ],
  "qr-tunnel": [
    "Start with a small qr sample.",
    "Chunk text into timed QR frames for camera reassembly."
  ],
  "wallpaper": [
    "Start with a small wallpaper sample.",
    "Seed-based wallpapers exportable at 4K."
  ],
  "error-museum": [
    "Start with a small stacktrace sample.",
    "Paste a stack trace → cleaned markdown bug report."
  ],
  "tap-counter": [
    "Start with a small tap sample.",
    "Big touch target — count taps and taps-per-second."
  ],
  "shake-meter": [
    "Start with a small shake sample.",
    "Uses motion sensors to count phone shakes."
  ],
  "bubble-level": [
    "Run a quick pocket level check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "touch-paint": [
    "Start with a small draw sample.",
    "Draw on a canvas with touch or stylus."
  ],
  "pocket-light": [
    "Run a quick pocket light check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "quick-share": [
    "Try a share request against a public test endpoint.",
    "Share text through the native mobile share sheet."
  ],
  "scroll-race": [
    "Run a quick scroll fps check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "pinch-test": [
    "Run a quick pinch zoom lab check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ],
  "vibe-test": [
    "Start with a small vibrate sample.",
    "Fire short, SOS, and pulse vibration patterns."
  ],
  "device-card": [
    "Try a device request against a public test endpoint.",
    "Screen size, orientation, touch points, and battery."
  ],
  "json-path": [
    "Format messy json from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "pass-audit": [
    "Encode or decode a short password string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "word-freq": [
    "Format messy words from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "palindrome": [
    "Format messy palindrome from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "roman": [
    "Format messy roman from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "levenshtein": [
    "Format messy levenshtein from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "mime-guess": [
    "Encode or decode a short mime string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "read-time": [
    "Format messy reading from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "dice-roller": [
    "Start with a small dice sample.",
    "Roll NdM+X dice and log the breakdown."
  ],
  "coin-flip": [
    "Start with a small coin sample.",
    "Flip coins and track heads vs tails distribution."
  ],
  "image-convert": [
    "Format messy image from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "md-export": [
    "Format messy markdown from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "json-csv-file": [
    "Format messy json from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "csv-tsv": [
    "Format messy csv from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "text-pdf": [
    "Format messy text from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "html-pdf": [
    "Format messy html from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "docx-html": [
    "Format messy word from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "docx-text": [
    "Format messy word from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "file-base64": [
    "Encode or decode a short file string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "base64-file": [
    "Encode or decode a short base64 string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "gh-readme": [
    "Convert a readme value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-issue-template": [
    "Convert a issue value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-pr-template": [
    "Convert a pullrequest value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-actions": [
    "Convert a actions value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-release-notes": [
    "Convert a release value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-repo-parse": [
    "Convert a github value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-branch": [
    "Convert a branch value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-badges": [
    "Convert a badges value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-codeowners": [
    "Convert a codeowners value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-conventional": [
    "Convert a conventional value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-labels": [
    "Convert a labels value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "gh-contributing": [
    "Convert a contributing value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "robots-txt": [
    "Try a robots request against a public test endpoint.",
    "Generate robots.txt with allow/disallow rules."
  ],
  "sitemap-xml": [
    "Try a sitemap request against a public test endpoint.",
    "Build sitemap.xml from a URL list."
  ],
  "meta-seo": [
    "Plug in a seo value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "htaccess": [
    "Try a htaccess request against a public test endpoint.",
    "HTTPS redirect, SPA fallback, cache headers."
  ],
  "bytes-unit": [
    "Format messy bytes from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "markdown-toc": [
    "Format messy markdown from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "jwt-countdown": [
    "Encode or decode a short jwt string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "uuid-bulk": [
    "Encode or decode a short uuid string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "json-minify": [
    "Format messy json from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "json-flatten": [
    "Format messy json from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "json-diff": [
    "Format messy json from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "curl-fetch": [
    "Try a curl request against a public test endpoint.",
    "Turn a cURL command into browser fetch() code."
  ],
  "http-status": [
    "Try a http request against a public test endpoint.",
    "Look up any status code meaning instantly."
  ],
  "user-agent": [
    "Try a user-agent request against a public test endpoint.",
    "Decode browser, OS, and device from a UA string."
  ],
  "cookie-parser": [
    "Try a cookie request against a public test endpoint.",
    "Split Cookie / Set-Cookie headers into fields."
  ],
  "cache-control": [
    "Try a cache request against a public test endpoint.",
    "Compose Cache-Control headers for APIs and CDNs."
  ],
  "url-builder": [
    "Try a url request against a public test endpoint.",
    "Assemble URLs with query params safely."
  ],
  "mime-lookup": [
    "Try a mime request against a public test endpoint.",
    "Map file extensions to Content-Type values."
  ],
  "find-replace": [
    "Format messy find from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "text-sort": [
    "Format messy sort from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "column-extract": [
    "Format messy csv from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "markdown-table": [
    "Format messy csv from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "lorem": [
    "Format messy lorem from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "number-format": [
    "Format messy number from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "percent-calc": [
    "Format messy percent from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "tip-split": [
    "Start with a small tip sample.",
    "Split a bill with tip across people."
  ],
  "quote-wrap": [
    "Format messy quote from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "newline-fix": [
    "Format messy newline from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "random-bytes": [
    "Encode or decode a short random string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "hash-compare": [
    "Encode or decode a short hash string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "entropy": [
    "Encode or decode a short entropy string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "pem-san": [
    "Encode or decode a short pem string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "bcrypt-time": [
    "Encode or decode a short bcrypt string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "css-minify": [
    "Plug in a css value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "box-shadow": [
    "Plug in a shadow value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "contrast-check": [
    "Plug in a contrast value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "border-radius": [
    "Plug in a radius value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "css-vars": [
    "Plug in a css value from your current UI mock.",
    "Copy the generated CSS snippet into your stylesheet."
  ],
  "dockerignore": [
    "Convert a docker value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "dockerfile": [
    "Convert a dockerfile value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "npm-scripts": [
    "Convert a npm value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "env-diff": [
    "Convert a env value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "git-log-stats": [
    "Convert a git value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "unit-convert": [
    "Format messy unit from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "age-calc": [
    "Convert a age value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "workdays": [
    "Convert a workdays value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "meeting-zones": [
    "Convert a timezone value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "epoch-batch": [
    "Convert a epoch value from production logs.",
    "Use when debugging timezone or release timing issues."
  ],
  "loan-calc": [
    "Start with a small loan sample.",
    "Monthly payment from principal, rate, and term."
  ],
  "invoice-math": [
    "Start with a small invoice sample.",
    "Subtotal, tax, and total from line items."
  ],
  "yaml-check": [
    "Format messy yaml from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "sql-where": [
    "Format messy sql from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "ip-check": [
    "Try a ip request against a public test endpoint.",
    "Check if an IPv4 address falls in a CIDR range."
  ],
  "redirect-codes": [
    "Try a redirect request against a public test endpoint.",
    "Explain 301/302/307/308 and when to use each."
  ],
  "jwt-claims": [
    "Encode or decode a short jwt string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "nanoid": [
    "Encode or decode a short nanoid string.",
    "Paste output from logs or API responses to inspect it."
  ],
  "slug-batch": [
    "Format messy slug from a paste or file dump.",
    "Compare before/after to catch syntax errors quickly."
  ],
  "chrome-flags": [
    "Run a quick chrome flags cheatsheet check on this machine.",
    "Useful when setting up a monitor, mic, or keyboard."
  ]
};
