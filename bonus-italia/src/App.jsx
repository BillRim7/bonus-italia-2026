import { useState, useMemo, useEffect } from "react";
import { categories, iseeColors, bonuses, tipoBadge } from "./data.js";
import { applySeo, categoryFromPath, pageSeo, pathForCategory } from "./seo.js";

export default function BonusItalia({ initialCategory = "all" }) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [filterType, setFilterType] = useState("all");

  const filtered = useMemo(() => {
    return bonuses.filter((b) => {
      const catMatch = activeCategory === "all" || b.categoria === activeCategory;
      const typeMatch = filterType === "all" || b.tipo === filterType;
      const searchMatch =
        searchQuery === "" ||
        b.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.descrizione.toLowerCase().includes(searchQuery.toLowerCase());
      return catMatch && typeMatch && searchMatch;
    });
  }, [activeCategory, searchQuery, filterType]);

  const counts = useMemo(() => {
    const c = {};
    categories.forEach((cat) => {
      c[cat.id] = cat.id === "all" ? bonuses.length : bonuses.filter((b) => b.categoria === cat.id).length;
    });
    return c;
  }, []);

  // Tasti avanti/indietro del browser: la categoria segue l'URL.
  useEffect(() => {
    const onPopState = () => setActiveCategory(categoryFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    applySeo(activeCategory);
  }, [activeCategory]);

  const goToCategory = (event, id) => {
    // Lascia al browser i click con tasti modificatori (apri in nuova scheda, ecc.).
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (id !== activeCategory) {
      window.history.pushState(null, "", pathForCategory(id));
      setActiveCategory(id);
    }
  };

  return (
    <div style={{
      fontFamily: "'Georgia', 'Times New Roman', serif",
      background: "#0e0e14",
      minHeight: "100vh",
      color: "#e8e0d0",
      padding: "0",
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
        padding: "40px 24px 32px",
        borderBottom: "1px solid #ffffff15",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: "radial-gradient(ellipse at 20% 50%, #e8173015 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, #009fe315 0%, transparent 50%)",
          pointerEvents: "none",
        }} />
        <div style={{ maxWidth: 960, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 40 }}>🇮🇹</span>
            <div>
              <h1 style={{
                margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: -0.5,
                color: "#fff", fontFamily: "'Georgia', serif",
              }}>
                {pageSeo(activeCategory).h1}
              </h1>
              <p style={{ margin: 0, color: "#94a3b8", fontSize: 14, marginTop: 2, fontFamily: "system-ui, sans-serif" }}>
                Tutte le agevolazioni attive • Aggiornato a Giugno 2026 • {bonuses.length} bonus catalogati
              </p>
            </div>
          </div>
          <div style={{
            background: "#ffffff10", border: "1px solid #ffffff20",
            borderRadius: 8, padding: "10px 14px", marginTop: 16,
            fontSize: 13, color: "#fbbf24", fontFamily: "system-ui, sans-serif",
            display: "flex", gap: 8, alignItems: "flex-start",
          }}>
            <span>⚠️</span>
            <span><strong>Nota fondamentale:</strong> L'ISEE è il "passaporto" per quasi tutti i bonus. Presentare la DSU al CAF ogni gennaio è essenziale per non perdere alcun beneficio. Verifica sempre su <strong>incentivi.gov.it</strong> e tramite l'App IO.</span>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 16px" }}>
        {/* Search + Filter */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="🔍  Cerca un bonus..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1, minWidth: 200,
              background: "#ffffff0d", border: "1px solid #ffffff20",
              borderRadius: 8, padding: "10px 14px", color: "#e8e0d0",
              fontSize: 14, fontFamily: "system-ui, sans-serif",
              outline: "none",
            }}
          />
          <div style={{ display: "flex", gap: 8 }}>
            {[
              { id: "all", label: "Tutti" },
              { id: "stabile", label: "🟢 Permanenti" },
              { id: "bando", label: "🟡 A bando" },
              { id: "nuovo", label: "🟣 Novità 2026" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilterType(t.id)}
                style={{
                  padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13,
                  fontFamily: "system-ui, sans-serif", border: "1px solid",
                  borderColor: filterType === t.id ? "#6366f1" : "#ffffff20",
                  background: filterType === t.id ? "#6366f130" : "transparent",
                  color: filterType === t.id ? "#a5b4fc" : "#94a3b8",
                  transition: "all 0.2s",
                }}
              >{t.label}</button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <nav aria-label="Categorie di bonus" style={{
          display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24,
        }}>
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={pathForCategory(cat.id)}
              aria-current={activeCategory === cat.id ? "page" : undefined}
              onClick={(e) => goToCategory(e, cat.id)}
              style={{
                textDecoration: "none",
                padding: "8px 16px", borderRadius: 100, cursor: "pointer",
                fontSize: 13, fontFamily: "system-ui, sans-serif",
                border: "1px solid",
                borderColor: activeCategory === cat.id ? "#e8173080" : "#ffffff20",
                background: activeCategory === cat.id ? "#e8173020" : "#ffffff08",
                color: activeCategory === cat.id ? "#fca5a5" : "#94a3b8",
                transition: "all 0.2s",
                display: "flex", alignItems: "center", gap: 6,
              }}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
              <span style={{
                background: "#ffffff15", borderRadius: 100,
                padding: "1px 7px", fontSize: 11,
                color: activeCategory === cat.id ? "#fca5a5" : "#64748b",
              }}>
                {counts[cat.id]}
              </span>
            </a>
          ))}
        </nav>

        {/* Results count */}
        <div style={{
          color: "#64748b", fontSize: 13, marginBottom: 16,
          fontFamily: "system-ui, sans-serif",
        }}>
          {filtered.length} bonus trovati
        </div>

        {/* Bonus List */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((bonus) => {
            const isOpen = expandedId === bonus.id;
            const iseeColor = iseeColors[bonus.isee] || "#64748b";
            const tipo = tipoBadge[bonus.tipo];

            return (
              <div
                key={bonus.id}
                style={{
                  background: isOpen ? "#ffffff0f" : "#ffffff08",
                  border: `1px solid ${isOpen ? "#ffffff25" : "#ffffff12"}`,
                  borderRadius: 12,
                  overflow: "hidden",
                  transition: "all 0.2s",
                }}
              >
                <button
                  onClick={() => setExpandedId(isOpen ? null : bonus.id)}
                  aria-expanded={isOpen}
                  style={{
                    width: "100%", textAlign: "left", background: "none",
                    border: "none", cursor: "pointer", padding: "14px 18px",
                    display: "flex", alignItems: "flex-start", gap: 12,
                  }}
                >
                  {/* Category emoji */}
                  <span style={{ fontSize: 22, flexShrink: 0, marginTop: 1 }}>
                    {categories.find((c) => c.id === bonus.categoria)?.emoji}
                  </span>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <h2 style={{
                        color: "#e8e0d0", fontSize: 15, fontWeight: 600,
                        fontFamily: "system-ui, sans-serif",
                        margin: 0, lineHeight: "inherit", letterSpacing: "normal",
                      }}>
                        {bonus.novita && <span style={{ color: "#a78bfa", marginRight: 4 }}>★</span>}
                        {bonus.nome}
                      </h2>
                    </div>
                    <div style={{
                      display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap",
                      alignItems: "center",
                    }}>
                      <span style={{
                        background: "#22c55e20", border: "1px solid #22c55e30",
                        color: "#4ade80", borderRadius: 6, padding: "2px 10px",
                        fontSize: 12, fontFamily: "system-ui, sans-serif", fontWeight: 600,
                      }}>
                        💰 {bonus.importo}
                      </span>
                      <span style={{
                        background: `${iseeColor}20`, border: `1px solid ${iseeColor}30`,
                        color: iseeColor, borderRadius: 6, padding: "2px 10px",
                        fontSize: 12, fontFamily: "system-ui, sans-serif",
                      }}>
                        {bonus.isee}
                      </span>
                      <span style={{
                        background: tipo.bg, border: `1px solid ${tipo.color}30`,
                        color: tipo.color, borderRadius: 6, padding: "2px 10px",
                        fontSize: 12, fontFamily: "system-ui, sans-serif",
                      }}>
                        {tipo.label}
                      </span>
                    </div>
                  </div>
                  <span style={{
                    color: "#64748b", fontSize: 18, flexShrink: 0, marginTop: 4,
                    transition: "transform 0.2s",
                    transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}>▾</span>
                </button>

                {/* Sempre nell'HTML (anche da chiuso) così i motori di ricerca leggono i dettagli */}
                <div hidden={!isOpen} style={{
                  padding: "0 18px 18px 18px",
                  borderTop: "1px solid #ffffff10",
                  marginTop: -4,
                  paddingTop: 16,
                }}>
                  <p style={{
                    margin: "0 0 14px", color: "#94a3b8", fontSize: 14,
                    lineHeight: 1.6, fontFamily: "system-ui, sans-serif",
                  }}>
                    {bonus.descrizione}
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                    <div style={{
                      background: "#ffffff08", borderRadius: 8, padding: "10px 14px",
                    }}>
                      <div style={{ fontSize: 11, color: "#64748b", fontFamily: "system-ui, sans-serif", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Come richiederlo</div>
                      <div style={{ fontSize: 13, color: "#cbd5e1", fontFamily: "system-ui, sans-serif" }}>{bonus.come}</div>
                    </div>
                    <div style={{
                      background: "#ffffff08", borderRadius: 8, padding: "10px 14px",
                    }}>
                      <div style={{ fontSize: 11, color: "#64748b", fontFamily: "system-ui, sans-serif", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Scadenza</div>
                      <div style={{ fontSize: 13, color: "#cbd5e1", fontFamily: "system-ui, sans-serif" }}>{bonus.scadenza}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 12 }}>
                    <a
                      href={bonus.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        color: "#93c5fd", fontSize: 13, textDecoration: "none",
                        fontFamily: "system-ui, sans-serif",
                        borderBottom: "1px solid #93c5fd40",
                        paddingBottom: 1,
                      }}
                    >
                      🔗 Vai al sito ufficiale →
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{
            textAlign: "center", color: "#64748b", padding: "60px 0",
            fontFamily: "system-ui, sans-serif",
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <p>Nessun bonus trovato con i criteri selezionati.</p>
          </div>
        )}

        {/* Footer */}
        <div style={{
          marginTop: 40, padding: "20px", background: "#ffffff08",
          borderRadius: 12, border: "1px solid #ffffff12",
          fontFamily: "system-ui, sans-serif",
        }}>
          <h3 style={{ margin: "0 0 12px", color: "#e8e0d0", fontSize: 15 }}>📌 Fonti Ufficiali da Monitorare</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
            {[
              { label: "incentivi.gov.it", desc: "Portale unico incentivi", url: "https://incentivi.gov.it" },
              { label: "App IO", desc: "Notifiche bonus automatiche", url: "https://io.italia.it" },
              { label: "INPS.it", desc: "Domande e prestazioni", url: "https://www.inps.it" },
              { label: "Agenzie Entrate", desc: "Detrazioni fiscali", url: "https://www.agenziaentrate.gov.it" },
              { label: "CAF di zona", desc: "Consulenza gratuita ISEE", url: "#" },
              { label: "GSE.it", desc: "Conto Termico 3.0", url: "https://www.gse.it" },
            ].map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: "#ffffff08", borderRadius: 8, padding: "10px 12px",
                  textDecoration: "none", display: "block",
                  border: "1px solid #ffffff15",
                  transition: "background 0.2s",
                }}
              >
                <div style={{ color: "#60a5fa", fontSize: 13, fontWeight: 600 }}>{s.label}</div>
                <div style={{ color: "#64748b", fontSize: 12, marginTop: 2 }}>{s.desc}</div>
              </a>
            ))}
          </div>
          <p style={{ color: "#475569", fontSize: 12, marginTop: 16, margin: "16px 0 0" }}>
            ⚠️ Questa guida ha scopo informativo. Gli importi e le condizioni possono variare. Verifica sempre sui siti ufficiali o rivolgiti a un CAF/patronato prima di presentare domanda.
          </p>
        </div>
      </div>
    </div>
  );
}