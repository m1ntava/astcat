import {
  AbsoluteFill,
  Easing,
  Sequence,
  Track,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  delayRender,
  continueRender,
  cancelRender,
} from "remotion";

import { coupe, part, garage, bench } from "./Artwork";
const ink = "#10233f",
  paper = "#ffffff",
  pale = "#cfdef2",
  accent = "#1057d6";
for (const set of ["latin", "cyrillic"]) {
  const handle = delayRender("Manrope " + set);
  const font = new FontFace(
    "Manrope",
    "url(" + staticFile("manrope-" + set + ".woff2") + ")",
    {
      weight: "200 800",
      unicodeRange: set === "latin" ? "U+0000-00FF" : "U+0400-045F",
    },
  );
  font
    .load()
    .then(() => {
      document.fonts.add(font);
      continueRender(handle);
    })
    .catch(cancelRender);
}
const ease = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.7, 0.22, 1),
  });
const Car = ({ sound }: { sound: boolean }) => {
  const f = useCurrentFrame();
  const x = sound ? 60 * ease(f, 0, 22) : (ease(f, 0, 31) - 1) * 109;
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse
        cx="476"
        cy="258"
        rx="375"
        ry="16"
        stroke="none"
        fill="url(#shadow)"
      />
      <g
        stroke="none"
        strokeWidth="1"
        transform="translate(110 41) scale(.815)"
        dangerouslySetInnerHTML={{
          __html: coupe.replace(
            'class="spokes"',
            `transform="rotate(${x * 1.02})"`,
          ),
        }}
      />
      {sound &&
        [0, 1, 2].map((i) => {
          const p = ((f + 12 * i) % 36) / 36;
          return (
            <path
              key={i}
              transform={`translate(${129 - p * 116} 205) scale(${0.29 + p * 0.7})`}
              opacity={Math.sin(Math.PI * p)}
              stroke={accent}
              strokeWidth="11"
              d="M0-47Q-34 0 0 47"
            />
          );
        })}
    </g>
  );
};
const Part = ({ uid = "front" }: { uid?: string }) => (
  <g>
    <g
      stroke="none"
      strokeWidth="1"
      transform="translate(181 18) scale(.71 .56)"
      dangerouslySetInnerHTML={{
        __html: part
          .replaceAll('id="', 'id="' + uid)
          .replaceAll("url(#", "url(#" + uid)
          .replaceAll('href="#', 'href="#' + uid),
      }}
    />
    <g transform="translate(430 121) skewX(6)">
      <rect
        width="110"
        height="42"
        fill="#ced1d5"
        stroke="#262a30"
        strokeWidth="2"
        rx="2"
      />
      {[2, 3, 6, 2, 4, 4, 1, 6, 3, 5, 2, 3].map((w, i) => (
        <path
          key={i}
          d={`M${12 + i * 8} 9v24`}
          strokeWidth={w}
          stroke="#17191d"
        />
      ))}
    </g>
  </g>
);
function Lens({ stamp = false }: { stamp?: boolean }) {
  const f = useCurrentFrame(),
    x = stamp ? 480 + 110 * (1 - ease(f, 0, 35)) : 350 + 260 * ease(f, 0, 74);
  return (
    <>
      <Part />
      <g transform={`translate(${x} 147) scale(${0.6 + 0.4 * ease(f, 0, 17)})`}>
        <path d="M58 58l74 74" strokeWidth="32" />
        <path d="M58 58l74 74" stroke={accent} strokeWidth="16" />
        <circle r="88" fill={paper} strokeWidth="12" />
        <clipPath id="glass">
          <circle r="81" />
        </clipPath>
        <g clipPath="url(#glass)">
          <g transform={`scale(1.52) translate(${-x} -160)`}>
            <Part uid="zoomed" />
          </g>
        </g>
        <path stroke={accent} d="M-107-32l-19-10m32-12-17-20M-77-76l-9-18" />
      </g>
    </>
  );
}
function Camera() {
  const f = useCurrentFrame(),
    s = 1 + 0.22 * (1 - ease(f, 0, 27));
  return (
    <>
      <Part />
      {[1, -1].flatMap((a) =>
        [1, -1].map((b) => (
          <path
            key={a + "." + b}
            transform={`translate(480 170) scale(${a * s} ${b * s})`}
            strokeWidth="11"
            stroke={accent}
            d="M222 125h62V68"
          />
        )),
      )}
      <rect
        x="190"
        y="40"
        fill="#ffffff"
        width="580"
        height="260"
        stroke="none"
        opacity={0.5 * Math.max(0, 1 - Math.abs(f - 36) / 6)}
      />
    </>
  );
}
function List() {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(0 ${30 * (1 - ease(f, 0, 18))})`}>
      <rect x="329" y="37" width="302" height="270" rx="14" fill={paper} />
      <rect x="413" y="21" width="134" height="41" rx="10" fill={ink} />
      {[0, 1].map((n) => (
        <g key={n} transform={`translate(371 ${108 + 93 * n})`}>
          <rect width="44" height="44" fill={pale} rx="5" />
          <path d="M76 9h119m-119 24h85" />
          <path
            stroke={accent}
            strokeWidth="13"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - ease(f, 14 + 24 * n, 28 + 24 * n)}
            d="m7 16 15 15L60-9"
          />
        </g>
      ))}
    </g>
  );
}
function Photo() {
  const f = useCurrentFrame(),
    p = ease(f, 4, 38);
  return (
    <>
      <path
        d="M383 46h273q25 0 25 25v140q0 25-25 25h-22v47l-62-47H383q-25 0-25-25V71q0-25 25-25Z"
        fill={ink}
      />
      <path stroke={paper} d="M525 99h107m-107 34h78" />
      <g
        transform={`translate(${-120 + 315 * p} ${90 + 41 * p}) rotate(${-16 + 9 * p} 155 89)`}
      >
        <rect width="309" height="167" fill={paper} rx="8" />
        <g transform="translate(-85 0) scale(.50)">
          <Part />
        </g>
      </g>
      <path
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - ease(f, 43, 59)}
        stroke="#85c5ff"
        strokeWidth="13"
        d="m564 180 15 14 38-37"
      />
    </>
  );
}
type Plan = {
  n: number;
  caption: string;
  children: React.ReactNode;
  workshop?: boolean;
};
function Scene({ n, caption, children, workshop }: Plan) {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig(),
    p = ease(f, 0, 0.48 * fps);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: paper,
        fontFamily: "Manrope",
        color: ink,
        fontWeight: 800,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          height: 88,
          alignItems: "center",
          padding: "0 65px",
          fontSize: 31,
          fontStyle: "italic",
          letterSpacing: -1,
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <svg
            width={36}
            height={34}
            viewBox="0 0 48 44"
            fill="none"
            stroke={accent}
            strokeWidth={4}
          >
            <path d="M4 9 14 3l10 6v11l-10 6-10-6zm20 0 10-6 10 6v11l-10 6-10-6zM14 26v10l10 6 10-6V26M14 3l10 6 10-6" />
          </svg>
          <span>
            AST<span style={{ color: accent }}>.</span>CAT
          </span>
        </span>
        <span>0{n} / 04</span>
      </div>
      <svg
        width="960"
        height="340"
        viewBox="0 0 960 340"
        stroke={ink}
        strokeWidth="7"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      >
        <defs>
          <radialGradient id="shadow">
            <stop stopColor="#203957" stopOpacity=".57" />
            <stop offset="1" stopColor="#1d385e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g
          stroke="none"
          fill="none"
          strokeWidth={1}
          strokeLinecap="butt"
          strokeLinejoin="miter"
          transform="translate(0 -45) scale(1.6)"
          dangerouslySetInnerHTML={{ __html: workshop ? garage : bench }}
        />
        {!workshop && n !== 4 && (
          <ellipse
            cx="480"
            cy="226"
            rx="286"
            ry="52"
            fill="url(#shadow)"
            stroke="none"
          />
        )}
        {children}
      </svg>
      <div
        style={{
          position: "absolute",
          top: 442,
          left: 70,
          right: 70,
          height: 212,
          display: "grid",
          alignContent: "center",
          fontSize: caption.length > 48 ? 50 : 56,
          lineHeight: 1.1,
          letterSpacing: -2,
          textAlign: "center",
          transform: `translateY(${12 * (1 - p)}px)`,
          whiteSpace: "pre-line",
        }}
      >
        {caption}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: (n - 1 + f / (fps * 4 - 1)) * 25 + "%",
          height: 11,
          background: accent,
        }}
      />
    </AbsoluteFill>
  );
}
export function Visit() {
  const { fps } = useVideoConfig();
  return (
    <Track name="Осмотр">
      <Sequence name="Машина" durationInFrames={4 * fps}>
        <Scene workshop n={1} caption={"Укажите марку, модель\nи год машины"}>
          <Car sound={false} />
        </Scene>
      </Sequence>
      <Sequence name="Симптом" from={4 * fps} durationInFrames={4 * fps}>
        <Scene
          workshop
          n={2}
          caption={"Опишите, что изменилось.\nНапример, выхлоп\nстал громче"}
        >
          <Car sound />
        </Scene>
      </Sequence>
      <Sequence name="Проверка" from={8 * fps} durationInFrames={4 * fps}>
        <Scene n={3} caption={"На осмотре мастер\nпроверит выхлоп"}>
          <Lens />
        </Scene>
      </Sequence>
      <Sequence name="Согласование" from={12 * fps} durationInFrames={4 * fps}>
        <Scene n={4} caption={"Обсудите варианты\nи стоимость до ремонта"}>
          <List />
        </Scene>
      </Sequence>
    </Track>
  );
}
export function Estimate() {
  const { fps } = useVideoConfig();
  return (
    <Track name="Оценка">
      <Sequence name="Общий план" durationInFrames={4 * fps}>
        <Scene n={1} caption={"Сфотографируйте снятый\nкатализатор целиком"}>
          <Camera />
        </Scene>
      </Sequence>
      <Sequence name="Штамп" from={4 * fps} durationInFrames={4 * fps}>
        <Scene n={2} caption={"Если видна маркировка,\nснимите её крупно"}>
          <Lens stamp />
        </Scene>
      </Sequence>
      <Sequence name="Автомобиль" from={8 * fps} durationInFrames={4 * fps}>
        <Scene workshop n={3} caption={"Добавьте марку, модель\nи год машины"}>
          <Car sound={false} />
        </Scene>
      </Sequence>
      <Sequence name="Фото в чате" from={12 * fps} durationInFrames={4 * fps}>
        <Scene
          n={4}
          caption={"Отправьте фото в WhatsApp\nдля предварительной\nоценки"}
        >
          <Photo />
        </Scene>
      </Sequence>
    </Track>
  );
}
