import React, { useState, useMemo } from "react";

// ---------------------------------------------------------------------------
// First Schedule (see sections 5 and 23) — ceiling area per district/taluka,
// in hectares (converted from Ha-Ares as printed), for land classes (a)-(e)
// per section 2(5), plus price-multiplier (col. 7).
// Class (d) is only prescribed for the specific paddy talukas named in the
// Schedule (rows 1-6); elsewhere it is not a distinct class ("....").
// ---------------------------------------------------------------------------
const SCHEDULE = [
  { name: "Bombay Suburban", a: 7.2843, b: 10.9265, c: 14.5686, d: 14.5686, e: 21.8529, price: 150 },
  { name: "Thana", a: 7.2843, b: 10.9265, c: 14.5686, d: 14.5686, e: 21.8529, price: 150 },
  { name: "Kolaba", a: 7.2843, b: 10.9265, c: 14.5686, d: 14.5686, e: 21.8529, price: 150 },
  { name: "Ratnagiri", a: 7.2843, b: 10.9265, c: 14.5686, d: 14.5686, e: 21.8529, price: 150 },
  { name: "Bhandara", a: 7.2843, b: 10.9265, c: 14.5686, d: 14.5686, e: 21.8529, price: 250 },
  { name: "Brahmapuri / Gadchiroli / Sironcha (Chandrapur Dist.)", a: 7.2843, b: 10.9265, c: 14.5686, d: 14.5686, e: 21.8529, price: 250 },
  { name: "Nashik", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Dhulia", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Jalgaon", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Ahmednagar", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Pune", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Satara", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Sangli", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Kolhapur", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Sholapur", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 200 },
  { name: "Aurangabad", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 200 },
  { name: "Parbhani", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 200 },
  { name: "Nanded", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 200 },
  { name: "Osmanabad", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 200 },
  { name: "Bhir", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 200 },
  { name: "Nagpur", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Wardha", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Chandrapur (excl. Brahmapuri, Gadchiroli, Sironcha)", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 250 },
  { name: "Akola", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Amravati", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
  { name: "Yeotmal", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 250 },
  { name: "Bhuldhana", a: 7.2843, b: 10.9265, c: 14.5686, d: null, e: 21.8529, price: 150 },
];

const CLASS_LABEL = {
  a: "Class (a) — assured perennial irrigation, 2 crops/yr",
  b: "Class (b) — assured irrigation, 1 crop/yr",
  c: "Class (c) — seasonal / unassured flow irrigation",
  d: "Class (d) — dry-crop, specified paddy talukas",
  e: "Class (e) — dry-crop land (general)",
};

const CLASS_SHORT = { a: "(a)", b: "(b)", c: "(c)", d: "(d)", e: "(e)" };

function ha(n) {
  return n === null || n === undefined || isNaN(n) ? "—" : n.toFixed(4).replace(/0+$/,"").replace(/\.$/,"");
}
function ha2(n) {
  return n === null || n === undefined || isNaN(n) ? "—" : n.toFixed(3);
}

export default function CeilingSimulator() {
  const [distIdx, setDistIdx] = useState(0);
  const [members, setMembers] = useState(5);
  const [useS6, setUseS6] = useState(false);
  const [holdings, setHoldings] = useState({ a: "", b: "", c: "", d: "", e: "" });

  const district = SCHEDULE[distIdx];
  const hasD = district.d !== null;

  const refClass = useMemo(() => {
    // Section 5(3): where both (d) & (e) held, convert into (e).
    // Where district has no (d), (e) is necessarily the reference.
    const dVal = parseFloat(holdings.d) || 0;
    const eVal = parseFloat(holdings.e) || 0;
    if (hasD && dVal > 0 && eVal === 0) return "d";
    return "e";
  }, [holdings, hasD]);

  const refCeiling = district[refClass];

  // Section 6: family unit >5 members — +1/5 ceiling per member above 5,
  // capped at twice the ceiling area.
  const adjustedRefCeiling = useMemo(() => {
    if (!useS6) return refCeiling;
    const extra = Math.max(0, members - 5);
    const bump = refCeiling * 0.2 * extra;
    const capped = Math.min(refCeiling + bump, refCeiling * 2);
    return capped;
  }, [useS6, members, refCeiling]);

  const rows = useMemo(() => {
    return ["a", "b", "c", "d", "e"].map((k) => {
      const ceiling = district[k];
      const actual = parseFloat(holdings[k]) || 0;
      const applicable = ceiling !== null;
      let factor = null;
      let equivalent = null;
      if (applicable) {
        if (k === refClass) {
          factor = 1;
          equivalent = actual;
        } else {
          // Section 5(3): proportion which the ceiling area for the class being
          // converted bears to the ceiling area for dry-crop land (reference class).
          factor = refCeiling / ceiling;
          equivalent = actual * factor;
        }
      }
      return { key: k, ceiling, actual, applicable, factor, equivalent };
    });
  }, [district, holdings, refClass, refCeiling, adjustedRefCeiling]);

  const totalEquivalent = rows.reduce((s, r) => s + (r.equivalent || 0), 0);
  const totalActualHeld = rows.reduce((s, r) => s + (parseFloat(holdings[r.key]) || 0), 0);
  const excess = totalEquivalent - adjustedRefCeiling;
  const isSurplus = excess > 0.0001;
  const fillPct = Math.min(100, (totalEquivalent / adjustedRefCeiling) * 100 || 0);

  function setHold(k, v) {
    if (v === "" || /^\d*\.?\d*$/.test(v)) {
      setHoldings((h) => ({ ...h, [k]: v }));
    }
  }

  function resetAll() {
    setHoldings({ a: "", b: "", c: "", d: "", e: "" });
  }

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,900;1,600&family=Source+Serif+4:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        input[type=number]::-webkit-inner-spin-button { opacity: 1; }
        .cs-select:focus, .cs-input:focus { outline: 2px solid #7A2A2A; outline-offset: 1px; }
        .cs-row:hover { background: rgba(122,42,42,0.04); }
        @media (max-width: 720px) {
          .cs-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div style={styles.sheet}>
        {/* Masthead */}
        <div style={styles.masthead}>
          <div style={styles.mastRule} />
          <div style={styles.eyebrow}>MAHARASHTRA ACT No. XXVII OF 1961</div>
          <h1 style={styles.title}>Ceiling Area Simulator</h1>
          <div style={styles.subtitle}>
            Section 5 — Ceiling Area, read with the First Schedule<br/>
            <span style={{ opacity: 0.7 }}>The Maharashtra Agricultural Lands (Ceiling on Holdings) Act, 1961</span>
          </div>
          <div style={styles.mastRule} />
        </div>

        {/* District selector */}
        <div style={styles.block}>
          <label style={styles.label}>§ 1 &nbsp; District / Taluka (First Schedule)</label>
          <select
            className="cs-select"
            value={distIdx}
            onChange={(e) => setDistIdx(Number(e.target.value))}
            style={styles.select}
          >
            {SCHEDULE.map((d, i) => (
              <option key={d.name} value={i}>{d.name}</option>
            ))}
          </select>

          <div style={styles.scheduleGrid} className="cs-grid">
            {["a", "b", "c", "d", "e"].map((k) => (
              <div key={k} style={styles.scheduleCard}>
                <div style={styles.scheduleClass}>{CLASS_SHORT[k]}</div>
                <div style={styles.scheduleVal}>
                  {district[k] !== null ? `${ha(district[k])} ha` : "n/a"}
                </div>
                <div style={styles.scheduleLabel}>{CLASS_LABEL[k]}</div>
              </div>
            ))}
          </div>
          <div style={styles.footnote}>
            Price per hectare of dry-crop land (col. 7): {district.price} × the assessment per hectare.
          </div>
        </div>

        {/* Section 6 family unit */}
        <div style={styles.block}>
          <label style={styles.label}>§ 2 &nbsp; Section 6 — Family unit exceeding five members (optional)</label>
          <div style={styles.checkRow}>
            <input
              type="checkbox"
              id="s6"
              checked={useS6}
              onChange={(e) => setUseS6(e.target.checked)}
              style={{ width: 16, height: 16 }}
            />
            <label htmlFor="s6" style={{ fontFamily: "'Source Serif 4', serif", fontSize: 14 }}>
              Apply the enlarged ceiling for a family unit of more than five members
            </label>
          </div>
          {useS6 && (
            <div style={{ marginTop: 10 }}>
              <input
                type="range"
                min={5}
                max={15}
                value={members}
                onChange={(e) => setMembers(Number(e.target.value))}
                style={{ width: "100%" }}
              />
              <div style={styles.footnote}>
                Family unit members: <strong>{members}</strong> &nbsp;→&nbsp; +1/5th of the reference ceiling for each
                member above five, capped at twice the ceiling area.
              </div>
            </div>
          )}
        </div>

        {/* Holdings input */}
        <div style={styles.block}>
          <label style={styles.label}>§ 3 &nbsp; Land actually held, by class (hectares)</label>
          <div style={styles.holdGrid} className="cs-grid">
            {["a", "b", "c", "d", "e"].map((k) => {
              const applicable = district[k] !== null;
              return (
                <div key={k} style={{ opacity: applicable ? 1 : 0.35 }}>
                  <div style={styles.holdLabel}>{CLASS_SHORT[k]} <span style={{ fontWeight: 400 }}>{applicable ? "" : "(not prescribed here)"}</span></div>
                  <input
                    className="cs-input"
                    type="text"
                    inputMode="decimal"
                    disabled={!applicable}
                    placeholder="0.000"
                    value={holdings[k]}
                    onChange={(e) => setHold(k, e.target.value)}
                    style={styles.numInput}
                  />
                </div>
              );
            })}
          </div>
          <button style={styles.resetBtn} onClick={resetAll}>Clear holdings</button>
        </div>

        {/* Conversion table */}
        <div style={styles.block}>
          <label style={styles.label}>
            § 4 &nbsp; Conversion to dry-crop equivalent — sub-section (3)
          </label>
          <div style={styles.footnote}>
            Reference class for this holding: <strong>{CLASS_SHORT[refClass]}</strong>
            {refClass === "e" && hasD ? " (both (d) and (e) held, or (d) not applicable — converted into (e) per the proviso)" : ""}
          </div>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Class</th>
                <th style={styles.th}>Ceiling (ha)</th>
                <th style={styles.th}>Held (ha)</th>
                <th style={styles.th}>Factor</th>
                <th style={styles.th}>Equivalent (ha)</th>
              </tr>
            </thead>
            <tbody>
              {rows.filter(r => r.applicable).map((r) => (
                <tr key={r.key} className="cs-row">
                  <td style={styles.td}>{CLASS_SHORT[r.key]}</td>
                  <td style={{ ...styles.td, fontFamily: "'IBM Plex Mono', monospace" }}>{ha2(r.ceiling)}</td>
                  <td style={{ ...styles.td, fontFamily: "'IBM Plex Mono', monospace" }}>{ha2(parseFloat(holdings[r.key]) || 0)}</td>
                  <td style={{ ...styles.td, fontFamily: "'IBM Plex Mono', monospace" }}>
                    {r.key === refClass ? "1.000" : `× ${(refCeiling / r.ceiling).toFixed(3)}`}
                  </td>
                  <td style={{ ...styles.td, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>{ha2(r.equivalent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Result */}
        <div style={styles.resultBlock}>
          <label style={styles.label}>§ 5 &nbsp; Result — Declaration under section 5(3)</label>

          <div style={styles.gaugeWrap}>
            <div style={styles.gaugeTrack}>
              <div
                style={{
                  ...styles.gaugeFill,
                  width: `${fillPct}%`,
                  background: isSurplus ? "#B23B3B" : "#2F5233",
                }}
              />
              <div style={styles.gaugeMarker} />
            </div>
            <div style={styles.gaugeLabels}>
              <span>0 ha</span>
              <span>Ceiling: {ha2(adjustedRefCeiling)} ha</span>
            </div>
          </div>

          <div style={styles.resultGrid}>
            <div style={styles.resultCard}>
              <div style={styles.resultCardLabel}>Total land held (actual)</div>
              <div style={styles.resultCardVal}>{ha2(totalActualHeld)} ha</div>
            </div>
            <div style={styles.resultCard}>
              <div style={styles.resultCardLabel}>Dry-crop equivalent holding</div>
              <div style={styles.resultCardVal}>{ha2(totalEquivalent)} ha</div>
            </div>
            <div style={styles.resultCard}>
              <div style={styles.resultCardLabel}>Ceiling area {useS6 ? "(as enlarged, s.6)" : ""}</div>
              <div style={styles.resultCardVal}>{ha2(adjustedRefCeiling)} ha</div>
            </div>
          </div>

          <div style={{ ...styles.seal, borderColor: isSurplus ? "#B23B3B" : "#2F5233", color: isSurplus ? "#B23B3B" : "#2F5233" }}>
            <div style={styles.sealInner}>
              {isSurplus ? "SURPLUS" : "WITHIN"}
              <div style={styles.sealSub}>{isSurplus ? "LAND DECLARED" : "CEILING LIMIT"}</div>
            </div>
          </div>

          <div style={styles.verdictText}>
            {isSurplus ? (
              <>Holding exceeds the ceiling area by <strong>{ha2(excess)} hectares</strong> (dry-crop equivalent). This excess is liable to be delimited as surplus land under section 5(3) read with sections 16–21; the holder selects, under section 16, which parcels to retain up to the ceiling area.</>
            ) : (
              <>Holding is <strong>{ha2(Math.abs(excess))} hectares</strong> within the ceiling area. No land is presently liable to be declared surplus on this computation.</>
            )}
          </div>
        </div>

        <div style={styles.disclaimer}>
          Simulation only, for illustrative computation under section 5(3) of the Act using First Schedule
          figures as printed (text as on 6 June 2024). Actual determination requires a Collector's enquiry
          under sections 14–21, family-unit aggregation under section 4, exemptions under section 47, and
          transfer/partition adjustments under sections 8–11A.
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#EDE7D6",
    padding: "32px 16px",
    fontFamily: "'Source Serif 4', Georgia, serif",
    color: "#241F1C",
  },
  sheet: {
    maxWidth: 760,
    margin: "0 auto",
    background: "#F7F3E9",
    border: "1px solid #d8cfb6",
    boxShadow: "0 1px 3px rgba(36,31,28,0.08), 0 12px 32px rgba(36,31,28,0.06)",
    padding: "36px 32px 28px",
  },
  masthead: { textAlign: "center", marginBottom: 28 },
  mastRule: { height: 2, background: "#7A2A2A", margin: "10px 0" },
  eyebrow: {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 11,
    letterSpacing: "0.14em",
    color: "#7A2A2A",
    marginBottom: 6,
  },
  title: {
    fontFamily: "'Playfair Display', serif",
    fontWeight: 900,
    fontSize: 34,
    margin: "4px 0 8px",
    letterSpacing: "-0.01em",
    color: "#000",
  },
  subtitle: { fontSize: 14, lineHeight: 1.5 },
  block: { marginTop: 26 },
  label: {
    display: "block",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 11.5,
    letterSpacing: "0.06em",
    color: "#7A2A2A",
    marginBottom: 10,
    textTransform: "uppercase",
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    fontFamily: "'Source Serif 4', serif",
    fontSize: 15,
    border: "1px solid #c9bd9c",
    background: "#fff",
    borderRadius: 2,
    color: "#000",
  },
  scheduleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: 8,
    marginTop: 14,
  },
  scheduleCard: {
    border: "1px solid #d8cfb6",
    background: "#fffdf8",
    padding: "10px 8px",
    textAlign: "center",
  },
  scheduleClass: { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 16, color: "#7A2A2A" },
  scheduleVal: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, margin: "4px 0" },
  scheduleLabel: { fontSize: 10.5, lineHeight: 1.3, opacity: 0.75 },
  footnote: { fontSize: 12.5, opacity: 0.75, marginTop: 10, lineHeight: 1.5 },
  checkRow: { display: "flex", alignItems: "center", gap: 8 },
  holdGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: 10,
  },
  holdLabel: { fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 14, marginBottom: 6, color: "#7A2A2A" },
  numInput: {
    width: "100%",
    padding: "9px 10px",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 14,
    border: "1px solid #c9bd9c",
    background: "#fff",
    borderRadius: 2,
    color: "#000",
  },
  resetBtn: {
    marginTop: 14,
    background: "none",
    border: "1px solid #7A2A2A",
    color: "#7A2A2A",
    padding: "6px 14px",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 12,
    letterSpacing: "0.04em",
    cursor: "pointer",
  },
  table: { width: "100%", borderCollapse: "collapse", marginTop: 12 },
  th: {
    textAlign: "left",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 11,
    letterSpacing: "0.05em",
    color: "#7A2A2A",
    borderBottom: "2px solid #7A2A2A",
    padding: "6px 8px",
    textTransform: "uppercase",
  },
  td: { padding: "8px", borderBottom: "1px solid #e2d9bf", fontSize: 13.5 },
  resultBlock: {
    marginTop: 30,
    paddingTop: 26,
    borderTop: "2px solid #7A2A2A",
  },
  gaugeWrap: { marginTop: 6 },
  gaugeTrack: {
    position: "relative",
    height: 22,
    background: "#e6dfc6",
    border: "1px solid #c9bd9c",
    overflow: "hidden",
  },
  gaugeFill: { height: "100%", transition: "width 0.4s ease" },
  gaugeMarker: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 2,
    background: "#241F1C",
  },
  gaugeLabels: {
    display: "flex",
    justifyContent: "space-between",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 11,
    marginTop: 6,
    opacity: 0.75,
  },
  resultGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
    marginTop: 20,
  },
  resultCard: { border: "1px solid #d8cfb6", background: "#fffdf8", padding: "12px 10px", textAlign: "center" },
  resultCardLabel: { fontSize: 11, opacity: 0.7, marginBottom: 6, lineHeight: 1.3 },
  resultCardVal: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 17, fontWeight: 600 },
  seal: {
    width: 118,
    height: 118,
    borderRadius: "50%",
    border: "3px double currentColor",
    margin: "28px auto 14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transform: "rotate(-6deg)",
  },
  sealInner: {
    textAlign: "center",
    fontFamily: "'Playfair Display', serif",
    fontWeight: 900,
    fontSize: 18,
    letterSpacing: "0.03em",
  },
  sealSub: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 8.5, fontWeight: 500, marginTop: 3, letterSpacing: "0.06em" },
  verdictText: { fontSize: 14, lineHeight: 1.6, textAlign: "center", maxWidth: 560, margin: "0 auto" },
  disclaimer: {
    marginTop: 28,
    paddingTop: 16,
    borderTop: "1px solid #d8cfb6",
    fontSize: 11,
    lineHeight: 1.6,
    opacity: 0.65,
    fontFamily: "'IBM Plex Mono', monospace",
  },
};
