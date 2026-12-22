import React, { useState } from 'react';
import {
  CATEGORY_META,
  GHS_HAZARD_META,
  PERIODIC_ELEMENT_MAP,
  type GhsHazardId,
  type PeriodicElementDef,
} from './periodicElementsData';

interface PeriodicElementInspectorProps {
  element: PeriodicElementDef;
  onClose: () => void;
  onSelectElement: (atomicNumber: number) => void;
  onAddToBench?: (chemicalId: string, elementName: string) => void;
}

const GhsDiamondSvg: React.FC<{ hazard: GhsHazardId }> = ({ hazard }) => {
  const isRad = hazard === 'radioactive';

  const renderGlyph = () => {
    switch (hazard) {
      case 'flammable':
        return (
          <path
            d="M24 11c1 4-2 6-1 9 2-1 3-3 3-5 3 3 4 7 2 11-1 3-4 5-7 5-4 0-7-3-7-7 0-5 5-8 6-12 1-1 3-1 4-1z"
            fill="#111827"
          />
        );
      case 'oxidizer':
        return (
          <g fill="#111827">
            <circle cx="24" cy="28" r="5" fill="none" stroke="#111827" strokeWidth="2.4" />
            <path d="M24 13c1 3-1 5 0 7 1-1 2-2 2-4 2 2 2 5 1 7h-6c-1-3 1-6 3-10z" />
          </g>
        );
      case 'corrosive':
        return (
          <g fill="#111827">
            <rect x="13" y="16" width="8" height="3.2" rx="1" transform="rotate(-25 17 17)" />
            <rect x="27" y="15" width="8" height="3.2" rx="1" transform="rotate(25 31 16)" />
            <path d="M18 22l-1.5 3.5h3zm11-1l-1.5 3.5h3z" />
            <rect x="13" y="29" width="9" height="4" rx="1" />
            <path d="M26 29h9v4h-6c-1.5 0-3-1.2-3-2.5z" />
          </g>
        );
      case 'toxic':
        return (
          <g fill="#111827">
            <circle cx="24" cy="21" r="6" />
            <circle cx="21.8" cy="20.5" r="1.3" fill="#ffffff" />
            <circle cx="26.2" cy="20.5" r="1.3" fill="#ffffff" />
            <path d="M16 31l16-6m-16 0l16 6" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'explosive':
        return (
          <g fill="#111827">
            <circle cx="23" cy="24" r="3.5" />
            <path d="M23 13l1.5 6-1.5 1-1.5-1zm9 4l-4.5 4.5-1-1zm3 9l-6 1-1-1 1-1zm-4 8l-4-4 1-1zm-14 0l3.5-4.5 1 1zm-4-9l6-1 1 1-1 1zm4-8l4.5 4.5-1 1z" />
          </g>
        );
      case 'compressed-gas':
        return (
          <g fill="#111827">
            <rect x="14" y="21" width="18" height="7" rx="3.5" transform="rotate(-28 24 24)" />
            <rect x="30" y="16.5" width="4" height="3" rx="0.8" transform="rotate(-28 32 18)" />
          </g>
        );
      case 'health-hazard':
        return (
          <g fill="#111827">
            <circle cx="24" cy="17" r="3.2" />
            <path d="M19 22h10l2 10h-14z" />
            <path d="M24 21l2.2 4.2 3.8 1.4-3.8 1.4L24 32l-2.2-4-3.8-1.4 3.8-1.4z" fill="#ffffff" />
          </g>
        );
      case 'radioactive':
        return (
          <g fill="#111827">
            <circle cx="24" cy="24" r="2.6" />
            <path d="M24 19.5l-4.5-7.5a9.5 9.5 0 0 1 9 0z" />
            <path d="M27.8 26.2l8.5 0a9.5 9.5 0 0 1-4.5 7.8z" />
            <path d="M20.2 26.2l-4.2 7.8a9.5 9.5 0 0 1-4.5-7.8z" />
          </g>
        );
      case 'irritant':
      default:
        return (
          <g fill="#111827">
            <rect x="22.3" y="14" width="3.4" height="12.5" rx="1.6" />
            <circle cx="24" cy="31" r="2.1" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 48 48" width={40} height={40} style={{ flexShrink: 0 }}>
      <polygon
        points="24,3 45,24 24,45 3,24"
        fill={isRad ? '#facc15' : '#ffffff'}
        stroke={isRad ? '#111827' : '#dc2626'}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {renderGlyph()}
    </svg>
  );
};

export const PeriodicElementInspector: React.FC<PeriodicElementInspectorProps> = ({
  element,
  onClose,
  onSelectElement,
  onAddToBench,
}) => {
  const [testingFlame, setTestingFlame] = useState(Boolean(element.flameTest));
  const cat = CATEGORY_META[element.category];
  const prevExists = Boolean(PERIODIC_ELEMENT_MAP[element.number - 1]);
  const nextExists = Boolean(PERIODIC_ELEMENT_MAP[element.number + 1]);

  const flameHex = element.flameTest?.hex ?? '#38bdf8';
  const isGas = element.phase === 'Gas';
  const isLiquid = element.phase === 'Liquid';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(2, 6, 23, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 80,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'linear-gradient(165deg, rgba(15, 23, 42, 0.98), rgba(10, 16, 30, 0.98))',
          border: `1.5px solid ${cat.color}66`,
          borderRadius: 20,
          color: '#f8fafc',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {/* Top Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 14,
                background: `linear-gradient(145deg, ${cat.bg}, rgba(15,23,42,0.95))`,
                border: `2px solid ${cat.color}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#cbd5e1', lineHeight: 1 }}>
                #{element.number}
              </span>
              <span style={{ fontSize: '1.55rem', fontWeight: 900, color: '#ffffff', lineHeight: 1.15 }}>
                {element.symbol}
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>{element.name}</h2>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    padding: '3px 9px',
                    borderRadius: 999,
                    background: `${cat.color}22`,
                    border: `1px solid ${cat.color}66`,
                    color: cat.color,
                  }}
                >
                  {cat.label}
                </span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    padding: '3px 9px',
                    borderRadius: 999,
                    background:
                      isGas
                        ? 'rgba(56, 189, 248, 0.16)'
                        : isLiquid
                          ? 'rgba(249, 115, 22, 0.16)'
                          : 'rgba(148, 163, 184, 0.16)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    color: isGas ? '#7dd3fc' : isLiquid ? '#fdba74' : '#e2e8f0',
                  }}
                >
                  {isGas ? '💨 Gas at 25 °C' : isLiquid ? '💧 Liquid at 25 °C' : '🧱 Solid at 25 °C'}
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 4 }}>
                {element.appearance}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              disabled={!prevExists}
              onClick={() => prevExists && onSelectElement(element.number - 1)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.06)',
                color: prevExists ? '#e2e8f0' : '#475569',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: prevExists ? 'pointer' : 'not-allowed',
              }}
            >
              ← Z−1
            </button>
            <button
              disabled={!nextExists}
              onClick={() => nextExists && onSelectElement(element.number + 1)}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(255,255,255,0.06)',
                color: nextExists ? '#e2e8f0' : '#475569',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: nextExists ? 'pointer' : 'not-allowed',
              }}
            >
              Z+1 →
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid rgba(248, 113, 113, 0.45)',
                background: 'rgba(239, 68, 68, 0.16)',
                color: '#fecaca',
                fontSize: '0.76rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Main 2-Column Body */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {/* Left Column: 3D-Style Physical Specimen + Live Flame Test Simulator */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                borderRadius: 14,
                background: 'radial-gradient(circle at 50% 38%, rgba(30, 41, 59, 0.95), rgba(2, 6, 23, 0.95))',
                border: '1px solid rgba(255,255,255,0.12)',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                3D Specimen & Flame Emission Chamber
              </div>

              <div
                style={{
                  width: '100%',
                  height: 158,
                  borderRadius: 12,
                  background: testingFlame
                    ? `radial-gradient(circle at 50% 62%, ${flameHex}38, rgba(2, 6, 23, 0.96) 72%)`
                    : 'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.12), rgba(2, 6, 23, 0.96) 75%)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 26,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Specimen 3D visual */}
                {isGas ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 44,
                        height: 102,
                        borderRadius: 22,
                        border: '2px solid rgba(226, 232, 240, 0.55)',
                        background: `linear-gradient(135deg, ${element.gasInfo?.tubeGlowHex ?? element.color}99, rgba(255,255,255,0.15) 45%, ${element.gasInfo?.tubeGlowHex ?? element.color}66)`,
                        boxShadow: `0 0 24px ${element.gasInfo?.tubeGlowHex ?? element.color}88, inset 0 0 14px rgba(255,255,255,0.45)`,
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: 8,
                          left: 8,
                          width: 8,
                          height: '72%',
                          borderRadius: 99,
                          background: 'rgba(255,255,255,0.42)',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '0.64rem', color: '#94a3b8', fontWeight: 700 }}>Sealed Gas Ampoule</span>
                  </div>
                ) : isLiquid ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 50,
                        height: 98,
                        borderRadius: '10px 10px 16px 16px',
                        border: '2px solid rgba(226, 232, 240, 0.5)',
                        background: 'rgba(255,255,255,0.06)',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: '58%',
                          background: `linear-gradient(180deg, ${element.color}, #1e293b)`,
                          borderTop: '2px solid rgba(255,255,255,0.45)',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: '0.64rem', color: '#94a3b8', fontWeight: 700 }}>Liquid Vial</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 78,
                        height: 78,
                        borderRadius: 16,
                        background: `radial-gradient(circle at 30% 25%, #ffffffaa 0%, ${element.color} 38%, #0f172a 100%)`,
                        border: '1.5px solid rgba(255,255,255,0.3)',
                        boxShadow: `0 12px 28px rgba(0,0,0,0.55), inset 0 2px 10px rgba(255,255,255,0.4)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: '1.25rem',
                        color: 'rgba(255,255,255,0.85)',
                        textShadow: '0 2px 6px rgba(0,0,0,0.65)',
                        transform: 'perspective(220px) rotateX(12deg) rotateY(-14deg)',
                      }}
                    >
                      {element.symbol}
                    </div>
                    <span style={{ fontSize: '0.64rem', color: '#94a3b8', fontWeight: 700 }}>3D Solid Specimen</span>
                  </div>
                )}

                {/* Interactive Bunsen Flame Chamber */}
                {testingFlame && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: 118 }}>
                    <div
                      style={{
                        width: 34,
                        height: 68,
                        borderRadius: '50% 50% 42% 42% / 72% 72% 28% 28%',
                        background: `radial-gradient(circle at 50% 72%, #ffffff 10%, ${flameHex} 55%, transparent 92%)`,
                        boxShadow: `0 0 28px ${flameHex}, 0 0 54px ${flameHex}88`,
                        filter: 'blur(0.4px)',
                      }}
                    />
                    <div
                      style={{
                        width: 18,
                        height: 28,
                        borderRadius: '3px 3px 0 0',
                        background: 'linear-gradient(90deg, #64748b, #cbd5e1, #475569)',
                      }}
                    />
                  </div>
                )}
              </div>

              <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ fontSize: '0.73rem' }}>
                  <span style={{ color: '#94a3b8', fontWeight: 700 }}>Flame Test: </span>
                  <strong style={{ color: element.flameTest ? flameHex : '#cbd5e1' }}>
                    {element.flameTest ? element.flameTest.label : 'No characteristic colour'}
                  </strong>
                  {element.flameTest?.wavelengthNm && (
                    <span style={{ color: '#94a3b8' }}> ({element.flameTest.wavelengthNm})</span>
                  )}
                </div>
                <button
                  onClick={() => setTestingFlame((prev) => !prev)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 8,
                    border: `1px solid ${testingFlame ? flameHex : 'rgba(255,255,255,0.18)'}`,
                    background: testingFlame ? `${flameHex}22` : 'rgba(255,255,255,0.06)',
                    color: '#f8fafc',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  {testingFlame ? '🔥 Burner ON' : '🔥 Flame Test'}
                </button>
              </div>
              {element.flameTest && (
                <div style={{ width: '100%', fontSize: '0.71rem', color: '#cbd5e1', lineHeight: 1.4 }}>
                  {element.flameTest.note}
                </div>
              )}
            </div>

            {/* Gas Specimen Section (shown for Gases or gas-specific details) */}
            {element.gasInfo && (
              <div
                style={{
                  borderRadius: 12,
                  background: 'rgba(14, 165, 233, 0.09)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  padding: '12px 14px',
                  fontSize: '0.74rem',
                  lineHeight: 1.45,
                }}
              >
                <div style={{ fontWeight: 800, color: '#7dd3fc', marginBottom: 4 }}>
                  💨 Gas Properties & Lab Identification
                </div>
                <div><strong>Colour:</strong> {element.gasInfo.colorDesc}</div>
                <div><strong>Odour:</strong> {element.gasInfo.odor}</div>
                <div><strong>Density vs Air:</strong> {element.gasInfo.densityVsAir}</div>
                <div><strong>Lab Test:</strong> {element.gasInfo.labTest}</div>
              </div>
            )}

            {/* GHS Hazard Symbols Card */}
            <div
              style={{
                borderRadius: 12,
                background: 'rgba(239, 68, 68, 0.07)',
                border: '1px solid rgba(248, 113, 113, 0.28)',
                padding: '12px 14px',
              }}
            >
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fca5a5', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
                GHS Hazard Pictograms & Safety
              </div>
              {element.hazards.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                  {element.hazards.map((hz) => {
                    const meta = GHS_HAZARD_META[hz];
                    return (
                      <div
                        key={hz}
                        title={meta.desc}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '5px 10px',
                          borderRadius: 10,
                          background: 'rgba(15, 23, 42, 0.72)',
                          border: '1px solid rgba(255,255,255,0.12)',
                        }}
                      >
                        <GhsDiamondSvg hazard={hz} />
                        <div>
                          <div style={{ fontSize: '0.73rem', fontWeight: 800, color: '#f8fafc' }}>{meta.label}</div>
                          <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>{meta.code}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ fontSize: '0.74rem', color: '#86efac', fontWeight: 700, marginBottom: 6 }}>
                  ✅ No severe GHS hazard pictogram (non-hazardous bulk solid)
                </div>
              )}
              <div style={{ fontSize: '0.72rem', color: '#e2e8f0', lineHeight: 1.4 }}>{element.hazardSummary}</div>
            </div>
          </div>

          {/* Right Column: Atomic Data + Reactions + Bench Action */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: 14,
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>
                Atomic & Physical Data
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'Atomic Mass', value: `${element.atomicMass} u` },
                  { label: 'Period / Group', value: `Period ${element.period} · Group ${element.group}` },
                  { label: 'Electron Config', value: element.electronConfig },
                  { label: 'Electronegativity', value: element.electronegativity !== null ? `${element.electronegativity} (Pauling)` : 'N/A' },
                  { label: 'Melting Point', value: element.meltingPointC !== null ? `${element.meltingPointC} °C` : 'Unknown' },
                  { label: 'Boiling Point', value: element.boilingPointC !== null ? `${element.boilingPointC} °C` : 'Unknown' },
                  { label: 'Density', value: element.density },
                  { label: 'Standard State', value: element.phase },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 9,
                      background: 'rgba(2, 6, 23, 0.5)',
                      border: '1px solid rgba(255,255,255,0.07)',
                    }}
                  >
                    <div style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>{stat.label}</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#f1f5f9', marginTop: 2 }}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                borderRadius: 14,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: 14,
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                Key Chemical Reactions & Lab Notes
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                {element.keyReactions.map((rxn, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 8,
                      background: 'rgba(2, 6, 23, 0.55)',
                      borderLeft: `3px solid ${cat.color}`,
                      fontSize: '0.75rem',
                      fontFamily: 'Consolas, monospace',
                      color: '#bae6fd',
                    }}
                  >
                    {rxn}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#cbd5e1', lineHeight: 1.48 }}>{element.labNote}</div>
            </div>

            {element.sandboxChemicalId && onAddToBench && (
              <button
                onClick={() => {
                  onAddToBench(element.sandboxChemicalId!, element.name);
                  onClose();
                }}
                style={{
                  padding: '11px 16px',
                  borderRadius: 12,
                  border: '1px solid rgba(52, 211, 153, 0.6)',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.35), rgba(14, 165, 233, 0.35))',
                  color: '#ecfdf5',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <span>🧪</span>
                <span>Bring {element.name} Specimen to Experiment Bench →</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
