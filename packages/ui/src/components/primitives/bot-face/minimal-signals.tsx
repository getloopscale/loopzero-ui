/** The orbit, as two halves: the near one passes over the head and the far one behind it. */
const NEAR = "M-5 37A37 12 0 0 0 69 37";
const FAR = "M69 37A37 12 0 0 0 -5 37";
const TILTS = [-28, 32];

/** The loop that runs around a minimal face at work. Draw one half on each side of the head. */
export function WorkLoop({ half, colors }: { half: "near" | "far"; colors: [string, string] }) {
  return (
    <g data-part="loop">
      {TILTS.map((tilt, index) => (
        <path
          key={tilt}
          data-loop={half}
          data-second={index === 1 || undefined}
          d={half === "near" ? NEAR : FAR}
          transform={`rotate(${tilt} 32 37)`}
          pathLength={1}
          fill="none"
          stroke={colors[index]}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

/**
 * What a minimal face turns into: three dots while it thinks, an exclamation mark when it failed.
 * Both are always there, folded, so a change of mood eases from one drawing to the next.
 */
export function MinimalSignals({ fill }: { fill: string }) {
  return (
    <>
      <g data-signal="thinking" fill={fill}>
        {[13, 32, 51].map((x) => (
          <circle key={x} cx={x} cy={37} r={6.6} />
        ))}
      </g>
      <g data-signal="error" fill={fill}>
        <path d="M25.6 16.4a6.4 6.4 0 0 1 12.8 0l-2.6 22a3.8 3.8 0 0 1 -7.6 0Z" />
        <circle cx={32} cy={53.6} r={5.2} />
      </g>
    </>
  );
}
