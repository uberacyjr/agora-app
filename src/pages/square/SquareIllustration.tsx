import styles from './SquareIllustration.module.css'

/** The square itself, drawn in SCENE units: each zone is a quarter. */
export function SquareIllustration() {
  return (
    <svg className={styles.scene} viewBox="0 0 1200 660" aria-hidden="true">
      <defs>
        <pattern id="paving" width="48" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 0H48M0 16H48M12 0V16M36 16V32" className={styles.joint} />
        </pattern>
        <pattern id="tiles" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 0H36V36" className={styles.joint} />
        </pattern>
        <pattern id="awning" width="28" height="30" patternUnits="userSpaceOnUse" x="880" y="36">
          <path d="M0 0H14V22A7 7 0 0 1 0 22Z" className={styles.terracotta} />
          <path d="M14 0H28V22A7 7 0 0 1 14 22Z" className={styles.white} />
        </pattern>
        <radialGradient id="glow">
          <stop offset="0" stopColor="var(--gold)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="660" className={styles.paving} />
      <rect width="1200" height="660" fill="url(#paving)" />
      <FocusHall />
      <Cafe />
      <Garden />
      <Hearth />
    </svg>
  )
}

function Cypress({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cy="2" rx="13" ry="4" className={styles.shadow} />
      <rect x="-2" y="-12" width="4" height="13" className={styles.wood} />
      <path d="M0 -76C13 -50 14 -20 8 -8C4 -4 -4 -4 -8 -8C-14 -20 -13 -50 0 -76Z" className={styles.leaf} />
      <path d="M2 -68C10 -46 11 -22 6 -9C4 -6 2 -6 2 -8Z" className={styles.leafDark} />
    </g>
  )
}

export function OliveTree({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cy="2" rx="34" ry="7" className={styles.shadow} />
      <path d="M-6 2C-3 -10 -8 -20 -12 -30L-4 -24L0 -36L5 -24L13 -32C8 -18 4 -10 7 2Z" className={styles.wood} />
      <circle cx="-20" cy="-42" r="20" className={styles.leafDark} />
      <circle cx="20" cy="-42" r="21" className={styles.leafDark} />
      <circle cy="-56" r="25" className={styles.leaf} />
      <circle cx="-22" cy="-47" r="15" className={styles.leaf} />
      <circle cx="-7" cy="-63" r="12" className={styles.leafLight} />
      <circle cx="18" cy="-50" r="9" className={styles.leafLight} />
    </g>
  )
}

function FocusHall() {
  return (
    <g>
      <rect x="12" y="12" width="576" height="306" rx="28" className={styles.hallFloor} />
      <rect x="12" y="12" width="576" height="306" rx="28" fill="url(#tiles)" />
      <Cypress x={284} y={120} scale={1} />
      <Cypress x={566} y={120} scale={1} />
      <ellipse cx="426" cy="122" rx="136" ry="6" className={styles.shadow} />
      <rect x="318" y="56" width="216" height="60" className={styles.hallInside} />
      {[318, 358, 398, 438, 478, 520].map((x) => (
        <g key={x} transform={`translate(${x} 56)`}>
          <rect width="14" height="58" className={styles.white} />
          <path d="M5 2V58M9 2V58" className={styles.flute} />
          <rect x="-3" width="20" height="5" className={styles.marble} />
          <rect x="-3" y="54" width="20" height="5" className={styles.marble} />
        </g>
      ))}
      <rect x="306" y="46" width="240" height="11" className={styles.white} />
      <path d="M310 51.5H542" className={styles.frieze} />
      <path d="M300 46L426 14L552 46Z" className={styles.marble} />
      <path d="M332 42L426 19L520 42Z" className={styles.pediment} />
      <circle cx="426" cy="33" r="6" className={styles.gold} />
      <rect x="306" y="114" width="240" height="5" className={styles.white} />
      <rect x="298" y="119" width="256" height="5" className={styles.marble} />
      <Cypress x={42} y={222} scale={0.8} />
      <Cypress x={42} y={300} scale={0.8} />
    </g>
  )
}

function Table({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="15" rx="17" ry="4" className={styles.shadow} />
      <rect x="-1.5" width="3" height="15" className={styles.wood} />
      <ellipse rx="16" ry="6" className={styles.white} />
      <path d="M-6 -6H2V-3A4 4 0 0 1 -6 -3Z" className={styles.terracotta} />
      <circle cx="7" cy="-2" r="2.5" className={styles.gold} />
    </g>
  )
}

function Cafe() {
  return (
    <g>
      <rect x="612" y="12" width="576" height="306" rx="28" className={styles.cafeFloor} />
      <rect x="612" y="12" width="576" height="306" rx="28" fill="url(#paving)" />
      <ellipse cx="1020" cy="122" rx="150" ry="6" className={styles.shadow} />
      <rect x="886" y="26" width="268" height="96" rx="4" className={styles.cafeWall} />
      <path d="M878 37L894 18H1146L1162 37Z" className={styles.roof} />
      <rect x="902" y="62" width="66" height="44" rx="3" className={styles.window} />
      <rect x="1072" y="62" width="66" height="44" rx="3" className={styles.window} />
      <path d="M935 62V106M1105 62V106" className={styles.frame} />
      <path d="M996 122V76H1044V122Z" className={styles.door} />
      <circle cx="1036" cy="98" r="2.5" className={styles.gold} />
      <rect x="880" y="36" width="280" height="30" fill="url(#awning)" />
      {[904, 918, 932, 946, 960, 1076, 1090, 1104, 1118, 1132].map((x) => (
        <circle key={x} cx={x + 2} cy="104" r="6" className={styles.leaf} />
      ))}
      {[911, 939, 1083, 1111].map((x) => (
        <circle key={x} cx={x} cy="101" r="3" className={styles.terracotta} />
      ))}
      <rect x="898" y="106" width="74" height="8" rx="2" className={styles.wood} />
      <rect x="1068" y="106" width="74" height="8" rx="2" className={styles.wood} />
      <Table x={642} y={200} />
      <Table x={642} y={280} />
      <Table x={1164} y={180} />
      <Table x={1164} y={280} />
    </g>
  )
}

const FLOWERS = [
  [388, 452], [404, 456], [512, 452], [530, 456], [566, 500], [572, 530], [70, 560], [560, 630],
  [300, 636], [200, 638], [376, 388], [520, 390], [470, 378], [420, 376],
]

function Garden() {
  return (
    <g>
      <rect x="12" y="342" width="576" height="306" rx="28" className={styles.grass} />
      <path
        d="M588 560C500 530 470 600 380 570S230 490 150 540S60 600 12 590V625C70 640 110 580 170 572S290 610 380 604S510 570 588 596Z"
        className={styles.trail}
      />
      <ellipse cx="450" cy="422" rx="72" ry="24" className={styles.marble} />
      <ellipse cx="450" cy="421" rx="64" ry="19" className={styles.water} />
      <path d="M412 417h26M446 427h34M470 413h18" className={styles.ripple} />
      <ellipse cx="428" cy="428" rx="9" ry="3.5" className={styles.leaf} />
      <ellipse cx="492" cy="421" rx="8" ry="3" className={styles.leaf} />
      <circle cx="428" cy="425" r="3" className={styles.terracotta} />
      <OliveTree x={330} y={442} scale={0.95} />
      <OliveTree x={258} y={432} scale={0.75} />
      <OliveTree x={44} y={520} scale={0.6} />
      <OliveTree x={46} y={634} scale={0.6} />
      {FLOWERS.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 0V7" className={styles.stem} />
          <circle r="3.5" className={[styles.terracotta, styles.white, styles.gold][i % 3]} />
        </g>
      ))}
    </g>
  )
}

function Lantern({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="-36" r="28" fill="url(#glow)" />
      <ellipse cy="1" rx="8" ry="3" className={styles.shadow} />
      <rect x="-1.5" y="-30" width="3" height="31" className={styles.wood} />
      <rect x="-6" y="-44" width="12" height="15" rx="3" className={styles.gold} />
      <path d="M-8 -44L0 -51L8 -44Z" className={styles.wood} />
    </g>
  )
}

function Hearth() {
  return (
    <g>
      <rect x="612" y="342" width="576" height="306" rx="28" className={styles.hearthFloor} />
      <rect x="612" y="342" width="576" height="306" rx="28" fill="url(#paving)" />
      <ellipse cx="1040" cy="430" rx="148" ry="86" fill="url(#glow)" />
      <path d="M926 440A114 60 0 0 1 964 386L978 396A92 46 0 0 0 948 440Z" className={styles.wood} />
      <path d="M1154 440A114 60 0 0 0 1116 386L1102 396A92 46 0 0 1 1132 440Z" className={styles.wood} />
      <ellipse cx="1040" cy="442" rx="50" ry="8" className={styles.shadow} />
      <path d="M994 424H1086L1076 444H1004Z" className={styles.stone} />
      <ellipse cx="1040" cy="424" rx="46" ry="11" className={styles.marble} />
      <ellipse cx="1040" cy="424" rx="36" ry="7" className={styles.wood} />
      <path d="M1016 426L1060 416M1064 426L1020 416" className={styles.log} />
      <g className={styles.flame}>
        <path
          d="M1040 354C1046 372 1066 382 1064 404C1063 418 1052 425 1040 425S1017 418 1016 404C1015 392 1024 388 1027 376C1032 382 1034 384 1034 388C1040 378 1041 366 1040 354Z"
          className={styles.flameOuter}
        />
        <path
          d="M1041 384C1045 394 1054 398 1053 410C1052 419 1047 424 1040 424S1028 419 1028 410C1028 402 1036 398 1041 384Z"
          className={styles.gold}
        />
      </g>
      <Lantern x={642} y={530} />
      <Lantern x={642} y={624} />
      <Lantern x={1166} y={530} />
      <Lantern x={1166} y={624} />
    </g>
  )
}

/** In the middle, where the four zones meet; its own layer so zone outlines pass behind it. */
export function Fountain() {
  return (
    <svg className={styles.fountain} viewBox="0 0 1200 660" aria-hidden="true">
      <circle cx="600" cy="330" r="82" className={styles.plaza} />
      <circle cx="600" cy="330" r="74" className={styles.mosaic} />
      <ellipse cx="600" cy="354" rx="56" ry="18" className={styles.shadow} />
      <path d="M548 332V344A52 20 0 0 0 652 344V332Z" className={styles.stone} />
      <ellipse cx="600" cy="332" rx="52" ry="20" className={styles.white} />
      <ellipse cx="600" cy="332" rx="44" ry="15" className={styles.water} />
      <path d="M566 334h16M616 338h18M614 326h12" className={styles.ripple} />
      <path d="M595 302H605L608 334H592Z" className={styles.marble} />
      <ellipse cx="600" cy="302" rx="22" ry="7" className={styles.white} />
      <ellipse cx="600" cy="301" rx="17" ry="4.5" className={styles.water} />
      <path d="M600 300V280M600 284C590 276 584 288 582 300M600 284C610 276 616 288 618 300" className={styles.ripple} />
    </svg>
  )
}
