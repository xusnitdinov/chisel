import { useMemo, useState } from "react";
import { Button, CopyButton, Field, Panel } from "../components/ui";
import { downloadText } from "./shared";

export function GhReadmeTool() {
  const [name, setName] = useState("my-project");
  const [desc, setDesc] = useState("A sharp utility for developers.");
  const [stack, setStack] = useState("React, TypeScript, Vite");
  const md = useMemo(() => `# ${name}

${desc}

## Features
- Fast local-first workflow
- Clean developer UX

## Stack
${stack.split(",").map((s) => `- ${s.trim()}`).join("\n")}

## Getting started
\`\`\`bash
npm install
npm run dev
\`\`\`

## License
MIT
`, [name, desc, stack]);
  return (
    <div className="stack">
      <Field label="Project name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Description"><input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <Field label="Stack (comma-separated)"><input className="input" value={stack} onChange={(e) => setStack(e.target.value)} /></Field>
      <Panel title="README.md" actions={<><CopyButton getText={() => md} /><Button type="button" onClick={() => downloadText("README.md", md)}>Download</Button></>}><pre className="code-block">{md}</pre></Panel>
    </div>
  );
}

export function GhIssueTemplateTool() {
  const [name, setName] = useState("Bug report");
  const yaml = useMemo(() => `name: ${name}
description: File a bug
title: "[Bug]: "
labels: ["bug"]
body:
  - type: textarea
    id: what
    attributes:
      label: What happened?
    validations:
      required: true
  - type: textarea
    id: repro
    attributes:
      label: Steps to reproduce
  - type: input
    id: version
    attributes:
      label: Version
`, [name]);
  return (
    <div className="stack">
      <Field label="Template name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Panel title=".github/ISSUE_TEMPLATE/bug.yml" actions={<CopyButton getText={() => yaml} />}><pre className="code-block">{yaml}</pre></Panel>
    </div>
  );
}

export function GhPrTemplateTool() {
  const [md, setMd] = useState(`## Summary
- What changed and why

## Test plan
- [ ] Unit tests
- [ ] Manual QA

## Screenshots
`);
  return (
    <div className="stack">
      <Field label="PR template"><textarea className="textarea" value={md} onChange={(e) => setMd(e.target.value)} /></Field>
      <Button type="button" onClick={() => downloadText(".github/pull_request_template.md", md)}>Download template</Button>
    </div>
  );
}

export function GhActionsTool() {
  const [node, setNode] = useState("20");
  const yaml = useMemo(() => `name: CI
on:
  push:
    branches: [main]
  pull_request:
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${node}
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
`, [node]);
  return (
    <div className="stack">
      <Field label="Node version"><input className="input" value={node} onChange={(e) => setNode(e.target.value)} /></Field>
      <Panel title=".github/workflows/ci.yml" actions={<CopyButton getText={() => yaml} />}><pre className="code-block">{yaml}</pre></Panel>
    </div>
  );
}

export function GhReleaseNotesTool() {
  const [commits, setCommits] = useState("feat: add tap sprint tool\nfix: sidebar click target\nchore: bump deps");
  const notes = useMemo(() => {
    const groups: Record<string, string[]> = { Features: [], Fixes: [], Other: [] };
    for (const line of commits.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const msg = line.replace(/^[a-f0-9]+\s+/i, "");
      if (/^feat(\(.+\))?!?:/i.test(msg)) groups.Features.push(`- ${msg.replace(/^feat(\(.+\))?!?:\s*/i, "")}`);
      else if (/^fix(\(.+\))?!?:/i.test(msg)) groups.Fixes.push(`- ${msg.replace(/^fix(\(.+\))?!?:\s*/i, "")}`);
      else groups.Other.push(`- ${msg}`);
    }
    return ["## Release notes", ...Object.entries(groups).filter(([, v]) => v.length).map(([k, v]) => `### ${k}\n${v.join("\n")}`)].join("\n\n");
  }, [commits]);
  return (
    <div className="stack">
      <Field label="Commits (one per line)"><textarea className="textarea" value={commits} onChange={(e) => setCommits(e.target.value)} /></Field>
      <Panel title="Release notes" actions={<CopyButton getText={() => notes} />}><pre className="code-block">{notes}</pre></Panel>
    </div>
  );
}

export function GhRepoParseTool() {
  const [url, setUrl] = useState("https://github.com/octocat/Hello-World/pull/123");
  const info = useMemo(() => {
    try {
      const u = new URL(url);
      const parts = u.pathname.split("/").filter(Boolean);
      const [owner, repo, type, id] = parts;
      return { host: u.host, owner, repo, type, id, clone: `git@github.com:${owner}/${repo}.git`, web: `https://github.com/${owner}/${repo}` };
    } catch { return null; }
  }, [url]);
  return (
    <div className="stack">
      <Field label="GitHub URL"><input className="input" value={url} onChange={(e) => setUrl(e.target.value)} /></Field>
      {info ? <pre className="code-block">{JSON.stringify(info, null, 2)}</pre> : <p className="faint">Invalid URL</p>}
    </div>
  );
}

export function GhBranchTool() {
  const [ticket, setTicket] = useState("142");
  const [slug, setSlug] = useState("fix-sidebar-clicks");
  const [kind, setKind] = useState("fix");
  const branch = `${kind}/${ticket}-${slug}`;
  return (
    <div className="stack">
      <div className="seg">
        {["feat", "fix", "chore", "docs"].map((k) => (
          <button key={k} type="button" className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{k}</button>
        ))}
      </div>
      <Field label="Ticket #"><input className="input" value={ticket} onChange={(e) => setTicket(e.target.value)} /></Field>
      <Field label="Slug"><input className="input" value={slug} onChange={(e) => setSlug(e.target.value)} /></Field>
      <Panel title="Branch name" actions={<CopyButton getText={() => branch} />}><pre className="code-block">{branch}</pre></Panel>
    </div>
  );
}

export function GhBadgesTool() {
  const [user, setUser] = useState("octocat");
  const [repo, setRepo] = useState("Hello-World");
  const badges = useMemo(() => [
    `![CI](https://img.shields.io/github/actions/workflow/status/${user}/${repo}/ci.yml)`,
    `![Issues](https://img.shields.io/github/issues/${user}/${repo})`,
    `![Stars](https://img.shields.io/github/stars/${user}/${repo})`,
    `![License](https://img.shields.io/github/license/${user}/${repo})`,
  ], [user, repo]);
  return (
    <div className="stack">
      <Field label="User/org"><input className="input" value={user} onChange={(e) => setUser(e.target.value)} /></Field>
      <Field label="Repo"><input className="input" value={repo} onChange={(e) => setRepo(e.target.value)} /></Field>
      <Panel title="Markdown badges" actions={<CopyButton getText={() => badges.join("\n")} />}><pre className="code-block">{badges.join("\n")}</pre></Panel>
    </div>
  );
}

export function GhCodeownersTool() {
  const [paths, setPaths] = useState("/src/ @team-frontend\n/docs/ @team-docs\n* @org/maintainers");
  return (
    <div className="stack">
      <Field label="CODEOWNERS"><textarea className="textarea" value={paths} onChange={(e) => setPaths(e.target.value)} /></Field>
      <Button type="button" onClick={() => downloadText("CODEOWNERS", paths)}>Download CODEOWNERS</Button>
    </div>
  );
}

export function GhConventionalTool() {
  const [msg, setMsg] = useState("feat(sidebar): widen nav click target");
  const result = useMemo(() => {
    const re = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([\w\-]+\))?!?: .{3,}/;
    return re.test(msg) ? "✓ Valid conventional commit" : "✗ Expected: type(scope)?: description (min 3 chars)";
  }, [msg]);
  return (
    <div className="stack">
      <Field label="Commit message"><input className="input" value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
      <p>{result}</p>
    </div>
  );
}

export function GhLabelsTool() {
  const [name, setName] = useState("bug");
  const [color, setColor] = useState("d73a4a");
  return (
    <div className="stack">
      <Field label="Label name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Hex color (no #)"><input className="input" value={color} onChange={(e) => setColor(e.target.value.replace("#", ""))} /></Field>
      <span className="bench-badge" style={{ background: `#${color}`, color: "#fff", border: "none" }}>{name}</span>
      <p className="faint">Use in GitHub: Settings → Labels → New label</p>
    </div>
  );
}

export function GhContributingTool() {
  const [project, setProject] = useState("Chisel");
  const md = useMemo(() => `# Contributing to ${project}

Thanks for helping improve ${project}!

## Quick start
1. Fork the repo
2. Create a branch: \`git checkout -b feat/my-change\`
3. Commit with [Conventional Commits](https://www.conventionalcommits.org/)
4. Open a pull request

## Code style
- Keep PRs focused and small
- Add tests when behavior changes

## Questions
Open a discussion or issue first for large changes.
`, [project]);
  return (
    <div className="stack">
      <Field label="Project"><input className="input" value={project} onChange={(e) => setProject(e.target.value)} /></Field>
      <Panel title="CONTRIBUTING.md" actions={<CopyButton getText={() => md} />}><pre className="code-block">{md}</pre></Panel>
      <Button type="button" onClick={() => downloadText("CONTRIBUTING.md", md)}>Download</Button>
    </div>
  );
}
