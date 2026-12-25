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

  const flameHex = element.flameTest?.hex ?? '#0891b2';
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
        background: 'rgba(15, 23, 42, 0.45)',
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
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-overlay)',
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
                background: 'var(--bg-secondary)',
                border: `2px solid ${cat.color}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', lineHeight: 1 }}>
                #{element.number}
              </span>
              <span style={{ fontSize: '1.55rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.15 }}>
                {element.symbol}
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>{element.name}</h2>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    padding: '3px 9px',
                    borderRadius: 999,
                    background: `color-mix(in srgb, ${cat.color} 14%, transparent)`,
                    border: `1px solid ${cat.color}66`,
                    color: 'var(--text-primary)',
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
                        ? 'var(--accent-subtle)'
                        : isLiquid
                          ? 'rgba(217, 119, 6, 0.1)'
                          : 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    color: isGas ? 'var(--accent)' : isLiquid ? 'var(--accent-amber)' : 'var(--text-secondary)',
                  }}
                >
                  {isGas ? '💨 Gas at 25 °C' : isLiquid ? '💧 Liquid at 25 °C' : '🧱 Solid at 25 °C'}
                </span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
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
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                color: prevExists ? 'var(--text-primary)' : 'var(--text-muted)',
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
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                color: nextExists ? 'var(--text-primary)' : 'var(--text-muted)',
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
                border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)',
                background: 'color-mix(in srgb, var(--accent-red) 10%, transparent)',
                color: 'var(--accent-red)',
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
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                3D Specimen & Flame Emission Chamber
              </div>

              <div
                style={{
                  width: '100%',
                  height: 158,
                  borderRadius: 12,
                  background: testingFlame
                    ? `radial-gradient(circle at 50% 62%, ${flameHex}38, var(--bg-inset) 72%)`
                    : 'radial-gradient(circle at 50% 45%, var(--accent-subtle), var(--bg-inset) 75%)',
                  border: '1px solid var(--border)',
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
                        border: '2px solid var(--border-hover)',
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
                    <span style={{ fontSize: '0.64rem', color: 'var(--text-muted)', fontWeight: 700 }}>Sealed Gas Ampoule</span>
                  </div>
                ) : isLiquid ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 50,
                        height: 98,
                        borderRadius: '10px 10px 16px 16px',
                        border: '2px solid var(--border-hover)',
                        background: 'var(--bg-card)',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: 'var(--shadow-sm)',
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
                    <span style={{ fontSize: '0.64rem', color: 'var(--text-muted)', fontWeight: 700 }}>Liquid Vial</span>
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
                    <span style={{ fontSize: '0.64rem', color: 'var(--text-muted)', fontWeight: 700 }}>3D Solid Specimen</span>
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
                  <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>Flame Test: </span>
                  <strong style={{ color: element.flameTest ? flameHex : 'var(--text-secondary)' }}>
                    {element.flameTest ? element.flameTest.label : 'No characteristic colour'}
                  </strong>
                  {element.flameTest?.wavelengthNm && (
                    <span style={{ color: 'var(--text-muted)' }}> ({element.flameTest.wavelengthNm})</span>
                  )}
                </div>
                <button
                  onClick={() => setTestingFlame((prev) => !prev)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 8,
                    border: `1px solid ${testingFlame ? flameHex : 'var(--border)'}`,
                    background: testingFlame ? `color-mix(in srgb, ${flameHex} 14%, transparent)` : 'var(--bg-card)',
                    color: 'var(--text-primary)',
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
                <div style={{ width: '100%', fontSize: '0.71rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {element.flameTest.note}
                </div>
              )}
            </div>

            {/* Gas Specimen Section (shown for Gases or gas-specific details) */}
            {element.gasInfo && (
              <div
                style={{
                  borderRadius: 12,
                  background: 'var(--accent-subtle)',
                  border: '1px solid var(--border)',
                  padding: '12px 14px',
                  fontSize: '0.74rem',
                  lineHeight: 1.45,
                }}
              >
                <div style={{ fontWeight: 800, color: 'var(--accent)', marginBottom: 4 }}>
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
                background: 'rgba(220, 38, 38, 0.05)',
                border: '1px solid rgba(220, 38, 38, 0.22)',
                padding: '12px 14px',
              }}
            >
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-red)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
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
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <GhsDiamondSvg hazard={hz} />
                        <div>
                          <div style={{ fontSize: '0.73rem', fontWeight: 800, color: 'var(--text-primary)' }}>{meta.label}</div>
                          <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{meta.code}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ fontSize: '0.74rem', color: 'var(--accent-green)', fontWeight: 700, marginBottom: 6 }}>
                  ✅ No severe GHS hazard pictogram (non-hazardous bulk solid)
                </div>
              )}
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{element.hazardSummary}</div>
            </div>
          </div>

          {/* Right Column: Atomic Data + Reactions + Bench Action */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                borderRadius: 14,
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                padding: 14,
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>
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
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: 700 }}>{stat.label}</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                borderRadius: 14,
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                padding: 14,
              }}
            >
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                Key Chemical Reactions & Lab Notes
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                {element.keyReactions.map((rxn, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 8,
                      background: 'var(--bg-card)',
                      borderLeft: `3px solid ${cat.color}`,
                      fontSize: '0.75rem',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {rxn}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', lineHeight: 1.48 }}>{element.labNote}</div>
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
                  border: '1px solid var(--accent)',
                  background: 'var(--accent)',
                  color: '#ffffff',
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
