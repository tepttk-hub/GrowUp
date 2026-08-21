import type { ReactNode } from 'react'

interface CountryFlagProps {
  countryId: string
  className?: string
  alt?: string
}

const horizontal = (colors: string[]): ReactNode => colors.map((color, index) => (
  <rect key={`${color}-${index}`} x="0" y={(40 / colors.length) * index} width="60" height={40 / colors.length} fill={color} />
))

const vertical = (colors: string[]): ReactNode => colors.map((color, index) => (
  <rect key={`${color}-${index}`} x={(60 / colors.length) * index} y="0" width={60 / colors.length} height="40" fill={color} />
))

function artwork(countryId: string): ReactNode {
  switch (countryId) {
    case 'france': return vertical(['#163f8c', '#fff', '#ed2939'])
    case 'italy': return vertical(['#009246', '#fff', '#ce2b37'])
    case 'germany': return horizontal(['#161616', '#dd0000', '#ffce00'])
    case 'russia': return horizontal(['#fff', '#1c57a7', '#d52b1e'])
    case 'netherlands': return horizontal(['#ae1c28', '#fff', '#21468b'])
    case 'mexico': return <>{vertical(['#006847', '#fff', '#ce1126'])}<circle cx="30" cy="20" r="3" fill="#8b6f3e" /></>
    case 'argentina': return <>{horizontal(['#74acdf', '#fff', '#74acdf'])}<circle cx="30" cy="20" r="4" fill="#f6b40e" /></>
    case 'india': return <>{horizontal(['#ff9933', '#fff', '#138808'])}<circle cx="30" cy="20" r="4" fill="none" stroke="#000080" strokeWidth="1.5" /></>
    case 'south_africa': return <><rect width="60" height="20" fill="#de3831"/><rect y="20" width="60" height="20" fill="#002395"/><path d="M0 0 L21 20 L0 40 M18 20 H60" fill="none" stroke="#fff" strokeWidth="15"/><path d="M0 0 L21 20 L0 40 M18 20 H60" fill="none" stroke="#007a4d" strokeWidth="9"/><path d="M0 5 L16 20 L0 35 Z" fill="#000" stroke="#ffb612" strokeWidth="4"/></>
    case 'south_korea': return <><rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="8" fill="#cd2e3a"/><path d="M22 20a8 8 0 0 0 16 0" fill="#0047a0"/></>
    case 'sweden': return <><rect width="60" height="40" fill="#006aa7"/><path d="M20 0V40M0 20H60" stroke="#fecc00" strokeWidth="6"/></>
    case 'norway': return <><rect width="60" height="40" fill="#ba0c2f"/><path d="M20 0V40M0 20H60" stroke="#fff" strokeWidth="8"/><path d="M20 0V40M0 20H60" stroke="#00205b" strokeWidth="4"/></>
    case 'poland': return horizontal(['#fff', '#dc143c'])
    case 'turkey': return <><rect width="60" height="40" fill="#e30a17"/><circle cx="25" cy="20" r="9" fill="#fff"/><circle cx="28" cy="20" r="7" fill="#e30a17"/><text x="35" y="24" fill="#fff" fontSize="11">★</text></>
    case 'spain': return <>{horizontal(['#aa151b', '#f1bf00', '#f1bf00', '#aa151b'])}<circle cx="22" cy="20" r="3" fill="#aa151b" /></>
    case 'uk':
    case 'england': return <>
      <rect width="60" height="40" fill={countryId === 'england' ? '#fff' : '#17365d'} />
      {countryId === 'uk' && <><path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth="8" /><path d="M0 0 L60 40 M60 0 L0 40" stroke="#cf142b" strokeWidth="3" /></>}
      <path d="M30 0 V40 M0 20 H60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0 V40 M0 20 H60" stroke="#cf142b" strokeWidth="6" />
    </>
    case 'japan': return <><rect width="60" height="40" fill="#fff" /><circle cx="30" cy="20" r="11" fill="#bc002d" /></>
    case 'china': return <><rect width="60" height="40" fill="#de2910" /><text x="8" y="15" fill="#ffde00" fontSize="13">★</text></>
    case 'ussr': return <><rect width="60" height="40" fill="#cc0000" /><text x="8" y="15" fill="#ffd700" fontSize="13">★</text><path d="M9 19 Q15 26 23 21" fill="none" stroke="#ffd700" strokeWidth="2" /></>
    case 'brazil': return <><rect width="60" height="40" fill="#009b3a" /><path d="M30 5 L53 20 L30 35 L7 20 Z" fill="#ffdf00" /><circle cx="30" cy="20" r="8" fill="#002776" /><path d="M23 18 Q30 15 38 20" fill="none" stroke="#fff" strokeWidth="1.5" /></>
    case 'usa': return <>
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x="0" y={i * (40 / 13)} width="60" height={40 / 13} fill={i % 2 === 0 ? '#b22234' : '#fff'} />)}
      <rect width="25" height="22" fill="#3c3b6e" /><g fill="#fff">{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={4 + (i % 3) * 8} cy={4 + Math.floor(i / 3) * 7} r="1.2" />)}</g>
    </>
    case 'canada': return <>{vertical(['#d80621', '#fff', '#d80621'])}<text x="30" y="27" textAnchor="middle" fill="#d80621" fontSize="19">◆</text></>
    case 'australia': return <><rect width="60" height="40" fill="#012169" /><text x="45" y="24" fill="#fff" fontSize="13">★</text><path d="M0 0 L24 16 M24 0 L0 16" stroke="#fff" strokeWidth="4" /><path d="M12 0 V16 M0 8 H24" stroke="#cf142b" strokeWidth="3" /></>
    case 'portugal': return <><rect width="24" height="40" fill="#046a38" /><rect x="24" width="36" height="40" fill="#da291c" /><circle cx="24" cy="20" r="6" fill="#ffcc00" /></>
    case 'greece': return <>{horizontal(['#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf'])}<rect width="22" height="22" fill="#0d5eaf" /><path d="M11 0 V22 M0 11 H22" stroke="#fff" strokeWidth="4" /></>
    case 'egypt': return <>{horizontal(['#ce1126', '#fff', '#000'])}<circle cx="30" cy="20" r="3" fill="#c8a951" /></>
    case 'persia': return horizontal(['#239f40', '#fff', '#da0000'])
    case 'rome': return <><rect width="60" height="40" fill="#7b1e2b" /><text x="30" y="25" textAnchor="middle" fill="#e9c46a" fontWeight="700" fontSize="12">SPQR</text></>
    case 'generic': return <><rect width="60" height="40" fill="#335c67" /><circle cx="30" cy="20" r="11" fill="none" stroke="#e9c46a" strokeWidth="2" /><path d="M19 20 H41 M30 9 V31" stroke="#e9c46a" strokeWidth="1" /></>
    default: return <><rect width="60" height="40" fill="#3b4a5a" /><circle cx="30" cy="20" r="9" fill="none" stroke="#fff" strokeWidth="2" /></>
  }
}

export function CountryFlag({ countryId, className, alt }: CountryFlagProps) {
  return (
    <svg
      viewBox="0 0 60 40"
      role="img"
      aria-label={alt || `Flag of ${countryId}`}
      data-country-id={countryId}
      className={className}
      style={{ width: 36, height: 24, borderRadius: 3, boxShadow: '0 0 0 1px rgba(255,255,255,.2)' }}
    >
      {artwork(countryId)}
    </svg>
  )
}
