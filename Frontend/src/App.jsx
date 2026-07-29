import React, { useState, useMemo } from "react";

// ---------------------------------------------------------------------------
// First Schedule (see sections 5 and 23) — ceiling area per district/taluka.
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
const CLASSES = ["a", "b", "c", "d", "e"];

function ha2(n) {
  return n === null || n === undefined || isNaN(n) ? "—" : n.toFixed(3);
}

function money(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return "₹ " + Math.round(n).toLocaleString("en-IN");
}

function num(v) {
  const f = parseFloat(v);
  return isNaN(f) ? 0 : f;
}

export default function CeilingSimulator() {
  const [distIdx, setDistIdx] = useState(0);
  const [members, setMembers] = useState([
    { id: 1, label: "Self / Head of family unit", a: "", b: "", c: "", d: "", e: "" }
  ]);
  const [nextUid, setNextUid] = useState(2);

  const [useS6, setUseS6] = useState(false);
  const [s6MembersCount, setS6MembersCount] = useState(5);

  const [exemptedLandInput, setExemptedLandInput] = useState("");

  const [showComp, setShowComp] = useState(false);
  const [assessmentInput, setAssessmentInput] = useState("");
  const [condition, setCondition] = useState("normal");

  const currentDistrict = SCHEDULE[distIdx];
  const hasD = currentDistrict.d !== null;

  // Aggregate holdings
  const agg = useMemo(() => {
    const res = { a: 0, b: 0, c: 0, d: 0, e: 0 };
    members.forEach((m) => {
      CLASSES.forEach((k) => {
        res[k] += num(m[k]);
      });
    });
    return res;
  }, [members]);

  const refClass = useMemo(() => {
    return (hasD && agg.d > 0 && agg.e === 0) ? "d" : "e";
  }, [hasD, agg]);

  const refCeiling = currentDistrict[refClass];

  const s6Ceiling = useMemo(() => {
    if (!useS6) return refCeiling;
    const extra = Math.max(0, s6MembersCount - 5);
    const bump = refCeiling * 0.2 * extra;
    return Math.min(refCeiling + bump, refCeiling * 2);
  }, [useS6, s6MembersCount, refCeiling]);

  const exempted = num(exemptedLandInput);

  const { effectiveCeiling, exemptNoteType } = useMemo(() => {
    if (exempted > 0) {
      if (exempted < s6Ceiling) {
        return { effectiveCeiling: s6Ceiling - exempted, exemptNoteType: "partial" };
      } else {
        return { effectiveCeiling: 0, exemptNoteType: "exceeded" };
      }
    }
    return { effectiveCeiling: s6Ceiling, exemptNoteType: "none" };
  }, [exempted, s6Ceiling]);

  // Conversion table calculation
  const { conversionRows, totalActual, totalEquivalent } = useMemo(() => {
    let totEq = 0;
    let totAct = 0;
    const rows = [];

    CLASSES.forEach((k) => {
      const ceiling = currentDistrict[k];
      if (ceiling === null) return;
      const actual = agg[k];
      totAct += actual;

      let factor, equivalent;
      if (k === refClass) {
        factor = 1;
        equivalent = actual;
      } else {
        factor = refCeiling / ceiling;
        equivalent = actual * factor;
      }
      totEq += equivalent;

      rows.push({
        classKey: k,
        ceiling,
        actual,
        factor,
        equivalent,
        isRef: k === refClass
      });
    });

    return { conversionRows: rows, totalActual: totAct, totalEquivalent: totEq };
  }, [currentDistrict, agg, refClass, refCeiling]);

  const excess = totalEquivalent - effectiveCeiling;
  const isSurplus = excess > 0.0001;
  const fillPct = Math.min(100, (totalEquivalent / (effectiveCeiling || 1)) * 100 || 0);

  const entLabel = useMemo(() => {
    if (useS6 && exempted > 0) return "Entitlement (s.6 enlarged, s.7 narrowed)";
    if (useS6) return "Entitlement (s.6 enlarged)";
    if (exempted > 0) return "Entitlement (s.7 narrowed)";
    return "Entitlement";
  }, [useS6, exempted]);

  // Compensation calculation
  const compCalc = useMemo(() => {
    if (!showComp) return null;
    const rate = num(assessmentInput);
    if (!isSurplus || rate <= 0) return { valid: false, rate };

    let pricePerHa = Math.min(rate * currentDistrict.price, 1000);
    let note = "Clause (a): dry-crop price, capped at ₹1,000/hectare.";

    if (condition === "uncultivated") {
      pricePerHa *= 0.25;
      note = "Proviso: land uncultivated for 3 continuous years — price reduced to 25%.";
    } else if (condition === "bhumidhari") {
      pricePerHa = Math.max(0, pricePerHa - 3 * rate);
      note = "Further proviso (i): Bhumidhari / Occupant Class II — price reduced by 3× the assessed revenue.";
    } else if (condition === "impartible") {
      pricePerHa *= (2 / 3);
      note = "Further proviso (ii): impartible & non-transferable land — two-thirds of the clause (a)/(b) price.";
    } else if (condition === "govtLease") {
      pricePerHa *= 0.1;
      note = "Further proviso (iii): land held on lease from Government — 10% of the clause (a)/(b) price.";
    }

    const total = pricePerHa * excess;
    return {
      valid: true,
      pricePerHa,
      total,
      note
    };
  }, [showComp, assessmentInput, currentDistrict.price, isSurplus, condition, excess]);

  // Handlers for members
  const updateMemberName = (id, newLabel) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, label: newLabel } : m)));
  };

  const updateMemberHolding = (id, classKey, val) => {
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, [classKey]: val } : m)));
    }
  };

  const addMember = () => {
    setMembers((prev) => [
      ...prev,
      { id: nextUid, label: `Family member ${prev.length + 1}`, a: "", b: "", c: "", d: "", e: "" }
    ]);
    setNextUid((id) => id + 1);
  };

  const removeMember = (id) => {
    if (members.length > 1) {
      setMembers((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const resetAll = () => {
    setMembers([
      { id: nextUid, label: "Self / Head of family unit", a: "", b: "", c: "", d: "", e: "" }
    ]);
    setNextUid((id) => id + 1);
    setExemptedLandInput("");
    setAssessmentInput("");
    setCondition("normal");
  };

  return (
    <div className="sheet">
      {/* Masthead */}
      <div className="masthead">
        <div className="mast-rule"></div>
        <div className="eyebrow">MAHARASHTRA ACT No. XXVII OF 1961</div>
        <h1>Ceiling Area Simulator</h1>
        <div className="subtitle">
          Sections 4, 5, 6, 7 &amp; 23 — Family unit, ceiling area, exemption &amp; compensation<br />
          <span>The Maharashtra Agricultural Lands (Ceiling on Holdings) Act, 1961</span>
        </div>
        <div className="mast-rule"></div>
      </div>

      {/* District */}
      <div className="block">
        <label className="section-label">§ 1 &nbsp; District / Taluka (First Schedule)</label>
        <select
          id="district"
          value={distIdx}
          onChange={(e) => setDistIdx(parseInt(e.target.value, 10))}
        >
          {SCHEDULE.map((d, i) => (
            <option key={i} value={i}>
              {d.name}
            </option>
          ))}
        </select>
        <div className="schedule-grid" id="scheduleGrid">
          {CLASSES.map((k) => (
            <div key={k} className="schedule-card">
              <div className="schedule-class">{CLASS_SHORT[k]}</div>
              <div className="schedule-val">
                {currentDistrict[k] !== null ? ha2(currentDistrict[k]) + " ha" : "n/a"}
              </div>
              <div className="schedule-label">{CLASS_LABEL[k]}</div>
            </div>
          ))}
        </div>
        <div className="footnote" id="priceNote">
          Price multiplier (col. 7): {currentDistrict.price}× the assessment per hectare of dry-crop land.
        </div>
      </div>

      {/* Section 4 */}
      <div className="block">
        <label className="section-label">§ 2 &nbsp; Section 4 — Land held by each member of the family unit</label>
        <div className="footnote">
          All land held by each member — spouse, minor sons, minor unmarried daughters — is aggregated for the family unit's ceiling.
        </div>
        <div id="members">
          {members.map((m) => (
            <div key={m.id} className="member-card">
              <div className="member-head">
                <input
                  type="text"
                  className="member-name"
                  value={m.label}
                  onChange={(e) => updateMemberName(m.id, e.target.value)}
                />
                {members.length > 1 && (
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={() => removeMember(m.id)}
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="hold-grid">
                {CLASSES.map((k) => {
                  const applicable = currentDistrict[k] !== null;
                  return (
                    <div key={k} style={{ opacity: applicable ? 1 : 0.35 }}>
                      <div className="hold-label">{CLASS_SHORT[k]}</div>
                      <input
                        type="text"
                        inputMode="decimal"
                        className="num-input"
                        placeholder="0.000"
                        disabled={!applicable}
                        value={m[k]}
                        onChange={(e) => updateMemberHolding(m.id, k, e.target.value)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="btn-row">
          <button type="button" className="add-btn" id="addMember" onClick={addMember}>
            + Add family-unit member
          </button>
          <button type="button" className="reset-btn" id="resetAll" onClick={resetAll}>
            Clear all
          </button>
        </div>
      </div>

      {/* Section 6 */}
      <div className="block">
        <label className="section-label">§ 3 &nbsp; Section 6 — Family unit exceeding five members</label>
        <div className="check-row">
          <input
            type="checkbox"
            id="useS6"
            checked={useS6}
            onChange={(e) => setUseS6(e.target.checked)}
          />
          <label htmlFor="useS6">Apply the enlarged ceiling for a family unit of more than five members</label>
        </div>
        {useS6 && (
          <div id="s6Panel" style={{ marginTop: 10 }}>
            <input
              type="range"
              min="5"
              max="15"
              value={s6MembersCount}
              onChange={(e) => setS6MembersCount(parseInt(e.target.value, 10))}
              style={{ width: "100%" }}
            />
            <div className="footnote">
              Family unit members: <strong id="s6MembersVal">{s6MembersCount}</strong> &nbsp;→&nbsp; +1/5th of the reference ceiling for each member above five, capped at twice the ceiling area.
            </div>
          </div>
        )}
      </div>

      {/* Section 7 */}
      <div className="block">
        <label className="section-label">§ 4 &nbsp; Section 7 — Exempted land held in addition</label>
        <div className="footnote">
          Enter any exempted land (section 47) held by the same holder — it narrows how much other (non-exempt) land may still be held.
        </div>
        <input
          type="text"
          inputMode="decimal"
          placeholder="Exempted land held (ha) — leave blank if none"
          id="exemptedLand"
          className="num-input"
          value={exemptedLandInput}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "" || /^\d*\.?\d*$/.test(v)) setExemptedLandInput(v);
          }}
        />
        <div className="footnote" id="exemptNote">
          {exemptNoteType === "partial" && (
            <span>Entitled to hold up to <strong>{ha2(effectiveCeiling)} ha</strong> of other (non-exempt) land — s.7(a).</span>
          )}
          {exemptNoteType === "exceeded" && (
            <span>Exempted land already equals or exceeds the ceiling area — <strong>not entitled to hold any non-exempt land</strong> at all — s.7(b).</span>
          )}
        </div>
      </div>

      {/* Conversion table */}
      <div className="block">
        <label className="section-label">§ 5 &nbsp; Section 5(3) — Conversion to dry-crop equivalent</label>
        <div className="footnote" id="refNote">
          Reference class: <strong>{CLASS_SHORT[refClass]}</strong>
          {refClass === "e" && hasD && " — both (d) and (e) held, or (d) not applicable here, so conversion is into (e) per the proviso."}
        </div>
        <table>
          <thead>
            <tr>
              <th>Class</th>
              <th>Ceiling (ha)</th>
              <th>Family held (ha)</th>
              <th>Factor</th>
              <th>Equivalent (ha)</th>
            </tr>
          </thead>
          <tbody id="convBody">
            {conversionRows.map((r) => (
              <tr key={r.classKey}>
                <td>{CLASS_SHORT[r.classKey]}</td>
                <td className="mono">{ha2(r.ceiling)}</td>
                <td className="mono">{ha2(r.actual)}</td>
                <td className="mono">{r.isRef ? "1.000" : "× " + r.factor.toFixed(3)}</td>
                <td className="mono" style={{ fontWeight: 600 }}>{ha2(r.equivalent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Result */}
      <div className="result-block">
        <label className="section-label">§ 6 &nbsp; Result</label>
        <div className="gauge-track">
          <div
            className="gauge-fill"
            id="gaugeFill"
            style={{
              width: fillPct + "%",
              background: isSurplus ? "#B23B3B" : "#2F5233"
            }}
          ></div>
          <div className="gauge-marker"></div>
        </div>
        <div className="gauge-labels">
          <span>0 ha</span>
          <span id="gaugeMax">Entitlement: {ha2(effectiveCeiling)} ha</span>
        </div>

        <div className="result-grid">
          <div className="result-card">
            <div className="result-card-label">Family unit — total land held</div>
            <div className="result-card-val" id="totalHeld">{ha2(totalActual)} ha</div>
          </div>
          <div className="result-card">
            <div className="result-card-label">Dry-crop equivalent holding</div>
            <div className="result-card-val" id="totalEquiv">{ha2(totalEquivalent)} ha</div>
          </div>
          <div className="result-card">
            <div className="result-card-label" id="entLabel">{entLabel}</div>
            <div className="result-card-val" id="entVal">{ha2(effectiveCeiling)} ha</div>
          </div>
        </div>

        <div
          className="seal"
          id="seal"
          style={{
            borderColor: isSurplus ? "#B23B3B" : "#2F5233",
            color: isSurplus ? "#B23B3B" : "#2F5233"
          }}
        >
          <div className="seal-inner" id="sealText">
            {isSurplus ? "SURPLUS" : "WITHIN"}
            <div className="seal-sub" id="sealSub">
              {isSurplus ? "LAND DECLARED" : "CEILING LIMIT"}
            </div>
          </div>
        </div>
        <div className="verdict-text" id="verdictText">
          {isSurplus ? (
            <span>
              Family-unit holding exceeds entitlement by <strong>{ha2(excess)} hectares</strong> (dry-crop equivalent). This excess is liable to be delimited as surplus land under section 5(3), read with sections 16–21; the holder selects, under section 16, which parcels to retain up to the entitlement.
            </span>
          ) : (
            <span>
              Holding is <strong>{ha2(Math.abs(excess))} hectares</strong> within entitlement. No land is presently liable to be declared surplus on this computation.
            </span>
          )}
        </div>
      </div>

      {/* Section 23 */}
      <div className="block">
        <div className="check-row">
          <input
            type="checkbox"
            id="showComp"
            checked={showComp}
            onChange={(e) => setShowComp(e.target.checked)}
          />
          <label htmlFor="showComp">Estimate compensation for the surplus — section 23</label>
        </div>
        {showComp && (
          <div id="compPanel" style={{ marginTop: 14 }}>
            <div className="footnote" id="compNoSurplus">
              {!isSurplus && "No surplus land on the current inputs — compensation only arises once surplus is declared."}
            </div>
            <div className="comp-row">
              <div>
                <div className="hold-label">Assessment / ha (₹)</div>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 12"
                  id="assessment"
                  className="num-input"
                  value={assessmentInput}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === "" || /^\d*\.?\d*$/.test(v)) setAssessmentInput(v);
                  }}
                />
              </div>
              <div>
                <div className="hold-label">Land condition (provisos to s.23)</div>
                <select
                  id="condition"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                >
                  <option value="normal">Normal — no special condition</option>
                  <option value="uncultivated">Uncultivated for 3+ continuous years (25% price)</option>
                  <option value="bhumidhari">Bhumidhari / Occupant Class II (−3× assessment)</option>
                  <option value="impartible">Impartible &amp; non-transferable land (⅔ price)</option>
                  <option value="govtLease">Held on lease from Government (10% price)</option>
                </select>
              </div>
            </div>
            {compCalc && compCalc.valid && (
              <div id="compResult" style={{ marginTop: 16 }}>
                <div className="result-grid">
                  <div className="result-card">
                    <div className="result-card-label">Price per hectare</div>
                    <div className="result-card-val" id="compPrice">{money(compCalc.pricePerHa)}</div>
                  </div>
                  <div className="result-card">
                    <div className="result-card-label">Surplus (dry-crop equiv.)</div>
                    <div className="result-card-val" id="compExcess">{ha2(excess)} ha</div>
                  </div>
                  <div className="result-card">
                    <div className="result-card-label">Estimated compensation</div>
                    <div className="result-card-val" id="compTotal">{money(compCalc.total)}</div>
                  </div>
                </div>
                <div className="footnote" id="compNote">
                  {compCalc.note} Excludes clauses (c)–(f): value of trees/structures/wells, alienated-land revenue difference, and standing-crop cost.
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* What happens next */}
      <div className="block">
        <label className="section-label">§ 7 &nbsp; What follows a surplus declaration</label>
        <ul className="next-list">
          <li><strong>S.15</strong> — a survey number split by the delimitation is wholly excluded/included if the cut piece would be a fragment.</li>
          <li><strong>S.16</strong> — the holder (or, for a family unit, each spouse proportionately) selects which land to retain up to the entitlement.</li>
          <li><strong>S.19</strong> — a landlord with a subsisting right of resumption may have surplus land restored to him first.</li>
          <li><strong>S.21</strong> — the Collector declares and takes possession; the land vests in the State, free of encumbrances.</li>
          <li><strong>S.21-A</strong> — compensation for use and occupation is payable for the period until possession is taken.</li>
          <li><strong>S.27</strong> — distribution priority: resumption-displaced tenants and landlords first, then 50% reserved for Scheduled Castes/Tribes and notified backward classes, then ex-servicemen and landless persons.</li>
        </ul>
      </div>

      <div className="disclaimer">
        Simulation only, for illustrative computation under sections 4–7 and 23 of the Act, using First Schedule figures
        as printed (text as on 6 June 2024). Actual determination requires a Collector's enquiry under sections 14–21,
        transfer/partition adjustments under sections 8–11A, and the compensation award under sections 24–25;
        clauses (c)–(f) of section 23 (trees, structures, alienated-land revenue difference, standing crop) are not
        computed here.
      </div>

      <div className="developer-credit">
        Developed by <strong>Shivahari Mundhe</strong><br />
        <span>Former Deputy Controller of Legal Metrology, Chhatrapati Sambhajinagar (Aurangabad) District, Maharashtra</span>
      </div>
    </div>
  );
}
