import React from "react";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";

const C = {
  bg: "#0f172a",
  panel: "#1e293b",
  border: "#334155",
  cyan: "#22d3ee",
  orange: "#fb923c",
  text: "#f8fafc",
  muted: "#94a3b8",
};

const FONT =
  '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif';

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fade = (frame: number, start: number, dur = 24) =>
  interpolate(frame, [start, start + dur], [0, 1], CLAMP);

const Grid: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      opacity: 0.18,
      backgroundImage: `linear-gradient(${C.border} 1px, transparent 1px), linear-gradient(90deg, ${C.border} 1px, transparent 1px)`,
      backgroundSize: "64px 64px",
    }}
  />
);

const DffSymbol: React.FC = () => (
  <svg width={360} height={240} viewBox="0 0 360 240" style={{ fontFamily: FONT }}>
    <rect
      x={90}
      y={40}
      width={180}
      height={160}
      rx={10}
      fill={C.panel}
      stroke={C.cyan}
      strokeWidth={3}
    />
    <text x={180} y={132} fill={C.text} fontSize={40} fontWeight={700} textAnchor="middle">
      DFF
    </text>
    <line x1={20} y1={90} x2={90} y2={90} stroke={C.orange} strokeWidth={3} />
    <circle cx={90} cy={90} r={5} fill={C.orange} />
    <text x={16} y={78} fill={C.orange} fontSize={24} textAnchor="end">
      D
    </text>
    <text x={16} y={102} fill={C.muted} fontSize={14} textAnchor="end">
      数据输入
    </text>
    <line x1={20} y1={160} x2={90} y2={160} stroke={C.cyan} strokeWidth={3} />
    <path d="M90 160 L78 152 L78 168 Z" fill={C.cyan} />
    <text x={16} y={148} fill={C.cyan} fontSize={24} textAnchor="end">
      CLK
    </text>
    <text x={16} y={172} fill={C.muted} fontSize={14} textAnchor="end">
      时钟
    </text>
    <line x1={270} y1={120} x2={344} y2={120} stroke={C.cyan} strokeWidth={3} />
    <circle cx={270} cy={120} r={5} fill={C.cyan} />
    <text x={348} y={110} fill={C.cyan} fontSize={24}>
      Q
    </text>
    <text x={348} y={134} fill={C.muted} fontSize={14}>
      输出
    </text>
  </svg>
);

const Digit: React.FC<{ value: number; color: string; label: string }> = ({
  value,
  color,
  label,
}) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ fontSize: 20, color: C.muted, marginBottom: 8 }}>{label}</div>
    <div
      style={{
        width: 110,
        height: 110,
        border: `3px solid ${color}`,
        borderRadius: 16,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 72,
        fontWeight: 700,
        color,
        background: C.panel,
      }}
    >
      {value}
    </div>
  </div>
);

const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleOpacity = fade(frame, 0, 25);
  const titleY = interpolate(frame, [0, 25], [26, 0], CLAMP);
  const boxOpacity = fade(frame, 20, 25);
  const boxScale = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 20,
    durationInFrames: 40,
  });
  const pinOpacity = fade(frame, 60, 20);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: FONT }}>
      <Grid />
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
        }}
      >
        <div style={{ fontSize: 54, fontWeight: 700, color: C.text, letterSpacing: 2 }}>
          D触发器：数字电路的记笔记高手
        </div>
        <div style={{ fontSize: 22, color: C.cyan, marginTop: 18 }}>
          一个只在特定时刻"抄笔记"的电路
        </div>
      </div>
      <div style={{ position: "absolute", top: 260, left: 120, width: 440, opacity: pinOpacity }}>
        <div style={{ fontSize: 24, color: C.text, lineHeight: 1.9 }}>
          <div><span style={{ color: C.orange }}>D</span> — 数据输入，想让它记住的数</div>
          <div><span style={{ color: C.cyan }}>CLK</span> — 时钟，决定"什么时候记"</div>
          <div><span style={{ color: C.text }}>Q</span> — 输出，保存下来的结果</div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 240,
          right: 90,
          opacity: boxOpacity,
          transform: `scale(${boxScale})`,
        }}
      >
        <DffSymbol />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const CYCLE = 120;
  const cycleIdx = Math.floor(frame / CYCLE);
  const inCycle = frame % CYCLE;
  const pattern = cycleIdx % 2 === 0 ? [1, 0] : [0, 1];
  const dValue = inCycle < CYCLE / 2 ? pattern[0] : pattern[1];
  const qValue = cycleIdx === 0 ? 0 : cycleIdx % 2 === 0 ? 0 : 1;
  const flash =
    cycleIdx >= 1 && inCycle < 26
      ? interpolate(inCycle, [0, 6, 26], [1, 1, 0], CLAMP)
      : 0;
  const noteOpacity = fade(frame, 4, 24);
  const subOpacity = fade(frame, 12, 24);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: FONT }}>
      <Grid />
      <div
        style={{
          position: "absolute",
          top: 58,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: noteOpacity,
        }}
      >
        <div style={{ fontSize: 30, color: C.text }}>看清楚：D 随便变，Q 只认时钟的那一瞬间</div>
      </div>
      <div style={{ position: "absolute", top: 210, left: 150 }}>
        <Digit value={dValue} color={C.orange} label="D 当前输入" />
      </div>
      <div style={{ position: "absolute", top: 205, left: 490, textAlign: "center" }}>
        <DffSymbol />
        <svg width={140} height={60} viewBox="0 0 140 60" style={{ opacity: flash, display: "block", margin: "0 auto" }}>
          <path
            d="M70 54 L70 8 M48 30 L70 8 L92 30"
            fill="none"
            stroke={C.orange}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ color: C.orange, fontSize: 20, opacity: flash }}>↑ 上升沿，抄走 D</div>
      </div>
      <div style={{ position: "absolute", top: 210, right: 140 }}>
        <Digit value={qValue} color={C.cyan} label="Q 保存的值" />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 74,
          left: 100,
          right: 100,
          textAlign: "center",
          opacity: subOpacity,
        }}
      >
        <div style={{ fontSize: 28, color: C.text, lineHeight: 1.6 }}>
          平时不理会 D，只在<span style={{ color: C.orange }}>时钟上升沿</span>那一瞬间抄走 D 的值
        </div>
        <div style={{ fontSize: 18, color: C.muted, marginTop: 12 }}>
          第 {cycleIdx + 1} 个周期 · 时钟每 4 秒"抬手"一次
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 540], [0, 1], CLAMP);
  const X0 = 160;
  const W = 960;
  const halfPx = W / 8;
  const rows = [
    { label: "CLK", high: 190, low: 250, color: C.cyan },
    { label: "D", high: 330, low: 390, color: C.orange },
    { label: "Q", high: 470, low: 530, color: C.text },
  ];
  const total = 160;
  const visible = Math.max(2, Math.floor(total * progress));
  const clk = (h: number) => (h % 2 === 0 ? 1 : 0);
  const dv = (h: number) => [1, 1, 0, 0, 1, 0, 1, 1][h % 8];
  const qv = (h: number) => (h < 2 ? 0 : dv(h - (h % 2)));
  const makePoints = (
    getValue: (h: number) => number,
    high: number,
    low: number,
  ) => {
    const pts: string[] = [];
    for (let i = 0; i < visible; i++) {
      const x = X0 + (i / (total - 1)) * W;
      const h = Math.floor((x - X0) / halfPx);
      pts.push(`${x},${getValue(h) ? high : low}`);
    }
    return pts.join(" ");
  };
  const titleOpacity = fade(frame, 0, 24);
  const legendOpacity = fade(frame, 10, 24);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: FONT }}>
      <Grid />
      <div style={{ position: "absolute", top: 48, left: 0, right: 0, textAlign: "center", opacity: titleOpacity }}>
        <div style={{ fontSize: 36, color: C.text }}>时序图：一眼看懂"谁在什么时候变"</div>
        <div style={{ fontSize: 19, color: C.muted, marginTop: 10, opacity: legendOpacity }}>
          竖直虚线 = 时钟上升沿，只有在那里 Q 才对齐 D
        </div>
      </div>
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
        {rows.map((r) => (
          <g key={r.label}>
            <text x={52} y={(r.high + r.low) / 2 + 6} fill={r.color} fontSize={24} fontWeight={700}>
              {r.label}
            </text>
            <line x1={X0} y1={r.high} x2={X0 + W} y2={r.high} stroke={C.border} strokeWidth={1} />
            <line x1={X0} y1={r.low} x2={X0 + W} y2={r.low} stroke={C.border} strokeWidth={1} />
          </g>
        ))}
        {[0, 2, 4, 6].map((h) => {
          const x = X0 + h * halfPx;
          if (x > X0 + (visible / (total - 1)) * W) return null;
          return (
            <line
              key={h}
              x1={x}
              y1={160}
              x2={x}
              y2={556}
              stroke={C.orange}
              strokeWidth={2}
              strokeDasharray="7 7"
              opacity={0.85}
            />
          );
        })}
        <polyline points={makePoints(clk, rows[0].high, rows[0].low)} fill="none" stroke={C.cyan} strokeWidth={4} />
        <polyline points={makePoints(dv, rows[1].high, rows[1].low)} fill="none" stroke={C.orange} strokeWidth={4} />
        <polyline points={makePoints(qv, rows[2].high, rows[2].low)} fill="none" stroke={C.text} strokeWidth={4} />
      </svg>
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [10, 150], [0, 1], CLAMP);
  const qOpacity = fade(frame, 150, 30);
  const textOpacity = fade(frame, 250, 30);
  const L = 1200;
  const clkPts: string[] = [];
  const qPts: string[] = [];
  for (let i = 0; i <= 8; i++) {
    const x = 180 + i * 110;
    clkPts.push(`${x},${i % 2 === 0 ? 620 : 676}`);
    qPts.push(`${x},${Math.floor(i / 2) % 2 === 0 ? 620 : 676}`);
  }

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: FONT }}>
      <Grid />
      <div style={{ position: "absolute", top: 64, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontSize: 40, color: C.text }}>把 Q 反相后接回 D</div>
      </div>
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: "absolute", inset: 0 }}>
        <rect x={560} y={180} width={180} height={160} rx={10} fill={C.panel} stroke={C.cyan} strokeWidth={3} />
        <text x={650} y={272} fill={C.text} fontSize={40} fontWeight={700} textAnchor="middle">
          DFF
        </text>
        <line x1={490} y1={230} x2={560} y2={230} stroke={C.orange} strokeWidth={3} />
        <text x={472} y={220} fill={C.orange} fontSize={22} textAnchor="end">D</text>
        <line x1={490} y1={300} x2={560} y2={300} stroke={C.cyan} strokeWidth={3} />
        <text x={472} y={290} fill={C.cyan} fontSize={22} textAnchor="end">CLK</text>
        <line x1={740} y1={260} x2={770} y2={260} stroke={C.cyan} strokeWidth={3} />
        <circle cx={784} cy={260} r={14} fill={C.bg} stroke={C.orange} strokeWidth={3} />
        <text x={784} y={268} fill={C.orange} fontSize={18} textAnchor="middle">o</text>
        <text x={810} y={250} fill={C.orange} fontSize={24}>Q̄</text>
        <path
          d="M798 260 L1040 260 L1040 470 L240 470 L240 230 L490 230"
          fill="none"
          stroke={C.orange}
          strokeWidth={4}
          strokeDasharray={L}
          strokeDashoffset={L * (1 - draw)}
        />
        <g opacity={qOpacity}>
          <text x={610} y={588} fill={C.cyan} fontSize={20}>CLK</text>
          <polyline points={clkPts.join(" ")} fill="none" stroke={C.cyan} strokeWidth={4} />
          <text x={610} y={672} fill={C.text} fontSize={20}>Q</text>
          <polyline points={qPts.join(" ")} fill="none" stroke={C.text} strokeWidth={4} />
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 400,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: textOpacity,
        }}
      >
        <div style={{ fontSize: 30, color: C.orange }}>每来一个时钟翻转一次，频率减半</div>
        <div style={{ fontSize: 24, color: C.text, marginTop: 12 }}>这就是二分频</div>
      </div>
    </AbsoluteFill>
  );
};

export const DFFComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: FONT }}>
      <Sequence durationInFrames={240} layout="none">
        <Scene1 />
      </Sequence>
      <Sequence from={240} durationInFrames={510} layout="none">
        <Scene2 />
      </Sequence>
      <Sequence from={750} durationInFrames={600} layout="none">
        <Scene3 />
      </Sequence>
      <Sequence from={1350} durationInFrames={450} layout="none">
        <Scene4 />
      </Sequence>
    </AbsoluteFill>
  );
};
