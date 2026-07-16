import { readFileSync, writeFileSync } from "fs";

const src = readFileSync("src/data/tools.ts", "utf8");
const blocks = src.split(/\n  \{\n/).slice(1);
const tools = blocks.map((block) => {
  const id = block.match(/id: "([^"]+)"/)?.[1] ?? "";
  const name = block.match(/name: "([^"]+)"/)?.[1] ?? "";
  const desc = block.match(/description: "([^"]+)"/)?.[1] ?? "";
  const category = block.match(/category: "([^"]+)"/)?.[1] ?? "";
  const kw =
    block
      .match(/keywords: \[([^\]]+)\]/)?.[1]
      ?.split(",")
      .map((s) => s.replace(/["'\s]/g, ""))
      .filter(Boolean)[0] ?? "";
  return { id, name, desc, category, kw };
});

const OVERRIDES = {
  "api-checker": [
    "Paste a sk-... OpenAI key and pick OpenAI to verify it works.",
    "Try Anthropic with a claude key to see model list latency.",
  ],
  "http-playground": [
    "GET https://httpbin.org/get with no body to inspect headers.",
    "POST https://httpbin.org/post with JSON body: {\"hello\":\"world\"}.",
  ],
  "webhook-inbox": [
    '{"event":"payment.completed","amount":49,"currency":"USD"}',
    '{"type":"user.signup","email":"dev@example.com","plan":"pro"}',
  ],
  "curl-runner": [
    'curl -X POST https://api.example.com/v1/items -H "Authorization: Bearer token" -d \'{"name":"demo"}\'',
    "curl -I https://example.com",
  ],
  "json": [
    '{"users":[{"id":1,"name":"Ada"},{"id":2,"name":"Lin"}]}',
    "Paste minified JSON from a log file and format it.",
  ],
  "jwt": [
    "Paste a Bearer token from DevTools and decode header + payload.",
    "Inspect exp claim to see when the token expires.",
  ],
  "base64": [
    "Encode: Hello, Chisel!",
    "Decode: SGVsbG8sIENoaXNlbCE=",
  ],
  "diff": [
    "Compare two config files before deploying.",
    "Paste old vs new API response JSON.",
  ],
  "timestamp": [
    "1700000000000 → readable UTC date",
    "2024-01-01T00:00:00Z → unix ms",
  ],
  "color-lab": [
    "#5a8f14 → RGB, HSL, and contrast hints",
    "rgb(90, 143, 20) → hex for CSS variables",
  ],
};

function examplesFor(tool) {
  if (OVERRIDES[tool.id]) return OVERRIDES[tool.id];

  switch (tool.category) {
    case "API & Network":
      return [
        `Try a ${tool.kw || "sample"} request against a public test endpoint.`,
        tool.desc.replace(/\.$/, "") + ".",
      ];
    case "Encode & Crypto":
      return [
        `Encode or decode a short ${tool.kw || "text"} string.`,
        "Paste output from logs or API responses to inspect it.",
      ];
    case "Text & Data":
      return [
        `Format messy ${tool.kw || "text"} from a paste or file dump.`,
        "Compare before/after to catch syntax errors quickly.",
      ];
    case "Time & Git":
      return [
        `Convert a ${tool.kw || "date"} value from production logs.`,
        "Use when debugging timezone or release timing issues.",
      ];
    case "Design":
      return [
        `Plug in a ${tool.kw || "design"} value from your current UI mock.`,
        "Copy the generated CSS snippet into your stylesheet.",
      ];
    case "PC & Display":
      return [
        `Run a quick ${tool.name.toLowerCase()} check on this machine.`,
        "Useful when setting up a monitor, mic, or keyboard.",
      ];
    default:
      return [
        `Start with a small ${tool.kw || tool.name.toLowerCase()} sample.`,
        tool.desc.replace(/\.$/, "") + ".",
      ];
  }
}

const examples = Object.fromEntries(
  tools.map((tool) => [tool.id, examplesFor(tool)]),
);

writeFileSync(
  "src/data/tool-examples.ts",
  `export const TOOL_EXAMPLES: Record<string, string[]> = ${JSON.stringify(examples, null, 2)};\n`,
);
console.log("wrote", Object.keys(examples).length, "examples");
