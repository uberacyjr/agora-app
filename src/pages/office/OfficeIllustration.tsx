import { memo } from 'react'
import { OliveTree } from '../square/SquareIllustration'
import art from '../square/SquareIllustration.module.css'
import { DOOR, FLOOR, LOUNGE_HEIGHT, LOUNGE_TOP, LOUNGES, SOFAS, SPARE_DESKS, type DeskPlace } from './office'
import styles from './OfficeIllustration.module.css'

/** The floor without its desks, drawn in FLOOR units, in the style of the Square. */
export const OfficeIllustration = memo(function OfficeIllustration() {
  return (
    <svg className={art.scene} viewBox={`0 0 ${FLOOR.width} ${FLOOR.height}`} aria-hidden="true">
      <defs>
        <pattern id="planks" width="120" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 0H120M0 18H120M30 0V18M90 18V36" className={art.joint} />
        </pattern>
        <pattern id="deck" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 0V20" className={styles.deckJoint} />
        </pattern>
        <pattern id="bar-tiles" width="14" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0H14V10" className={art.joint} />
        </pattern>
      </defs>
      <clipPath id="floor-shape">
        <rect width={FLOOR.width} height={FLOOR.height} rx="32" />
      </clipPath>
      <g clipPath="url(#floor-shape)">
        <rect width={FLOOR.width} height={FLOOR.height} className={styles.floor} />
        <rect width={FLOOR.width} height={FLOOR.height} fill="url(#planks)" />
        <Wall />
        {[0, 1, 2, 3].map((i) =>
          [62, 224].map((y, row) => (
            <rect
              key={y}
              x={62 + i * 314}
              y={y}
              width="274"
              height="146"
              rx="22"
              className={[styles.rugOlive, styles.rugTerracotta, styles.rugGold, styles.rugNavy][(i + row * 2) % 4]}
            />
          )),
        )}
        {[199, 361].flatMap((y) => [355, 669, 983].map((x) => <Plant key={`${x} ${y}`} x={x} y={y} scale={0.8} />))}
        <Plant x={34} y={136} scale={1} />
        <Plant x={34} y={372} scale={1} />
        <Plant x={1304} y={372} scale={1} />
        {SPARE_DESKS.map(({ x, y }) => (
          <Plant key={`${x} ${y}`} x={x} y={y + 16} scale={1.15} />
        ))}
        <CoffeeBar />
        <Sofas />
        <Terrace />
      </g>
    </svg>
  )
})

function Plant({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cy="1" rx="14" ry="4" className={art.shadow} />
      <path d="M0 -14C-20 -20 -20 -36 -16 -42C-6 -38 -1 -28 0 -14Z" className={art.leafDark} />
      <path d="M0 -14C20 -20 20 -36 16 -42C6 -38 1 -28 0 -14Z" className={art.leaf} />
      <path d="M0 -14C-9 -28 -6 -42 0 -50C6 -42 9 -28 0 -14Z" className={art.leafLight} />
      <path d="M-10 -16H10L7 1H-7Z" className={art.terracotta} />
      <rect x="-11.5" y="-18" width="23" height="5" rx="2" className={art.roof} />
    </g>
  )
}

/** The back wall, with the door people come and go through. */
function Wall() {
  return (
    <g>
      <rect width={FLOOR.width} height="50" className={styles.wall} />
      <rect y="48" width={FLOOR.width} height="5" className={art.wood} />
      {[75, 389, 703, 1017].map((x) => (
        <g key={x} transform={`translate(${x} 8)`}>
          <rect width="118" height="32" rx="3" className={styles.sky} />
          <path d="M0 32V24Q18 12 38 22T78 20T118 24V32Z" className={art.leafLight} />
          <path d="M39 0V32M79 0V32" className={art.frame} />
          <rect width="118" height="32" rx="3" className={styles.windowFrame} />
        </g>
      ))}
      {[220, 534, 848].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect y="30" width="92" height="4" rx="1" className={art.wood} />
          {[6, 13, 19, 27, 56, 63].map((book, i) => (
            <rect
              key={book}
              x={book}
              y={12 + (i % 3) * 2}
              width="6"
              height={18 - (i % 3) * 2}
              className={[art.terracotta, art.pediment, art.gold, art.leaf][i % 4]}
            />
          ))}
          <path d="M38 24H48L46.5 30H39.5Z" className={art.white} />
          <circle cx="43" cy="19" r="6.5" className={art.leaf} />
          <circle cx="80" cy="24" r="6" className={art.gold} />
        </g>
      ))}
      <rect x={DOOR.x - 20} y="4" width="40" height="49" rx="3" className={art.wood} />
      <rect x={DOOR.x - 16} y="8" width="32" height="45" rx="2" className={art.door} />
      <rect x={DOOR.x - 10} y="13" width="20" height="16" rx="2" className={styles.sky} />
      <circle cx={DOOR.x + 10} cy="35" r="2" className={art.gold} />
      <rect x={DOOR.x - 24} y="55" width="48" height="12" rx="3" className={styles.rugTerracotta} />
    </g>
  )
}

function LoungeFloor({ index, ...paint }: { index: number; className?: string; fill?: string }) {
  const { x, width } = LOUNGES[index]
  return <rect x={x} y={LOUNGE_TOP} width={width} height={LOUNGE_HEIGHT} rx="28" {...paint} />
}

function CoffeeBar() {
  return (
    <g>
      <LoungeFloor index={0} className={art.cafeFloor} />
      <g transform="translate(236 400)">
        <ellipse cx="99" cy="78" rx="102" ry="5" className={art.shadow} />
        {/* Shelf with cups */}
        <rect x="18" y="18" width="42" height="3" className={art.wood} />
        {[21, 34, 47].map((x, i) => (
          <path key={x} d={`M${x} 9H${x + 9}V14A4 4 0 0 1 ${x} 14Z`} className={i % 2 ? art.white : art.terracotta} />
        ))}
        {/* The machine */}
        <rect x="72" y="4" width="62" height="10" rx="3" className={art.roof} />
        <rect x="75" y="13" width="56" height="14" className={art.stone} />
        <rect x="75" y="27" width="56" height="13" className={styles.machineInside} />
        <rect x="70" y="39" width="66" height="6" rx="2" className={art.stone} />
        <circle cx="84" cy="20" r="3.5" className={art.gold} />
        <circle cx="96" cy="20" r="3.5" className={art.white} />
        <rect x="106" y="17" width="18" height="6" rx="2" className={art.white} />
        <path d="M88 27V31M118 27V31" className={styles.spout} />
        <path d="M83 33H93V36A4 4 0 0 1 83 36ZM113 33H123V36A4 4 0 0 1 113 36Z" className={art.white} />
        <path d="M84 1C80 -4 88 -7 84 -12M103 1C99 -4 107 -7 103 -12M122 1C118 -4 126 -7 122 -12" className={styles.steam} />
        {/* Grinder and pastries */}
        <path d="M144 14H160L156 28H148Z" className={art.window} />
        <rect x="146" y="28" width="12" height="17" rx="2" className={art.wood} />
        <path d="M168 42A12 12 0 0 1 192 42Z" className={art.window} />
        <ellipse cx="180" cy="41" rx="7" ry="3" className={art.terracotta} />
        {/* Counter */}
        <rect x="-4" y="44" width="206" height="7" rx="3" className={art.white} />
        <rect y="51" width="198" height="26" className={styles.counter} />
        <rect y="51" width="198" height="26" fill="url(#bar-tiles)" />
        <path d="M12 44V36H30V44Z" className={art.leaf} />
        <circle cx="21" cy="33" r="7" className={art.leafLight} />
      </g>
      {[[46, 492], [46, 586]].map(([x, y]) => (
        <g key={y} transform={`translate(${x} ${y})`}>
          <ellipse cy="26" rx="20" ry="5" className={art.shadow} />
          <rect x="-2" width="4" height="26" className={art.wood} />
          <ellipse rx="22" ry="9" className={art.white} />
          <path d="M-11 -8H-2V-4A4.5 4.5 0 0 1 -11 -4Z" className={art.terracotta} />
          <circle cx="8" cy="-3" r="3.5" className={art.gold} />
        </g>
      ))}
    </g>
  )
}

function Sofas() {
  return (
    <g>
      <LoungeFloor index={1} className={styles.loungeFloor} />
      <ellipse cx="670" cy="533" rx="196" ry="58" className={styles.roundRug} />
      <ellipse cx="670" cy="533" rx="182" ry="48" className={styles.rugLine} />
      {SOFAS.map(({ x, y, side }, i) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y}) scale(1 ${side === 'below' ? 1 : -1})`}>
          <rect x="-84" y="-18" width="168" height="44" rx="12" className={art.shadow} />
          <rect x="-82" y="-30" width="164" height="30" rx="11" className={i % 3 ? styles.sofaOliveBack : art.roof} />
          <rect x="-72" y="-14" width="144" height="34" rx="7" className={i % 3 ? art.leaf : art.terracotta} />
          <path d="M-23 -12V18M23 -12V18" className={styles.seam} />
          <rect x="-84" y="-20" width="13" height="42" rx="6" className={i % 3 ? styles.sofaOliveBack : art.roof} />
          <rect x="71" y="-20" width="13" height="42" rx="6" className={i % 3 ? styles.sofaOliveBack : art.roof} />
        </g>
      ))}
      {/* Low table, then a floor lamp between the sofas at the back */}
      <ellipse cx="670" cy="540" rx="36" ry="13" className={art.shadow} />
      <ellipse cx="670" cy="533" rx="36" ry="14" className={art.wood} />
      <rect x="652" y="526" width="16" height="9" rx="1" className={art.white} />
      <circle cx="684" cy="532" r="5" className={art.gold} />
      <circle cx="670" cy="424" r="44" fill="url(#lamp-glow)" />
      <rect x="668.5" y="430" width="3" height="46" className={art.wood} />
      <ellipse cx="670" cy="477" rx="11" ry="3.5" className={art.wood} />
      <path d="M658 432L663 412H677L682 432Z" className={art.gold} />
      <Plant x={670} y={622} scale={0.8} />
      <Plant x={858} y={550} scale={0.7} />
    </g>
  )
}

function Terrace() {
  return (
    <g>
      <LoungeFloor index={2} className={styles.deck} />
      <LoungeFloor index={2} fill="url(#deck)" />
      <path d="M1066 396H1300A28 28 0 0 1 1328 424V606A28 28 0 0 1 1300 634H1270C1262 590 1284 560 1272 520S1230 462 1180 466S1080 450 1066 396Z" className={art.grass} />
      <OliveTree x={1122} y={456} scale={0.6} />
      <OliveTree x={1196} y={460} scale={0.68} />
      <OliveTree x={1284} y={492} scale={0.8} />
      <OliveTree x={1298} y={614} scale={0.72} />
      {[[1160, 448], [1236, 452], [1252, 466], [1288, 520], [1300, 528], [1282, 626]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 0V7" className={art.stem} />
          <circle r="3.5" className={[art.terracotta, art.white, art.gold][i % 3]} />
        </g>
      ))}
      {/* String of lights along the front */}
      <path d="M900 440Q960 462 1020 442T1140 442T1260 442L1326 436" className={styles.string} />
      {[930, 966, 1002, 1042, 1080, 1118, 1162, 1200, 1238, 1284].map((x, i) => (
        <circle key={x} cx={x} cy={[451, 452, 447, 437, 434, 437, 447, 449, 446, 441][i]} r="3.5" className={art.gold} />
      ))}
    </g>
  )
}

interface DeskProps extends DeskPlace {
  /** Off when its owner is Away. */
  lit: boolean
  mine: boolean
  /** Picks what stands on it. */
  index: number
}

const Desk = memo(function Desk({ x, y, side, lit, mine, index }: DeskProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="4" rx="17" ry="15" className={art.shadow} />
      <circle r="16" className={styles.chair} />
      <g transform={`translate(0 ${side === 'below' ? 24 : -50})`}>
        {lit && <circle cx="21" cy="8" r="30" fill="url(#lamp-glow)" />}
        <rect x="-29" y="3" width="58" height="25" rx="4" className={art.shadow} />
        <rect x="-29" width="58" height="26" rx="4" className={mine ? styles.myDesk : styles.desk} />
        {lit ? (
          <>
            <rect x="-12" y="3" width="24" height="14" rx="2" className={styles.laptop} />
            {side === 'above' && <rect x="-10" y="5" width="20" height="10" rx="1" className={styles.screen} />}
            <rect x="-14" y="17" width="28" height="4" rx="1.5" className={art.stone} />
          </>
        ) : (
          <rect x="-13" y="9" width="26" height="9" rx="2" className={art.stone} />
        )}
        {index % 3 === 0 && <path d="M-25 8H-17V12A4 4 0 0 1 -25 12Z" className={art.terracotta} />}
        {index % 3 === 1 && <circle cx="-21" cy="9" r="5" className={art.leaf} />}
        {index % 3 === 2 && <path d="M-26 8H-16V11H-26ZM-25 11H-17V14H-25Z" className={art.pediment} />}
        <rect x="20" y="6" width="2.5" height="13" className={art.wood} />
        <rect x="16" y="18" width="10" height="3" rx="1.5" className={art.wood} />
        <path d="M14 8L18 -1H24L28 8Z" className={lit ? art.gold : styles.lampOff} />
      </g>
    </g>
  )
})

/** Everyone's desk; its own layer, because the lamps follow people's status. */
export function Desks({ desks }: { desks: DeskProps[] }) {
  return (
    <svg className={styles.desks} viewBox={`0 0 ${FLOOR.width} ${FLOOR.height}`} aria-hidden="true">
      <defs>
        <radialGradient id="lamp-glow">
          <stop offset="0" stopColor="var(--gold)" stopOpacity="0.6" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {desks.map((desk) => (
        <Desk key={desk.index} {...desk} />
      ))}
    </svg>
  )
}
