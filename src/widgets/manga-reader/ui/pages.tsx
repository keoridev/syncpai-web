import type { ReactNode } from "react";
import { BRAND_ASSETS } from "@/shared/assets";

/*
  Глава «Ещё одна серия». Страницы нарисованы в SVG 500×700,
  поэтому одинаково чёткие и на телефоне, и на мониторе.
*/

const INK = "#0E1318";
const PAPER = "#FBF9F6";
const TEAL = "#3FE3CF";
const CORAL = "#FF8A80";
const M = BRAND_ASSETS.mascot;

type Point = [number, number];
const poly = (points: Point[]) => points.map((p) => p.join(",")).join(" ");

function Frame({
  id,
  points,
  fill = PAPER,
  children,
}: {
  id: string;
  points: Point[];
  fill?: string;
  children?: ReactNode;
}) {
  return (
    <g>
      <clipPath id={id}>
        <polygon points={poly(points)} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <polygon points={poly(points)} fill={fill} />
        {children}
      </g>
      <polygon
        points={poly(points)}
        fill="none"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="miter"
      />
    </g>
  );
}

function Bubble({
  x,
  y,
  rx,
  ry,
  lines,
  tail,
  size = 19,
}: {
  x: number;
  y: number;
  rx: number;
  ry: number;
  lines: string[];
  /** Куда смотрит хвостик */
  tail?: Point;
  size?: number;
}) {
  const lead = size * 1.2;
  let tailPath = "";
  if (tail) {
    const angle = Math.atan2(tail[1] - y, tail[0] - x);
    const side = (d: number) =>
      `${x + Math.cos(angle + d) * rx * 0.94} ${y + Math.sin(angle + d) * ry * 0.94}`;
    tailPath = `M ${side(-0.24)} L ${tail[0]} ${tail[1]} L ${side(0.24)}`;
  }
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={3.5} />
      {tail && (
        <path d={tailPath} fill="#fff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      )}
      {tail && <ellipse cx={x} cy={y} rx={rx - 2} ry={ry - 2} fill="#fff" />}
      <text
        x={x}
        y={y - ((lines.length - 1) * lead) / 2 + size * 0.35}
        textAnchor="middle"
        fontSize={size}
        fontWeight={700}
        fill={INK}
      >
        {lines.map((line, i) => (
          <tspan key={line} x={x} dy={i === 0 ? 0 : lead}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

/** Прямоугольная плашка рассказчика */
function Caption({ x, y, w, lines }: { x: number; y: number; w: number; lines: string[] }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={lines.length * 23 + 17} fill="#fff" stroke={INK} strokeWidth={3} />
      {lines.map((line, i) => (
        <text key={line} x={x + 12} y={y + 27 + i * 23} fontSize={17} fontWeight={600} fill={INK}>
          {line}
        </text>
      ))}
    </g>
  );
}

function Sfx({
  x,
  y,
  size,
  rotate = 0,
  fill = INK,
  stroke = "#fff",
  children,
}: {
  x: number;
  y: number;
  size: number;
  rotate?: number;
  fill?: string;
  stroke?: string;
  children: string;
}) {
  return (
    <text
      transform={`translate(${x} ${y}) rotate(${rotate})`}
      fontSize={size}
      fontFamily="var(--font-display)"
      fill={fill}
      stroke={stroke}
      strokeWidth={size * 0.16}
      strokeLinejoin="round"
      paintOrder="stroke"
      textAnchor="middle"
    >
      {children}
    </text>
  );
}

/** Линии скорости, сходящиеся в точку */
function Burst({ x, y, inner, color = INK }: { x: number; y: number; inner: number; color?: string }) {
  const rays = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    // Неровная длина и толщина: без случайности, чтобы кадр не менялся
    const start = inner * (1 + ((i * 37) % 11) / 28);
    const w = 0.008 + ((i * 53) % 7) / 520;
    const p = (r: number, d: number) =>
      `${(x + Math.cos(a + d) * r).toFixed(1)},${(y + Math.sin(a + d) * r).toFixed(1)}`;
    return `M${p(start, 0)}L${p(720, -w)}L${p(720, w)}Z`;
  }).join("");
  return <path d={rays} fill={color} />;
}

function Clock({ x, y, r, h, m }: { x: number; y: number; r: number; h: number; m: number }) {
  const hand = (turn: number, len: number, w: number) => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    return (
      <line
        x1={x}
        y1={y}
        x2={x + Math.cos(a) * len}
        y2={y + Math.sin(a) * len}
        stroke={INK}
        strokeWidth={w}
        strokeLinecap="round"
      />
    );
  };
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const from = r * (i % 3 === 0 ? 0.74 : 0.82);
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * from}
            y1={y + Math.sin(a) * from}
            x2={x + Math.cos(a) * r * 0.9}
            y2={y + Math.sin(a) * r * 0.9}
            stroke={INK}
            strokeWidth={i % 3 === 0 ? 5 : 2.5}
          />
        );
      })}
      {hand(((h % 12) + m / 60) / 12, r * 0.45, 7)}
      {hand(m / 60, r * 0.68, 4)}
      <circle cx={x} cy={y} r={5} fill={INK} />
    </g>
  );
}

function Page({ label, bg = PAPER, children }: { label: string; bg?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 500 700"
      role="img"
      aria-label={label}
      className="block h-auto w-full select-none"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <defs>
        <pattern id="tone" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="3.5" cy="3.5" r="1.5" fill={INK} opacity="0.5" />
        </pattern>
        <pattern id="tone-dark" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={INK} />
          <circle cx="3.5" cy="3.5" r="1.1" fill="#fff" opacity="0.45" />
        </pattern>
      </defs>
      <rect width="500" height="700" fill={bg} />
      {children}
    </svg>
  );
}

function Cover() {
  return (
    <Page label="Обложка. Глава первая, «Ещё одна серия». Пай-тян кричит от восторга" bg={TEAL}>
      <Burst x={250} y={440} inner={215} color="#0A4654" />
      <image href={M.mangaHype} x={20} y={225} width={460} height={460} />
      <text x={30} y={98} fontSize={72} fontFamily="var(--font-display)" fill={INK}>
        Ещё одна
      </text>
      <text x={30} y={176} fontSize={72} fontFamily="var(--font-display)" fill={CORAL} stroke={INK} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
        серия
      </text>
      <text x={330} y={172} fontSize={20} fontWeight={700} fill={INK}>
        Глава 1
      </text>
    </Page>
  );
}

function PageOne() {
  return (
    <Page label="23:47. Пай-тян решает посмотреть одну серию и сразу лечь спать">
      <Frame id="p1a" points={[[18, 18], [482, 18], [482, 210], [18, 250]]} fill="url(#tone-dark)">
        <Clock x={360} y={125} r={76} h={11} m={47} />
        <Caption x={40} y={42} w={222} lines={["Вторник, 23:47.", "Завтра рано вставать."]} />
      </Frame>
      <Frame id="p1b" points={[[18, 266], [482, 226], [482, 682], [18, 682]]}>
        <rect x="0" y="220" width="500" height="480" fill="url(#tone)" opacity="0.55" />
        <image href={M.mangaCurious} x={115} y={300} width={400} height={400} />
        <Bubble x={142} y={360} rx={112} ry={62} lines={["Ладно. Одна", "серия — и спать."]} tail={[246, 452]} />
        <Bubble x={106} y={600} rx={76} ry={40} lines={["Честно."]} tail={[196, 560]} />
      </Frame>
    </Page>
  );
}

function PageTwo() {
  return (
    <Page label="Спустя четыре серии, 02:14. Пай-тян почти уснула, и тут приходит сообщение от Рена">
      <Frame id="p2a" points={[[18, 18], [290, 18], [246, 330], [18, 330]]} fill="url(#tone-dark)">
        <Clock x={128} y={205} r={82} h={2} m={14} />
        <Caption x={36} y={36} w={208} lines={["Спустя четыре серии"]} />
      </Frame>
      <Frame id="p2b" points={[[308, 18], [482, 18], [482, 330], [264, 330]]}>
        <image href={M.mangaSleepy} x={236} y={72} width={290} height={290} />
        <Sfx x={405} y={72} size={34} rotate={-6}>ふぁ…</Sfx>
      </Frame>
      <Frame id="p2c" points={[[18, 348], [482, 348], [482, 682], [18, 682]]} fill={INK}>
        <Burst x={250} y={520} inner={165} color="#46535F" />
        <g transform="rotate(-7 250 520)">
          <rect x={120} y={418} width={260} height={204} rx={22} fill="#29323C" stroke="#fff" strokeWidth={5} />
          <circle cx={164} cy={466} r={19} fill={TEAL} stroke={INK} strokeWidth={3} />
          <text x={164} y={472} fontSize={15} fontWeight={700} textAnchor="middle" fill={INK}>РН</text>
          <text x={194} y={463} fontSize={17} fontWeight={700} fill="#fff">Рен</text>
          <text x={194} y={482} fontSize={14} fill="#9AABB8">зовёт тебя в комнату</text>
          <rect x={144} y={504} width={212} height={42} rx={12} fill="#F3ECE6" />
          <text x={160} y={531} fontSize={17} fontWeight={600} fill={INK}>Ты чего не спишь?</text>
          <rect x={144} y={558} width={212} height={42} rx={8} fill={TEAL} />
          <text x={250} y={585} fontSize={17} fontWeight={700} textAnchor="middle" fill={INK}>Зайти</text>
        </g>
        <Sfx x={400} y={428} size={46} rotate={14} fill={CORAL} stroke={INK}>ブブブ</Sfx>
      </Frame>
    </Page>
  );
}

function PageThree() {
  return (
    <Page label="Пай-тян и Рен решают посмотреть ещё одну серию вместе">
      <Frame id="p3a" points={[[18, 18], [482, 18], [482, 160], [18, 196]]}>
        <rect width="500" height="220" fill="url(#tone)" opacity="0.35" />
        <Bubble x={136} y={92} rx={98} ry={46} lines={["А ты чего?"]} tail={[60, 172]} />
        <Bubble x={362} y={84} rx={104} ry={48} lines={["Одну серию", "смотрел."]} tail={[446, 146]} />
      </Frame>
      <Frame id="p3b" points={[[18, 214], [482, 178], [482, 682], [18, 682]]}>
        <Burst x={250} y={450} inner={200} />
        <image href={M.mangaHype} x={40} y={262} width={430} height={430} />
        <Bubble x={250} y={262} rx={184} ry={44} lines={["ТОГДА ЕЩЁ ОДНУ!"]} size={27} tail={[262, 352]} />
        <Sfx x={92} y={640} size={58} rotate={-14} fill={CORAL}>ドン!</Sfx>
      </Frame>
    </Page>
  );
}

function PageFour() {
  return (
    <Page label="05:31. Аниме кончилось на самом интересном месте, и Пай-тян открывает мангу. Конец главы">
      <Frame id="p4a" points={[[18, 18], [482, 18], [482, 176], [18, 146]]} fill={INK}>
        <text x={250} y={78} fontSize={24} fontWeight={700} textAnchor="middle" fill="#fff">
          «Продолжение
        </text>
        <text x={250} y={108} fontSize={24} fontWeight={700} textAnchor="middle" fill="#fff">
          в следующем сезоне»
        </text>
      </Frame>
      <Frame id="p4b" points={[[18, 164], [482, 194], [482, 560], [18, 560]]}>
        <rect y="150" width="500" height="430" fill="url(#tone)" opacity="0.4" />
        <image href={M.mangaReading} x={128} y={208} width={362} height={362} />
        <Bubble x={118} y={262} rx={90} ry={56} lines={["Значит,", "читаем."]} tail={[218, 330]} />
        <Sfx x={78} y={520} size={34} rotate={-8}>ペラッ</Sfx>
      </Frame>
      <Frame id="p4c" points={[[18, 578], [482, 578], [482, 682], [18, 682]]} fill="url(#tone-dark)">
        <Caption x={40} y={610} w={144} lines={["Среда, 05:31."]} />
        <text x={458} y={643} fontSize={30} textAnchor="end" fontFamily="var(--font-display)" fill={TEAL} stroke={INK} strokeWidth={8} paintOrder="stroke">
          Конец главы
        </text>
      </Frame>
    </Page>
  );
}

export const MANGA_PAGES = [Cover, PageOne, PageTwo, PageThree, PageFour];
