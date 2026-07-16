import { TOOL_EXAMPLES } from "./tool-examples";

export type ToolHelp = {
  what: string;
  how: string;
  tip?: string;
  examples?: string[];
};

export const TOOL_HELP: Record<string, ToolHelp> = {
  "api-checker": {
    what: "Checks whether an AI provider API key works by sending a lightweight request (usually list models).",
    how: "Pick a provider, paste your key, and hit Check API. Results show status code, latency, and response body.",
    tip: "Only test keys you own. Keys go through the proxy and are not stored.",
  },
  "http-playground": {
    what: "Build and send HTTP requests from the browser and inspect the full response.",
    how: "Set method, URL, JSON headers, and optional body, then Send.",
    tip: "Use this to debug REST endpoints without leaving the tab.",
  },
  "webhook-inbox": {
    what: "Simulates receiving webhook payloads so you can inspect JSON locally.",
    how: "Paste a sample payload and click Receive payload to log it in the inbox.",
    tip: "Pair with a tunnel later if you need a public webhook URL.",
  },
  "curl-runner": {
    what: "Parses a cURL command into method, URL, headers, and body.",
    how: "Paste any cURL from docs or DevTools and read the structured output.",
    tip: "Great for turning copied network requests into something you can edit.",
  },
  "websocket-console": {
    what: "Opens a WebSocket connection and logs sent/received frames.",
    how: "Enter a wss:// URL, Connect, type a message, and Send.",
    tip: "Press Enter in the message field to send quickly.",
  },
  "sse-viewer": {
    what: "Subscribes to Server-Sent Events and displays incoming chunks.",
    how: "Paste an SSE endpoint URL and click Listen.",
    tip: "Useful for debugging streaming chat or live feeds.",
  },
  "openapi-try": {
    what: "Reads an OpenAPI JSON spec and lists available API paths.",
    how: "Paste your OpenAPI document and browse the extracted paths.",
    tip: "Validate your spec structure before wiring a real client.",
  },
  "rate-limit-decoder": {
    what: "Explains common rate-limit response headers in plain language.",
    how: "Paste X-RateLimit and Retry-After headers from a response.",
    tip: "Helps when an API returns 429 and cryptic header names.",
  },
  "dns-lookup": {
    what: "Builds dig-style DNS queries for common record types.",
    how: "Enter a domain, pick A/AAAA/MX/TXT/etc., and copy the command recipe.",
    tip: "Run the output in your terminal for live DNS results.",
  },
  "ssl-checker": {
    what: "Inspects PEM certificate blocks and basic size info.",
    how: "Paste a PEM certificate and read the parsed summary.",
    tip: "Use before deploying certs to catch malformed blocks early.",
  },
  "cors-builder": {
    what: "Generates Access-Control headers for cross-origin API setups.",
    how: "Set allowed origin, methods, and headers, then copy the block.",
    tip: "Remember to set Vary: Origin when credentials are involved.",
  },
  "url-parser": {
    what: "Breaks a URL into protocol, host, path, query params, and hash.",
    how: "Paste any URL and inspect the JSON breakdown.",
    tip: "Handy when debugging redirect chains or bad query strings.",
  },
  "query-json": {
    what: "Converts between query strings and JSON objects both ways.",
    how: "Toggle direction, paste input, and copy the output.",
    tip: "Useful for turning ?foo=1&bar=2 into structured data.",
  },
  "cidr-calc": {
    what: "Calculates network, broadcast, and host range for IPv4 CIDR blocks.",
    how: "Enter something like 192.168.1.0/24 and read the network details.",
    tip: "Double-check firewall rules and VPC subnets with this.",
  },
  "port-lookup": {
    what: "Search well-known TCP/UDP ports and service names.",
    how: "Type a port number or service name to filter matches.",
    tip: "Quick reference when reading nmap or server configs.",
  },
  base64: {
    what: "Encodes or decodes text using Base64.",
    how: "Paste text, pick Encode or Decode, and copy the result.",
    tip: "Watch for UTF-8 text that needs proper encoding before Base64.",
  },
  "url-encode": {
    what: "Percent-encodes or decodes URL-safe strings.",
    how: "Switch mode, paste input, and copy output.",
    tip: "Encode individual query values, not the whole URL with ? and &.",
  },
  "html-entities": {
    what: "Escapes or unescapes HTML special characters.",
    how: "Paste HTML or text and toggle Escape / Unescape.",
    tip: "Use before inserting user content into HTML templates.",
  },
  "hex-text": {
    what: "Converts between plain text and hexadecimal bytes.",
    how: "Pick Text to Hex or Hex to Text and paste your input.",
    tip: "Strip spaces from hex input if copy-pasted from a hex dump.",
  },
  "hash-lab": {
    what: "Computes SHA-1, SHA-256, and SHA-512 digests in the browser.",
    how: "Type or paste text and read the live hash outputs.",
    tip: "Hashes are one-way - you cannot recover the original text.",
  },
  hmac: {
    what: "Creates an HMAC signature using a secret key and message.",
    how: "Enter secret and message; SHA-256 HMAC appears automatically.",
    tip: "Match the algorithm your API docs require (here: SHA-256).",
  },
  jwt: {
    what: "Decodes JSON Web Token header and payload without sending them anywhere.",
    how: "Paste a JWT to inspect claims and structure.",
    tip: "Decoding is not verification - anyone can read unsigned JWTs.",
  },
  uuid: {
    what: "Generates UUID, ULID-style, and NanoID-style identifiers.",
    how: "Click Generate for fresh IDs you can copy.",
    tip: "Use UUID v4 for random IDs; ULIDs sort roughly by time.",
  },
  password: {
    what: "Creates random passwords with adjustable length and character sets.",
    how: "Set length, toggle charsets, and click Generate.",
    tip: "Longer passwords with symbols are stronger for human use.",
  },
  totp: {
    what: "Shows time-based one-time passwords from a Base32 secret.",
    how: "Paste your TOTP secret and copy the rotating 6-digit code.",
    tip: "Codes refresh every 30 seconds - use before they expire.",
  },
  "file-checksum": {
    what: "Computes SHA-256 checksums and file sizes for dropped files.",
    how: "Drag files onto the drop zone and read hashes in the results panel.",
    tip: "Compare checksums to verify downloads or detect duplicates.",
  },
  "pem-decoder": {
    what: "Finds PEM blocks (CERTIFICATE, PUBLIC KEY, etc.) in pasted text.",
    how: "Paste PEM content and inspect block types and sizes.",
    tip: "Use with SSL Checker when working with cert chains.",
  },
  "secret-redactor": {
    what: "Scans pasted logs and masks API keys, tokens, and passwords.",
    how: "Paste sensitive text; redacted output appears on the right.",
    tip: "Run before sharing logs in tickets or screenshots.",
  },
  diff: {
    what: "Compares two texts line-by-line and highlights changes.",
    how: "Paste original in one side and modified text in the other.",
    tip: "Great for config changes, PR descriptions, or copy edits.",
  },
  json: {
    what: "Formats, minifies, validates, and queries JSON with JSONPath.",
    how: "Paste JSON, use format/minify, and optionally run a JSONPath query.",
    tip: "Invalid JSON shows an error with the parse location.",
  },
  "yaml-json": {
    what: "Converts YAML configs to JSON and back.",
    how: "Pick direction, paste input, and copy converted output.",
    tip: "Watch indentation in YAML - spaces matter.",
  },
  "xml-format": {
    what: "Pretty-prints or minifies XML markup.",
    how: "Paste XML and read formatted output.",
    tip: "Use before diffing XML configs.",
  },
  "csv-json": {
    what: "Turns CSV tables into JSON arrays of objects.",
    how: "Paste CSV on one side and copy JSON from the other.",
    tip: "First row is treated as column headers by default.",
  },
  "toml-json": {
    what: "Converts TOML configuration files to JSON.",
    how: "Paste TOML and copy the JSON equivalent.",
    tip: "Handy for Cargo, pyproject, or tool configs.",
  },
  markdown: {
    what: "Live Markdown preview with safe HTML sanitization.",
    how: "Write Markdown on the left; rendered preview updates on the right.",
    tip: "Use for README drafts or comment formatting.",
  },
  regex: {
    what: "Tests regular expressions with matches, groups, and replace.",
    how: "Enter pattern and test string; flags apply live.",
    tip: "Start simple - add groups with ( ) when you need captures.",
  },
  "sql-format": {
    what: "Indents SQL queries for readability.",
    how: "Paste messy SQL and copy the formatted version.",
    tip: "Does not validate syntax - formatting only.",
  },
  "graphql-format": {
    what: "Pretty-prints GraphQL queries and mutations.",
    how: "Paste a query and copy indented output.",
    tip: "Use before committing GraphQL in docs or tests.",
  },
  "case-convert": {
    what: "Converts identifiers between camelCase, snake_case, kebab-case, and more.",
    how: "Paste a word or phrase and pick the target case.",
    tip: "Useful when mapping API fields to database columns.",
  },
  "line-tools": {
    what: "Sorts, deduplicates, reverses, shuffles, or numbers lines of text.",
    how: "Paste multiline text and pick an operation.",
    tip: "Unique keeps first occurrence of each line.",
  },
  escape: {
    what: "Escapes or unescapes strings for JS, JSON, or shell contexts.",
    how: "Pick escape type, paste text, and copy safe output.",
    tip: "JSON escape before embedding strings in JSON by hand.",
  },
  "fake-data": {
    what: "Generates fake names, emails, and mock JSON for testing.",
    how: "Adjust options and copy generated sample data.",
    tip: "Use in forms and APIs without real user data.",
  },
  "env-editor": {
    what: "Parses, compares, and redacts .env style key=value files.",
    how: "Paste env content to inspect keys or diff two versions.",
    tip: "Redact before committing or sharing env snippets.",
  },
  counter: {
    what: "Counts words, characters, lines, bytes, and estimated reading time.",
    how: "Paste or type text; stats update live.",
    tip: "Use for tweets, docs, or SEO length checks.",
  },
  "invisible-chars": {
    what: "Reveals zero-width spaces and unusual Unicode in text.",
    how: "Paste suspicious strings and inspect highlighted invisible chars.",
    tip: "Common culprit for copy-paste bugs that look identical.",
  },
  "html-md": {
    what: "Rough conversion between HTML snippets and Markdown.",
    how: "Paste HTML or Markdown depending on direction.",
    tip: "Complex HTML may need manual cleanup after conversion.",
  },
  slug: {
    what: "Turns titles into URL-safe slugs.",
    how: "Type a title and copy the generated slug.",
    tip: "Lowercase, hyphenated slugs work best for URLs.",
  },
  "dupe-lines": {
    what: "Finds duplicate lines and shows how many times each appears.",
    how: "Paste text and read lines sorted by occurrence count.",
    tip: "Use after merging log files or CSV exports.",
  },
  timestamp: {
    what: "Converts Unix timestamps to human dates and back.",
    how: "Enter epoch seconds/ms or an ISO date and read both forms.",
    tip: "10-digit values are usually seconds; 13-digit are milliseconds.",
  },
  timezone: {
    what: "Compares one moment across multiple time zones.",
    how: "Pick a datetime and add zones to see local equivalents.",
    tip: "Plan meetings without mental UTC math.",
  },
  cron: {
    what: "Explains cron expressions and previews upcoming run times.",
    how: "Paste a cron string and read the human description plus next runs.",
    tip: "Validate schedules before putting them in production crontab.",
  },
  semver: {
    what: "Bumps semantic versions and checks simple range rules.",
    how: "Enter current version and bump major/minor/patch.",
    tip: "Follow semver when publishing npm packages or APIs.",
  },
  changelog: {
    what: "Turns pasted git log output into release note style lists.",
    how: "Paste git log lines and copy formatted changelog bullets.",
    tip: "Use conventional commits for cleaner auto-grouping.",
  },
  "commit-helper": {
    what: "Builds conventional commit messages (feat, fix, chore, etc.).",
    how: "Fill type, scope, and description; copy the final message.",
    tip: "Keeps history readable for changelogs and semver.",
  },
  gitignore: {
    what: "Composes .gitignore snippets for common stacks.",
    how: "Select languages/tools and copy the combined ignore file.",
    tip: "Regenerate when you add new frameworks to a repo.",
  },
  "ulid-time": {
    what: "Extracts the timestamp embedded in a ULID.",
    how: "Paste a ULID and read the decoded creation time.",
    tip: "ULIDs are sortable and include millisecond timestamps.",
  },
  "relative-time": {
    what: "Plays with relative phrases like 3 days ago or in 2 hours.",
    how: "Enter offsets and see absolute datetimes.",
    tip: "Useful when designing UI copy for timestamps.",
  },
  "sla-calc": {
    what: "Estimates business-hour duration between two datetimes.",
    how: "Set start, end, and business hours window.",
    tip: "Excludes nights and weekends for support SLAs.",
  },
  "color-lab": {
    what: "Converts colors between HEX, RGB, HSL and checks contrast ratios.",
    how: "Enter a color and read formats plus WCAG contrast hints.",
    tip: "Aim for AA contrast (4.5:1) for body text on backgrounds.",
  },
  "css-units": {
    what: "Converts px, rem, em, and viewport units given a base size.",
    how: "Set root font size and convert values both ways.",
    tip: "Default rem base is often 16px in browsers.",
  },
  gradient: {
    what: "Builds CSS linear gradients with a live preview.",
    how: "Pick colors, angle, and stops; copy the CSS snippet.",
    tip: "Paste the CSS into any stylesheet or design token file.",
  },
  "flex-grid": {
    what: "Interactive flexbox and CSS grid playground.",
    how: "Tweak layout controls and watch the preview update.",
    tip: "Use to prototype layouts before coding components.",
  },
  "shadow-radius": {
    what: "Designs box-shadow and border-radius CSS visually.",
    how: "Adjust sliders and copy the generated CSS.",
    tip: "Layer multiple shadows for depth on cards.",
  },
  "image-base64": {
    what: "Encodes images as Base64 data URLs.",
    how: "Drop an image file and copy the data URL string.",
    tip: "Large images make huge strings - prefer files for production.",
  },
  "og-preview": {
    what: "Previews Open Graph title, description, and image for social cards.",
    how: "Fill meta fields and see a rough link preview mockup.",
    tip: "Test before sharing links on Slack, Discord, or Twitter.",
  },
  "svg-format": {
    what: "Prettifies or minifies SVG markup.",
    how: "Paste SVG and toggle format direction.",
    tip: "Minify SVGs embedded in HTML to save bytes.",
  },
  "type-scale": {
    what: "Generates a modular type scale from a base font size.",
    how: "Set base size and ratio; copy rem values for each step.",
    tip: "Common ratios: 1.25 (major third) or 1.333 (perfect fourth).",
  },
  "aspect-ratio": {
    what: "Calculates width/height from aspect ratios.",
    how: "Pick a ratio or enter dimensions to solve the other side.",
    tip: "Use for video embeds and responsive image slots.",
  },
  "palette-image": {
    what: "Extracts dominant colors from an uploaded image.",
    how: "Drop an image and copy hex swatches from the palette.",
    tip: "Great starting point for themes from a hero image.",
  },
  "clamp-calc": {
    what: "Builds fluid CSS clamp() expressions for typography and spacing.",
    how: "Enter min, preferred, and max values; copy the clamp() rule.",
    tip: "clamp() avoids media queries for smooth responsive sizing.",
  },
  "dead-pixel": {
    what: "Fullscreen color cycles to find or agitate stuck/dead pixels.",
    how: "Go fullscreen and cycle R/G/B/W/K fields; press Esc to exit.",
    tip: "Run in a dark room for backlight bleed and pixel checks.",
  },
  "stuck-pixel": {
    what: "Rapid color flashing on a region to try unsticking pixels.",
    how: "Fullscreen agitator mode; Esc to leave.",
    tip: "Gentle pressure on the panel sometimes helps with stuck subpixels.",
  },
  uniformity: {
    what: "Full-screen solid fields to judge panel uniformity.",
    how: "Switch between black, white, and gray fullscreen tests.",
    tip: "Look for vignetting or color tint across the panel.",
  },
  backlight: {
    what: "True black fullscreen for inspecting backlight bleed.",
    how: "Enter fullscreen black and check corners and edges.",
    tip: "IPS panels often show glow on black - compare at native brightness.",
  },
  "refresh-test": {
    what: "Moving patterns to eyeball motion clarity and refresh behavior.",
    how: "Watch moving bars and compare smoothness across displays.",
    tip: "Higher refresh monitors should look smoother on fast motion.",
  },
  "input-lag": {
    what: "Measures click-to-flash delay as a rough input latency check.",
    how: "Click the test area repeatedly and read timing stats.",
    tip: "Browser-only approximation - not as precise as hardware tools.",
  },
  "keyboard-tester": {
    what: "Highlights keys as you press them to test registration and ghosting.",
    how: "Press keys on your physical keyboard and watch the grid light up.",
    tip: "Roll multiple keys at once to spot ghosting on cheap boards.",
  },
  "mouse-tracer": {
    what: "Draws your mouse path to inspect tracking smoothness.",
    how: "Move the mouse in the canvas area and observe the trail.",
    tip: "Jagged lines may mean polling rate or surface issues.",
  },
  gamepad: {
    what: "Shows gamepad buttons, sticks, and triggers via the Gamepad API.",
    how: "Plug in a controller and press buttons or move sticks.",
    tip: "Some browsers require a button press before the gamepad connects.",
  },
  "mic-meter": {
    what: "Live microphone level meter with clipping indicator.",
    how: "Allow mic access and speak; watch the level bar.",
    tip: "Red clipping means input gain is too hot.",
  },
  "speaker-test": {
    what: "Plays left/right tones and frequency sweeps for speaker checks.",
    how: "Use headphones first, then test individual channels.",
    tip: "Start at low volume to protect your ears.",
  },
  webcam: {
    what: "Mirrors your webcam feed and shows available resolution info.",
    how: "Allow camera access and pick a device if multiple exist.",
    tip: "Use to verify privacy shutter or wrong camera selected in apps.",
  },
  "clipboard-sandbox": {
    what: "Session-only clipboard notes without leaving the browser tab.",
    how: "Paste snippets into the sandbox list for temporary storage.",
    tip: "Clears when you close the tab - not permanent storage.",
  },
  "file-inspector": {
    what: "Overview of multiple files: size, type, and hashes.",
    how: "Drop several files and read the summary table.",
    tip: "Compare sizes before uploading batches.",
  },
  "transfer-eta": {
    what: "Estimates copy/upload time from file size and speed.",
    how: "Enter gigabytes and MB/s throughput to see ETA.",
    tip: "Real speeds are often lower than advertised ISP rates.",
  },
  "line-endings": {
    what: "Detects CRLF vs LF and UTF-8 BOM in text.",
    how: "Paste text and read newline style; convert if needed.",
    tip: "Git on Windows sometimes flips line endings - check before commits.",
  },
  "safe-area": {
    what: "Simulates notches and home-indicator safe areas on viewports.",
    how: "Pick a device frame overlay on the preview.",
    tip: "Use when building mobile PWA layouts.",
  },
  colorblind: {
    what: "Approximates protan/deutan/tritan color blindness on an image.",
    how: "Upload an image and switch simulation modes.",
    tip: "Do not rely on this alone for accessibility compliance.",
  },
  "focus-timer": {
    what: "Fullscreen Pomodoro-style focus timer.",
    how: "Set duration, start the session, and work until the alert.",
    tip: "Esc exits fullscreen when you need to pause early.",
  },
  "speed-feel": {
    what: "Downloads generated data at throttled speeds to feel 3G/LTE/fiber.",
    how: "Pick a profile and start the download test.",
    tip: "Shows why optimizing payload size matters on slow links.",
  },
  "string-forensics": {
    what: "Detects double-encoding, Zalgo text, and RTL override tricks.",
    how: "Paste garbled strings and read the forensic report.",
    tip: "Use when user input looks wrong but looks normal at a glance.",
  },
  "binary-peek": {
    what: "Hex and ASCII view of small files with magic-byte detection.",
    how: "Drop a file and inspect offsets and detected file type.",
    tip: "PNG starts with 89 50 4E 47 - magic bytes identify formats.",
  },
  glitch: {
    what: "Safely corrupts image bytes in-browser for glitch art experiments.",
    how: "Upload an image, tweak corruption, and export the result.",
    tip: "Keep originals - changes are destructive to the copy.",
  },
  "ascii-art": {
    what: "Converts images into monospace ASCII art.",
    how: "Upload an image and copy the text art output.",
    tip: "Works best on high-contrast images with simple shapes.",
  },
  "midi-pad": {
    what: "Keyboard-triggered synth tones with optional WebMIDI support.",
    how: "Press keys on your keyboard or connect a MIDI device.",
    tip: "Browser audio may need a user click to start (autoplay policy).",
  },
  "illusion-lab": {
    what: "Calibrated optical illusions for judging display contrast and motion.",
    how: "Step through illusions and observe how your panel renders them.",
    tip: "Compare the same illusion on another monitor for fun.",
  },
  steganography: {
    what: "Educational hide/reveal of short messages in PNG images (LSB).",
    how: "Encode a message into an image or decode from a PNG you have.",
    tip: "For learning only - not secure against serious analysis.",
  },
  "qr-tunnel": {
    what: "Splits text into timed QR frames for camera reassembly (air-gap demo).",
    how: "Enter text to encode into QR sequence, or scan to decode.",
    tip: "Keep chunks small for reliable phone camera reads.",
  },
  wallpaper: {
    what: "Seed-based procedural wallpapers exportable at high resolution.",
    how: "Change seed and style, then download the PNG.",
    tip: "Same seed always produces the same wallpaper.",
  },
  "error-museum": {
    what: "Turns stack traces into cleaned markdown bug reports.",
    how: "Paste an error log and copy the formatted report for GitHub issues.",
    tip: "Strip secrets before filing public issues.",
  },
  "tap-counter": {
    what: "Counts taps on a huge touch button and shows taps per second.",
    how: "Tap the big button as fast as you can. Reset to start over.",
    tip: "Works best on a phone with touch events.",
  },
  "shake-meter": {
    what: "Uses the device accelerometer to count shake bursts.",
    how: "Allow motion access if prompted, then shake the phone.",
    tip: "Needs HTTPS and a device with motion sensors.",
  },
  "bubble-level": {
    what: "A digital bubble level using device tilt.",
    how: "Lay the phone flat or on an edge and center the dot.",
    tip: "Turns green when within ~4° of level.",
  },
  "touch-paint": {
    what: "Simple finger painting on a canvas.",
    how: "Draw with finger or stylus. Clear wipes the canvas.",
    tip: "Great for testing touch accuracy on a new screen.",
  },
  "pocket-light": {
    what: "Fullscreen white, red, or black for quick lighting.",
    how: "Pick a mode. White for flashlight, red for night vision, black to dim.",
    tip: "Max brightness helps white mode act like a torch.",
  },
  "quick-share": {
    what: "Shares text through the native Web Share API.",
    how: "Type text and tap Share on a supported mobile browser.",
    tip: "Not available on most desktop browsers.",
  },
  "scroll-race": {
    what: "Shows live FPS while you scroll a tall list.",
    how: "Fling-scroll the box and watch the FPS counter.",
    tip: "Compare smoothness across browsers or devices.",
  },
  "pinch-test": {
    what: "Two-finger pinch zoom on a test box.",
    how: "Pinch in and out on the box to change scale.",
    tip: "Use two fingers on a phone or trackpad.",
  },
  "vibe-test": {
    what: "Plays vibration patterns through navigator.vibrate.",
    how: "Tap Short, SOS, or Pulse on a phone that supports haptics.",
    tip: "Silent mode may still allow vibration on some devices.",
  },
  "device-card": {
    what: "Shows screen size, orientation, touch points, and battery info.",
    how: "Open on a phone to snapshot device stats.",
    tip: "Battery API works in Chromium-based mobile browsers.",
  },
  "json-path": {
    what: "Extracts a value from JSON using a simple path.",
    how: "Paste JSON and a path like $.users[0].name.",
    tip: "Paths use dot notation and array indexes.",
  },
  "pass-audit": {
    what: "Scores a password and flags weak patterns.",
    how: "Type a password and read the checklist feedback.",
    tip: "Never paste real production passwords in public.",
  },
  "word-freq": {
    what: "Lists the top 20 most frequent words in text.",
    how: "Paste any paragraph or article.",
    tip: "Ignores case and strips punctuation.",
  },
  palindrome: {
    what: "Checks if text reads the same forwards and backwards.",
    how: "Type text and see the normalized palindrome check.",
    tip: "Ignores spaces and punctuation.",
  },
  roman: {
    what: "Converts between Arabic numbers and Roman numerals.",
    how: "Pick direction, enter a value, read the output.",
    tip: "Supports values 1–3999.",
  },
  levenshtein: {
    what: "Computes edit distance between two strings.",
    how: "Enter string A and B. Distance counts insert/delete/replace ops.",
    tip: "Useful for fuzzy matching thresholds.",
  },
  "mime-guess": {
    what: "Guesses MIME type from magic-byte hex headers.",
    how: "Paste the first bytes as hex (e.g. 25504446 for PDF).",
    tip: "Compare with file-inspector or binary-peek tools.",
  },
  "read-time": {
    what: "Estimates reading time from word count.",
    how: "Paste text. Uses ~200 words per minute average.",
    tip: "Adjust mentally for dense technical docs.",
  },
  "dice-roller": {
    what: "Rolls tabletop-style dice like 2d6+3.",
    how: "Enter NdM+X notation and hit Roll.",
    tip: "Log keeps the last 8 rolls.",
  },
  "coin-flip": {
    what: "Flips coins and tracks heads vs tails stats.",
    how: "Flip once or batch 100. Reset clears history.",
    tip: "Watch long-run percentages approach 50/50.",
  },
  "image-convert": {
    what: "Converts images between PNG, JPEG, and WebP in the browser.",
    how: "Upload an image, pick output format, download.",
    tip: "Processing stays local — nothing uploads.",
  },
  "md-export": {
    what: "Renders markdown and exports a standalone HTML file.",
    how: "Write markdown, preview, click Download HTML.",
    tip: "Open the HTML file in any browser.",
  },
  "json-csv-file": {
    what: "Converts a JSON array of objects into CSV.",
    how: "Paste JSON array, download CSV.",
    tip: "Keys become column headers automatically.",
  },
  "csv-tsv": {
    what: "Swaps comma and tab delimiters for CSV/TSV.",
    how: "Paste data, pick direction, copy or download.",
    tip: "Handy for Excel ↔ Unix tooling.",
  },
  "text-pdf": {
    what: "Creates a PDF from plain text.",
    how: "Paste text and click Download PDF.",
    tip: "Long text wraps across pages.",
  },
  "html-pdf": {
    what: "Previews HTML and opens the print dialog to save PDF.",
    how: "Paste HTML, preview, Print / Save as PDF.",
    tip: "Use browser Print → Save as PDF.",
  },
  "docx-html": {
    what: "Converts Word .docx files to HTML (and PDF via print).",
    how: "Upload .docx, preview HTML, Print to PDF or download HTML.",
    tip: "Complex Word layouts may differ slightly from Microsoft Word.",
  },
  "docx-text": {
    what: "Extracts plain text from .docx files.",
    how: "Upload .docx and copy or download TXT.",
    tip: "Formatting is stripped — text only.",
  },
  "file-base64": {
    what: "Encodes a file as base64.",
    how: "Choose a file and copy the base64 output.",
    tip: "Best for small files (under a few MB).",
  },
  "base64-file": {
    what: "Decodes base64 back into a downloadable file.",
    how: "Paste base64, set filename/MIME, download.",
    tip: "Match MIME type for correct OS handling.",
  },
  "gh-readme": {
    what: "Generates a GitHub README skeleton.",
    how: "Fill project name, description, stack. Copy or download.",
    tip: "Customize sections before committing.",
  },
  "gh-issue-template": {
    what: "Builds a GitHub issue form YAML template.",
    how: "Set template name, copy YAML into .github/ISSUE_TEMPLATE/.",
    tip: "GitHub supports form-style issue templates in YAML.",
  },
  "gh-pr-template": {
    what: "Creates a pull request template markdown file.",
    how: "Edit sections, download pull_request_template.md.",
    tip: "Place in .github/ at repo root.",
  },
  "gh-actions": {
    what: "Starter GitHub Actions CI workflow for Node projects.",
    how: "Set Node version, copy YAML to .github/workflows/ci.yml.",
    tip: "Adjust test/build scripts to match your package.json.",
  },
  "gh-release-notes": {
    what: "Groups conventional commits into release notes markdown.",
    how: "Paste commit messages one per line.",
    tip: "Works best with feat:/fix: conventional prefixes.",
  },
  "gh-repo-parse": {
    what: "Parses GitHub URLs into owner, repo, and resource IDs.",
    how: "Paste any github.com URL.",
    tip: "Also outputs clone URL and web URL.",
  },
  "gh-branch": {
    what: "Generates branch names like feat/142-my-slug.",
    how: "Pick type, ticket number, and slug.",
    tip: "Match your team's naming convention.",
  },
  "gh-badges": {
    what: "Creates shields.io badge markdown for a repo.",
    how: "Enter user/org and repo name.",
    tip: "Paste badges at the top of README.md.",
  },
  "gh-codeowners": {
    what: "Edits and downloads a CODEOWNERS file.",
    how: "One rule per line: path @team-or-user.",
    tip: "Place in .github/CODEOWNERS or repo root.",
  },
  "gh-conventional": {
    what: "Checks if a commit message follows Conventional Commits.",
    how: "Paste your commit message.",
    tip: "Format: type(scope)?: description",
  },
  "gh-labels": {
    what: "Previews GitHub label name and color.",
    how: "Set label name and hex color.",
    tip: "Create matching labels in repo Settings.",
  },
  "gh-contributing": {
    what: "Generates a CONTRIBUTING.md starter.",
    how: "Set project name, copy or download.",
    tip: "Link it from README for open source repos.",
  },
  "robots-txt": {
    what: "Builds a robots.txt for crawlers.",
    how: "Set allow/disallow paths and optional sitemap URL.",
    tip: "Deploy at your site root /robots.txt.",
  },
  "sitemap-xml": {
    what: "Creates sitemap.xml from a list of URLs.",
    how: "Paste URLs one per line, download XML.",
    tip: "Submit sitemap in Google Search Console.",
  },
  "meta-seo": {
    what: "Generates SEO and social meta tags.",
    how: "Fill title, description, URL. Copy into HTML head.",
    tip: "Includes OpenGraph and Twitter cards.",
  },
  htaccess: {
    what: "Common Apache .htaccess snippets.",
    how: "Pick HTTPS redirect, SPA fallback, or cache headers.",
    tip: "Apache only — not for Nginx.",
  },
  "bytes-unit": {
    what: "Converts a byte value across B, KB, MB, GB.",
    how: "Enter a number and pick the input unit.",
    tip: "Uses binary (1024) units.",
  },
  "markdown-toc": {
    what: "Builds a markdown table of contents from headings.",
    how: "Paste markdown with ## headings.",
    tip: "Paste the TOC at the top of your doc.",
  },
  "jwt-countdown": {
    what: "Shows JWT expiry time remaining or time since expiry.",
    how: "Paste a JWT (with exp claim).",
    tip: "Decode only — token is not verified.",
  },
  "uuid-bulk": {
    what: "Generates multiple UUID v4 values at once.",
    how: "Set count (max 100), copy list or regenerate.",
    tip: "Use for test fixtures and seed data.",
  },
  "json-minify": {
    what: "Minifies or pretty-prints JSON.",
    how: "Paste JSON, pick Beautify or Minify.",
    tip: "Great before committing API fixtures.",
  },
  "json-flatten": {
    what: "Flattens nested JSON into dot-path keys.",
    how: "Paste nested JSON and copy the flat map.",
    tip: "Useful for analytics event payloads.",
  },
  "json-diff": {
    what: "Lists every path that differs between two JSON objects.",
    how: "Paste JSON A and B, read the changed paths.",
    tip: "Works recursively on nested objects.",
  },
  "curl-fetch": {
    what: "Converts a cURL command into JavaScript fetch() code.",
    how: "Paste cURL from docs or DevTools.",
    tip: "Headers and JSON bodies are preserved when possible.",
  },
  "http-status": {
    what: "Looks up the meaning of HTTP status codes.",
    how: "Type a code or tap a common one.",
    tip: "Keep this open while debugging APIs.",
  },
  "user-agent": {
    what: "Parses browser, OS, and mobile hints from a User-Agent.",
    how: "Paste any UA string.",
    tip: "Defaults to your current browser UA.",
  },
  "cookie-parser": {
    what: "Splits Cookie / Set-Cookie headers into name/value pairs.",
    how: "Paste a cookie header string.",
    tip: "Flags without = show as (flag).",
  },
  "cache-control": {
    what: "Builds Cache-Control header values.",
    how: "Toggle directives and set max-age.",
    tip: "no-store overrides other options.",
  },
  "url-builder": {
    what: "Builds a URL with encoded query parameters.",
    how: "Enter base URL and key=value lines.",
    tip: "Encoding is handled by the URL API.",
  },
  "mime-lookup": {
    what: "Maps file extensions to Content-Type MIME values.",
    how: "Type an extension like json or png.",
    tip: "Unknown extensions fall back to octet-stream.",
  },
  "find-replace": {
    what: "Find and replace across text, with optional regex.",
    how: "Paste text, set find/replace, toggle regex.",
    tip: "Regex uses the global flag.",
  },
  "text-sort": {
    what: "Sorts lines ascending, descending, or unique.",
    how: "Paste lines and pick a mode.",
    tip: "Unique then sorts alphabetically.",
  },
  "column-extract": {
    what: "Extracts one column from CSV/TSV text.",
    how: "Set separator and 0-based column index.",
    tip: "Handy for pulling emails from exports.",
  },
  "markdown-table": {
    what: "Converts CSV into a markdown table.",
    how: "Paste CSV and copy markdown.",
    tip: "First row becomes the header.",
  },
  lorem: {
    what: "Generates lorem ipsum placeholder paragraphs.",
    how: "Set paragraph count and copy.",
    tip: "Use for layout mocks, not production copy.",
  },
  "number-format": {
    what: "Formats numbers as decimal, currency, or percent.",
    how: "Enter a number and pick a style.",
    tip: "Currency uses USD locale formatting.",
  },
  "percent-calc": {
    what: "Calculates X% of Y and percent change.",
    how: "Fill the two calculators.",
    tip: "Percent change = (to-from)/from.",
  },
  "tip-split": {
    what: "Splits a bill with tip across people.",
    how: "Enter bill, tip %, and headcount.",
    tip: "Round up if your group prefers even cash.",
  },
  "quote-wrap": {
    what: "Adds or strips quotes on every line.",
    how: "Paste lines, pick Add or Strip.",
    tip: "Useful for turning lists into JSON string arrays.",
  },
  "newline-fix": {
    what: "Normalizes line endings to LF or CRLF, or trims blanks.",
    how: "Paste text and pick a mode.",
    tip: "LF is preferred for most git repos.",
  },
  "random-bytes": {
    what: "Generates cryptographically random hex or base64.",
    how: "Set byte length and format, then Generate.",
    tip: "Uses crypto.getRandomValues.",
  },
  "hash-compare": {
    what: "Compares two hash strings.",
    how: "Paste both hashes (case-insensitive).",
    tip: "Useful after verifying downloads.",
  },
  entropy: {
    what: "Estimates password entropy in bits.",
    how: "Type a password and read the estimate.",
    tip: "Never paste real production passwords in shared spaces.",
  },
  "pem-san": {
    what: "Extracts DNS/CN names from certificate text.",
    how: "Paste PEM or cert dump containing DNS: lines.",
    tip: "Works best with openssl text output.",
  },
  "bcrypt-time": {
    what: "Roughly estimates bcrypt hash time for a cost factor.",
    how: "Adjust cost and read the estimate.",
    tip: "Cost 10–12 is typical for web apps.",
  },
  "css-minify": {
    what: "Minifies CSS by stripping comments and whitespace.",
    how: "Paste CSS and copy the result.",
    tip: "Not a full CSS parser — keep it simple.",
  },
  "box-shadow": {
    what: "Builds a CSS box-shadow with live preview.",
    how: "Tune X/Y/blur/spread/color.",
    tip: "Copy the CSS snippet into your stylesheet.",
  },
  "contrast-check": {
    what: "Checks WCAG contrast ratio between two colors.",
    how: "Enter text and background hex colors.",
    tip: "AA normal text needs ≥ 4.5:1.",
  },
  "border-radius": {
    what: "Sets per-corner border-radius with live preview.",
    how: "Adjust the four corners.",
    tip: "Output uses the 4-value CSS shorthand.",
  },
  "css-vars": {
    what: "Extracts CSS custom property names.",
    how: "Paste CSS containing --tokens.",
    tip: "Useful for design token audits.",
  },
  dockerignore: {
    what: "Provides a solid .dockerignore starter.",
    how: "Copy or download the file.",
    tip: "Keeps secrets and node_modules out of images.",
  },
  dockerfile: {
    what: "Starter Dockerfiles for Node builds or static sites.",
    how: "Pick a template and copy.",
    tip: "Multi-stage Node build ships only dist.",
  },
  "npm-scripts": {
    what: "Common Vite/npm script block for package.json.",
    how: "Copy into your package.json scripts.",
    tip: "Adjust lint/test commands to your stack.",
  },
  "env-diff": {
    what: "Diffs two .env files for missing or changed keys.",
    how: "Paste env A and B.",
    tip: "Values that differ are flagged without dumping secrets loudly.",
  },
  "git-log-stats": {
    what: "Counts conventional commit types and authors from a log paste.",
    how: "Paste commit messages / shortlog.",
    tip: "Looks for feat/fix/chore prefixes.",
  },
  "unit-convert": {
    what: "Converts length and temperature units.",
    how: "Enter a value and pick a unit.",
    tip: "C/F convert both ways.",
  },
  "age-calc": {
    what: "Calculates exact age from a birth date.",
    how: "Pick a date.",
    tip: "Accounts for months and days, not just years.",
  },
  workdays: {
    what: "Counts Monday–Friday days between two dates.",
    how: "Set from/to dates.",
    tip: "Does not exclude holidays.",
  },
  "meeting-zones": {
    what: "Shows one UTC hour across major cities.",
    how: "Set the UTC hour.",
    tip: "Offsets are simplified — ignore DST edge cases.",
  },
  "epoch-batch": {
    what: "Bulk-converts unix timestamps and ISO dates.",
    how: "Paste one value per line.",
    tip: "Auto-detects seconds vs milliseconds.",
  },
  "loan-calc": {
    what: "Calculates monthly loan payments.",
    how: "Enter principal, APR, and years.",
    tip: "Standard amortization formula.",
  },
  "invoice-math": {
    what: "Computes subtotal, tax, and total from line items.",
    how: "Enter name,qty,price lines and tax %.",
    tip: "Great for quick quotes.",
  },
  "yaml-check": {
    what: "Validates YAML and shows the parsed structure.",
    how: "Paste YAML.",
    tip: "Errors show parse messages.",
  },
  "sql-where": {
    what: "Joins filter clauses into a WHERE block.",
    how: "One condition per line, pick AND/OR.",
    tip: "You still own SQL injection safety.",
  },
  "ip-check": {
    what: "Checks whether an IPv4 address is inside a CIDR range.",
    how: "Enter IP and CIDR like 10.0.0.0/8.",
    tip: "IPv4 only.",
  },
  "redirect-codes": {
    what: "Explains when to use 301/302/307/308.",
    how: "Read the cheatsheet.",
    tip: "Prefer 308 when method must be preserved permanently.",
  },
  "jwt-claims": {
    what: "Builds an unsigned JWT from editable claims JSON.",
    how: "Edit claims and copy the token.",
    tip: "alg:none — never use for real auth.",
  },
  nanoid: {
    what: "Generates URL-safe NanoID-style strings.",
    how: "Set length and generate a batch.",
    tip: "Good for public IDs and invite codes.",
  },
  "slug-batch": {
    what: "Slugifies many titles at once.",
    how: "Paste titles one per line.",
    tip: "Lowercases and collapses spaces to hyphens.",
  },
  "chrome-flags": {
    what: "Cheatsheet of useful Chrome debug URLs and flags.",
    how: "Copy entries you need.",
    tip: "Never use --disable-web-security in production.",
  },
};

export function getToolHelp(id: string, fallbackDescription = ""): ToolHelp {
  const help = TOOL_HELP[id];
  const examples = help?.examples ?? TOOL_EXAMPLES[id] ?? [
    fallbackDescription || "Open the tool and try a small sample input.",
    "Use the output panel to copy or inspect results.",
  ];
  if (help) return { ...help, examples };
  return {
    what: fallbackDescription || "A utility in the Chisel bench.",
    how: "Use the controls in the panel below to run this tool.",
    tip: "Press Ctrl+Q to jump to another tool quickly.",
    examples,
  };
}
