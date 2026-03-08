import React, { forwardRef } from 'react';

const FONT = "'Proxima Nova', system-ui, -apple-system, 'Segoe UI', sans-serif";
const CARD_W = 300;
const CARD_H = 533;

const BREAKDOWN_COLORS = ['#E85D75', '#5B7A5E', '#D4956A', '#7B68AE', '#4A90A4'];

const StyleDnaCard = forwardRef(({ dna, userName, profilePicture }, ref) => {
  if (!dna) return null;

  const {
    styleBreakdown = [],
    tagline,
    sustainabilityScore,
    sustainabilityLabel,
    personalityVibe,
    colorPalette = [],
    spiritBrand,
    styleEra,
  } = dna;

  return (
    <div
      ref={ref}
      style={{
        width: CARD_W,
        height: CARD_H,
        background: 'linear-gradient(175deg, #FFF8F0 0%, #F5E6D3 40%, #FDEBD3 100%)',
        fontFamily: FONT,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 0,
        boxSizing: 'border-box',
        padding: 0,
      }}
    >
      {/* Subtle paper texture overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(139,115,85,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139,115,85,0.04) 0%, transparent 50%)',
        pointerEvents: 'none',
      }} />

      {/* Washi tape top-left */}
      <div style={{
        position: 'absolute', top: -6, left: 20,
        width: 60, height: 22,
        background: 'rgba(232,93,117,0.35)',
        transform: 'rotate(-3deg)',
        borderRadius: 2,
      }} />

      {/* Washi tape top-right */}
      <div style={{
        position: 'absolute', top: -4, right: 25,
        width: 50, height: 20,
        background: 'rgba(91,122,94,0.35)',
        transform: 'rotate(4deg)',
        borderRadius: 2,
      }} />

      {/* Header */}
      <div style={{
        textAlign: 'center',
        paddingTop: 24,
        marginBottom: 8,
      }}>
        <div style={{
          fontSize: 11,
          letterSpacing: 5,
          color: '#8B7355',
          fontFamily: FONT,
          textTransform: 'uppercase',
        }}>
          My Style DNA
        </div>
        <div style={{
          width: 60,
          height: 1,
          background: '#C4A882',
          margin: '6px auto 0',
        }} />
      </div>

      {/* Profile photo – polaroid style */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: 10,
      }}>
        <div style={{
          background: '#fff',
          padding: '6px 6px 18px 6px',
          boxShadow: '2px 3px 8px rgba(0,0,0,0.12)',
          transform: 'rotate(-2deg)',
          display: 'inline-block',
        }}>
          {profilePicture ? (
            <img
              src={profilePicture}
              alt={userName}
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
              style={{
                width: 64,
                height: 64,
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <div style={{
              width: 64,
              height: 64,
              background: '#E8D5C0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              color: '#8B7355',
            }}>
              {(userName || '?')[0].toUpperCase()}
            </div>
          )}
        </div>
        <div style={{
          marginTop: 6,
          fontSize: 14,
          fontWeight: 'bold',
          color: '#5B4A3F',
          fontFamily: FONT,
        }}>
          {userName || 'Style Explorer'}
        </div>
      </div>

      {/* Tagline */}
      <div style={{
        textAlign: 'center',
        fontStyle: 'italic',
        fontSize: 12,
        color: '#A0522D',
        padding: '0 24px',
        marginBottom: 12,
        lineHeight: 1.3,
      }}>
        "{tagline}"
      </div>

      {/* Style Breakdown */}
      <div style={{
        padding: '0 20px',
        marginBottom: 12,
      }}>
        <div style={{
          fontSize: 9,
          letterSpacing: 3,
          color: '#8B7355',
          fontFamily: FONT,
          textTransform: 'uppercase',
          marginBottom: 6,
        }}>
          Style Breakdown
        </div>
        {styleBreakdown.map((item, i) => (
          <div key={i} style={{ marginBottom: 4 }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 10,
              color: '#5B4A3F',
              marginBottom: 2,
              fontFamily: FONT,
            }}>
              <span>{item.label}</span>
              <span>{item.percentage}%</span>
            </div>
            <div style={{
              width: '100%',
              height: 8,
              background: '#EDE0D0',
              borderRadius: 4,
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${item.percentage}%`,
                height: '100%',
                background: BREAKDOWN_COLORS[i % BREAKDOWN_COLORS.length],
                borderRadius: 4,
                transition: 'width 0.6s ease',
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Personality Vibe badge */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: 12,
      }}>
        <div style={{
          background: 'rgba(123,104,174,0.15)',
          border: '1px dashed #7B68AE',
          borderRadius: 20,
          padding: '4px 16px',
          fontSize: 11,
          color: '#7B68AE',
          fontFamily: FONT,
          fontWeight: 'bold',
          letterSpacing: 1,
        }}>
          {personalityVibe}
        </div>
      </div>

      {/* Color Palette */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 6,
        marginBottom: 14,
      }}>
        {colorPalette.slice(0, 5).map((color, i) => (
          <div key={i} style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: color,
            border: '2px solid #fff',
            boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          }} />
        ))}
      </div>

      {/* Stats row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        padding: '0 12px',
        marginBottom: 12,
      }}>
        {[
          { label: 'Spirit Brand', value: spiritBrand },
          { label: 'Style Era', value: styleEra },
          {
            label: 'Sustainability',
            value: `${sustainabilityScore}/100`,
            sub: sustainabilityLabel,
          },
        ].map((stat, i) => (
          <div key={i} style={{
            textAlign: 'center',
            flex: 1,
          }}>
            <div style={{
              fontSize: 8,
              letterSpacing: 1,
              color: '#8B7355',
              fontFamily: FONT,
              textTransform: 'uppercase',
              marginBottom: 3,
            }}>
              {stat.label}
            </div>
            <div style={{
              fontSize: 11,
              fontWeight: 'bold',
              color: '#5B4A3F',
              lineHeight: 1.2,
            }}>
              {stat.value}
            </div>
            {stat.sub && (
              <div style={{
                fontSize: 8,
                color: '#A0522D',
                fontStyle: 'italic',
                marginTop: 1,
              }}>
                {stat.sub}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Washi tape bottom accent */}
      <div style={{
        position: 'absolute', bottom: 32, left: -8,
        width: 55, height: 18,
        background: 'rgba(212,149,106,0.3)',
        transform: 'rotate(-8deg)',
        borderRadius: 2,
      }} />

      {/* Footer */}
      <div style={{
        position: 'absolute',
        bottom: 10,
        left: 0,
        right: 0,
        textAlign: 'center',
      }}>
        <div style={{
          fontSize: 10,
          letterSpacing: 4,
          color: '#C4A882',
          fontFamily: FONT,
          textTransform: 'lowercase',
        }}>
          boardwalk
        </div>
      </div>
    </div>
  );
});

StyleDnaCard.displayName = 'StyleDnaCard';

export default StyleDnaCard;
