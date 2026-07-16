import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CommandPalette } from "./CommandPalette";
import { ToolHelpModal } from "./ToolHelpModal";
import { Button } from "./ui";
import {
  IconChisel,
  IconClock,
  IconHelp,
  IconKeyboard,
  IconLayers,
  IconMenu,
  IconMoon,
  IconSearch,
  IconSpark,
  IconStar,
  IconSun,
  categoryIcon,
} from "./icons";
import { CATEGORIES, TOOLS, getTool, type ToolCategory } from "../data/tools";
import { useApp } from "../lib/app-context";
import { renderTool } from "../tools/registry";

export function AppLayout() {
  const { toolId } = useParams();
  const navigate = useNavigate();
  const {
    favorites,
    recent,
    toggleFavorite,
    markRecent,
    toast,
    theme,
    toggleTheme,
    hasSeenHelp,
    markHelpSeen,
  } = useApp();
  const [q, setQ] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const tool = toolId ? getTool(toolId) : null;

  useEffect(() => {
    if (!toolId) {
      setHelpOpen(false);
      return;
    }
    setHelpOpen(!hasSeenHelp(toolId));
  }, [toolId, hasSeenHelp]);

  useEffect(() => {
    if (toolId) markRecent(toolId);
  }, [toolId, markRecent]);

  function closeHelp() {
    if (toolId) markHelpSeen(toolId);
    setHelpOpen(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "q") {
        e.preventDefault();
        e.stopPropagation();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return TOOLS;
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.keywords.some((k) => k.includes(query)) ||
        t.category.toLowerCase().includes(query),
    );
  }, [q]);

  const favTools = favorites
    .map((id) => getTool(id))
    .filter(Boolean) as typeof TOOLS;
  const recentTools = recent
    .map((id) => getTool(id))
    .filter(Boolean) as typeof TOOLS;

  function go(id?: string) {
    setHelpOpen(false);
    navigate(id ? `/t/${id}` : "/");
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      {sidebarOpen ? (
        <div className="scrim" onClick={() => setSidebarOpen(false)} />
      ) : null}
      <aside className={`sidebar${sidebarOpen ? " open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setSidebarOpen(false)}>
          <div className="brand-mark" aria-hidden>
            <IconChisel size={18} />
          </div>
          <div className="brand-text">
            <div className="brand-name">Chisel</div>
            <div className="brand-tag">{TOOLS.length} sharp utilities</div>
          </div>
        </Link>

        <div className="sidebar-search">
          <label className="search-field">
            <span className="search-ico" aria-hidden>
              <IconSearch size={15} />
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter tools"
            />
            <kbd>Ctrl+Q</kbd>
          </label>
        </div>

        <div className="nav-scroll">
          {favTools.length > 0 && !q ? (
            <div className="nav-section">
              <div className="nav-section-title">
                <span className="nav-section-label">
                  <IconStar size={12} filled />
                  Favorites
                </span>
              </div>
              {favTools.map((t) => (
                <NavItem
                  key={`fav-${t.id}`}
                  active={toolId === t.id}
                  label={t.name}
                  category={t.category}
                  favorited
                  onClick={() => go(t.id)}
                  onFav={() => toggleFavorite(t.id)}
                />
              ))}
            </div>
          ) : null}

          {recentTools.length > 0 && !q ? (
            <div className="nav-section">
              <div className="nav-section-title">
                <span className="nav-section-label">
                  <IconClock size={12} />
                  Recent
                </span>
              </div>
              {recentTools.slice(0, 6).map((t) => (
                <NavItem
                  key={`recent-${t.id}`}
                  active={toolId === t.id}
                  label={t.name}
                  category={t.category}
                  favorited={favorites.includes(t.id)}
                  onClick={() => go(t.id)}
                  onFav={() => toggleFavorite(t.id)}
                />
              ))}
            </div>
          ) : null}

          {q ? (
            <div className="nav-section">
              <div className="nav-section-title">
                <span className="nav-section-label">
                  <IconSearch size={12} />
                  Results
                </span>
                <span>{filtered.length}</span>
              </div>
              {filtered.map((t) => (
                <NavItem
                  key={`search-${t.id}`}
                  active={toolId === t.id}
                  label={t.name}
                  category={t.category}
                  favorited={favorites.includes(t.id)}
                  onClick={() => go(t.id)}
                  onFav={() => toggleFavorite(t.id)}
                />
              ))}
            </div>
          ) : (
            CATEGORIES.map((cat) => {
              const items = TOOLS.filter((t) => t.category === cat);
              return (
                <div className="nav-section" key={cat}>
                  <div className="nav-section-title">
                    <span className="nav-section-label">
                      {categoryIcon(cat, 12)}
                      {cat}
                    </span>
                    <span>{items.length}</span>
                  </div>
                  {items.map((t) => (
                    <NavItem
                      key={t.id}
                      active={toolId === t.id}
                      label={t.name}
                      category={t.category}
                      favorited={favorites.includes(t.id)}
                      onClick={() => go(t.id)}
                      onFav={() => toggleFavorite(t.id)}
                    />
                  ))}
                </div>
              );
            })
          )}
        </div>

        <div className="sidebar-footer">
          <div className="footer-chip">
            <IconSpark size={14} />
            <span>Saves stay on this device</span>
          </div>
          <p className="footer-credit">
            Made by <strong>Xusnitdinov Azizbek</strong>
          </p>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            {tool ? (
              <>
                <div className="crumb">
                  <span className="crumb-ico">{categoryIcon(tool.category, 12)}</span>
                  {tool.category}
                </div>
                <div className="tool-title-row">
                  <h1 className="tool-title">{tool.name}</h1>
                  <button
                    type="button"
                    className="tool-help-trigger"
                    onClick={() => setHelpOpen(true)}
                    aria-label="What does this tool do?"
                    title="What does this tool do?"
                  >
                    <IconHelp size={16} />
                  </button>
                </div>
                <p className="tool-desc">{tool.description}</p>
              </>
            ) : (
              <>
                <div className="crumb">Home</div>
                <h1 className="tool-title">Your bench</h1>
                <p className="tool-desc">
                  Search, favorite, and ship through {TOOLS.length} utilities.
                </p>
              </>
            )}
          </div>
          <div className="topbar-actions">
            <Button
              type="button"
              className="mobile-toggle icon-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open tools"
              title="Tools"
            >
              <IconMenu />
            </Button>
            {tool ? (
              <Button
                type="button"
                className="icon-btn"
                onClick={(e) => {
                  e.preventDefault();
                  toggleFavorite(tool.id);
                }}
                aria-label={
                  favorites.includes(tool.id) ? "Remove favorite" : "Favorite"
                }
                title={
                  favorites.includes(tool.id) ? "Remove favorite" : "Favorite"
                }
              >
                <IconStar filled={favorites.includes(tool.id)} />
              </Button>
            ) : null}

            <div className="theme-switch" role="group" aria-label="Theme">
              <button
                type="button"
                className={theme === "light" ? "on" : ""}
                onClick={() => theme !== "light" && toggleTheme()}
                title="Light mode"
                aria-label="Light mode"
                aria-pressed={theme === "light"}
              >
                <IconSun size={16} />
              </button>
              <button
                type="button"
                className={theme === "dark" ? "on" : ""}
                onClick={() => theme !== "dark" && toggleTheme()}
                title="Dark mode"
                aria-label="Dark mode"
                aria-pressed={theme === "dark"}
              >
                <IconMoon size={16} />
              </button>
            </div>

            <Button
              type="button"
              variant="ghost"
              className="icon-btn"
              onClick={() => setPaletteOpen(true)}
              title="Search tools (Ctrl+Q)"
              aria-label="Search tools"
            >
              <IconSearch />
            </Button>
          </div>
        </header>

        <main className="content" key={toolId ?? "home"}>
          <div className="content-enter">
            {tool ? renderTool(tool.id) : <Home onOpen={(id) => go(id)} />}
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onPick={(id) => go(id)}
      />
      {helpOpen && tool ? (
        <ToolHelpModal
          tool={tool}
          onClose={closeHelp}
          firstVisit={!hasSeenHelp(tool.id)}
        />
      ) : null}
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}

function NavItem({
  label,
  category,
  active,
  favorited,
  onClick,
  onFav,
}: {
  label: string;
  category: ToolCategory;
  active?: boolean;
  favorited?: boolean;
  onClick: () => void;
  onFav: () => void;
}) {
  return (
    <div className={`nav-item${active ? " active" : ""}`}>
      <button type="button" className="nav-item-main" onClick={onClick}>
        <span className="nav-ico" aria-hidden>
          {categoryIcon(category, 14)}
        </span>
        <span className="nav-item-label">{label}</span>
      </button>
      <button
        type="button"
        className={`fav-btn${favorited ? " on" : ""}`}
        aria-label={favorited ? "Remove favorite" : "Add favorite"}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onFav();
        }}
      >
        <IconStar size={14} filled={!!favorited} />
      </button>
    </div>
  );
}

function Home({ onOpen }: { onOpen: (id: string) => void }) {
  const featured = TOOLS.filter((t) => t.featured);
  const mobile = TOOLS.filter((t) => t.bench === "mobile");
  const desk = TOOLS.filter((t) => t.bench === "desk");
  const converters = TOOLS.filter((t) => t.group === "converter");
  const github = TOOLS.filter((t) => t.group === "github");
  return (
    <div>
      <section className="home-hero">
        <h1>
          Cut through the noise with <span>{TOOLS.length}</span> sharp tools.
        </h1>
        <p>
          API checks, pixel tests, file converters, GitHub helpers, and mobile
          touch labs — one fast bench on your device.
        </p>
        <div className="stat-row">
          <div className="stat-pill">
            <IconLayers size={14} />
            <strong>{TOOLS.length}</strong> tools
          </div>
          <div className="stat-pill">
            <IconSpark size={14} />
            <strong>{CATEGORIES.length}</strong> categories
          </div>
          <div className="stat-pill">
            <IconKeyboard size={14} />
            <strong>Ctrl+Q</strong> palette
          </div>
        </div>
        <p className="home-credit">
          Made by <strong>Xusnitdinov Azizbek</strong>
        </p>
      </section>

      <div className="section-head">
        <h2>Start here</h2>
        <span className="faint">Featured tools</span>
      </div>
      <div className="tool-grid">
        {featured.map((t) => (
          <ToolCard key={t.id} tool={t} onOpen={onOpen} />
        ))}
      </div>

      <div className="section-head">
        <h2>File converters</h2>
        <span className="faint">Word, PDF, CSV, images — in the browser</span>
      </div>
      <div className="tool-grid">
        {converters.map((t) => (
          <ToolCard key={t.id} tool={t} onOpen={onOpen} />
        ))}
      </div>

      <div className="section-head">
        <h2>GitHub bench</h2>
        <span className="faint">README, Actions, templates, and repo helpers</span>
      </div>
      <div className="tool-grid">
        {github.map((t) => (
          <ToolCard key={t.id} tool={t} onOpen={onOpen} />
        ))}
      </div>

      <div className="section-head">
        <h2>Mobile bench</h2>
        <span className="faint">Touch, sensors, and phone-friendly tools</span>
      </div>
      <div className="tool-grid">
        {mobile.map((t) => (
          <ToolCard key={t.id} tool={t} onOpen={onOpen} />
        ))}
      </div>

      <div className="section-head">
        <h2>Desk bench</h2>
        <span className="faint">Keyboard-first quick tests and utilities</span>
      </div>
      <div className="tool-grid">
        {desk.map((t) => (
          <ToolCard key={t.id} tool={t} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}

function ToolCard({
  tool: t,
  onOpen,
}: {
  tool: (typeof TOOLS)[number];
  onOpen: (id: string) => void;
}) {
  return (
    <button
      type="button"
      className="tool-card"
      onClick={() => onOpen(t.id)}
    >
      <div className="tool-card-top">
        <span className="tool-card-ico" aria-hidden>
          {categoryIcon(t.category, 16)}
        </span>
        <div className="tool-card-cat">{t.category}</div>
        {t.bench ? (
          <span className={`bench-badge bench-badge--${t.bench}`}>
            {t.bench === "mobile" ? "Mobile" : "Desk"}
          </span>
        ) : t.group === "converter" ? (
          <span className="bench-badge bench-badge--desk">Convert</span>
        ) : t.group === "github" ? (
          <span className="bench-badge bench-badge--mobile">GitHub</span>
        ) : null}
      </div>
      <div className="tool-card-name">{t.name}</div>
      <div className="tool-card-desc">{t.description}</div>
    </button>
  );
}
