import {
  Code2,
  Brain,
  HeartPulse,
  Wallet,
  House,
  Users,
} from "@/components/icons";
import { areas } from "@/services/model";
import { useData } from "@/services/workspace";
const positions = [
  [19, 46],
  [41, 17],
  [76, 19],
  [85, 57],
  [60, 78],
  [31, 77],
];
const icons = [Code2, Brain, HeartPulse, Wallet, House, Users];
const tones = ["blue", "violet", "rose", "gold", "blue", "mint"];
function noise(n: number) {
  return Math.abs(Math.sin(n * 76.277) * 2712) % 1;
}
function ridge(layer: number) {
  return (
    "M0 325 " +
    Array.from({ length: 601 }, (_, i) => {
      const y =
        260 +
        15 * layer +
        Math.sin(i / 63 + layer) * 18 +
        Math.sin(i / 15) * 7 +
        Math.cos(i / 7) * 5 +
        noise(i + layer * 30) * 5 -
        Math.max(0, i - 490) * 0.57;
      return "L" + i * 2 + " " + y.toFixed(1);
    }).join(" ") +
    " V330Z"
  );
}
const landscape = (
  <svg
    className="land"
    viewBox="0 0 1200 320"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    {Array.from({ length: 540 }, (_, i) => (
      <circle
        key={i}
        fill="white"
        opacity={noise(i + 1) * 0.86}
        cx={noise(i + 112) * 1200}
        cy={noise(i + 789) * 300}
        r={i % 17 === 0 ? 1.35 : 0.66}
      />
    ))}
    {["#58437f", "#352958", "#252040", "#19182c", "#121324"].map((fill, i) => (
      <path d={ridge(i)} key={i} fill={fill} opacity={i === 0 ? 0.56 : 0.9} />
    ))}
  </svg>
);
export function OrbitMap({ choose }: { choose: (area: string) => void }) {
  const d = useData();
  return (
    <>
      {landscape}
      <div className="orbits">
        <svg
          viewBox="0 0 640 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="arc">
              <stop stopColor="#d5bdff" stopOpacity=".07" />
              <stop offset=".45" stopColor="#f8eeff" stopOpacity=".8" />
              <stop offset="1" stopColor="#be96ff" stopOpacity=".15" />
            </linearGradient>
          </defs>
          <g stroke="url(#arc)" fill="none" transform="rotate(-12 335 146)">
            {[106, 179, 245, 298].map((r, i) => (
              <ellipse
                key={r}
                cx="335"
                cy="146"
                rx={r}
                ry={r * 0.43}
                strokeWidth={i === 1 ? 1.6 : 1}
                strokeDasharray={i === 3 ? "2 6" : ""}
              />
            ))}
          </g>
          <g fill="#fff4ec">
            {[
              [100, 218],
              [282, 102],
              [448, 203],
              [548, 78],
              [182, 130],
              [441, 32],
              [366, 269],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="2.5" />
            ))}
          </g>
        </svg>
        <div className="planet">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {Array.from({ length: 70 }, (_, i) => (
              <path
                key={i}
                fill="none"
                stroke={i % 3 ? "#ffe2f0" : "#5d3795"}
                opacity={noise(i) * 0.23}
                strokeWidth={noise(i + 10) * 3}
                d={
                  "M-20 " + i * 1.6 + " q60 " + (10 + noise(i) * 8) + " 140 -5"
                }
              />
            ))}
          </svg>
        </div>
        <div className="planet-ring" />
        {areas.map((a, i) => {
          const Icon = icons[i],
            n = d.tasks.filter((t) => !t.done && t.area === a).length;
          return (
            <button
              key={a}
              style={{
                left: positions[i][0] + "%",
                top: positions[i][1] + "%",
              }}
              className={"node " + tones[i]}
              onClick={() => choose(a)}
              title={n + " open tasks in " + a}
            >
              <Icon />
              <span>
                {a} <b>{n}</b>
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
