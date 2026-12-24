/**
 * A small looping picture for each server screen. Purely decorative: shapes only,
 * no text or figures, so nothing here makes a claim about the project.
 * Movement lives in globals.css under "Project screens" and pauses when unseen.
 */
const box = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const v = (n: number) => ({ "--n": n }) as React.CSSProperties;

function Smartfind() {
  const windows = [0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => ({ r, c })));
  return (
    <>
      <path {...box} className="v-dim" d="M46 92V16h68v76M36 92h88" />
      {windows.map(({ r, c }) => (
        <rect key={`${r}${c}`} className="v-window" style={v((r * 5 + c * 3) % 8)} x={54 + c * 14} y={24 + r * 16} width={9} height={9} rx={1.5} />
      ))}
      {[0, 1, 2].map((n) => (
        <circle key={n} {...box} className="v-ping" style={v(n)} cx={101} cy={45} r={7} />
      ))}
      <g className="v-tracker">
        <circle r={7} opacity={0.3} />
        <circle r={3.4} className="v-dot" />
      </g>
    </>
  );
}

function CycleStock() {
  return (
    <>
      <path {...box} className="v-dim" d="M26 90h108" />
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <g key={n}>
          <rect className="v-slot" x={30 + n * 17} y={26} width={11} height={64} rx={2} />
          <rect className="v-bar" style={v(n)} x={30 + n * 17} y={26} width={11} height={64} rx={2} />
        </g>
      ))}
      <path className="v-level" d="M24 66h112" />
    </>
  );
}

function DocKhazna() {
  return (
    <>
      <path {...box} d="M16 38h13l5 6h20v30H16z" />
      <rect {...box} x={104} y={30} width={42} height={44} rx={4} />
      <path {...box} className="v-dim" d="M104 40h42" />
      <path className="v-wire" d="M58 48c16-16 28-16 42 0M100 62c-14 16-26 16-42 0" />
      {[0, 1].map((n) => (
        <g key={n} className="v-file" style={v(n)}>
          <path d="M-5-7h7l4 4V7H-5z" />
        </g>
      ))}
      {[0, 1, 2].map((n) => (
        <path key={n} {...box} className="v-row" style={v(n)} d={`M111 ${49 + n * 8}h28`} />
      ))}
    </>
  );
}

function TransIT() {
  return (
    <>
      <path {...box} d="M50 12h44l16 16v62H50z" />
      <path {...box} className="v-dim" d="M94 12v16h16" />
      {[0, 1, 2].map((n) => (
        <g key={n}>
          <path {...box} className="v-dim" d={`M60 ${42 + n * 15}h28`} />
          <path {...box} strokeWidth={2.4} pathLength={1} className="v-check" style={v(n)} d={`M94 ${42 + n * 15}l3 3.4 6-7`} />
        </g>
      ))}
      <g className="v-scan">
        <path className="v-scan-glow" d="M42 0h76v-14H42z" />
        <path {...box} d="M42 0h76" />
      </g>
    </>
  );
}

/** The three subjects in one picture: a key (IAM) opens a private network (VPC) with servers inside (EC2). */
function AwsEducation() {
  const network = "M72 12h50a6 6 0 0 1 6 6v64a6 6 0 0 1-6 6H72a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z";
  return (
    <>
      <path {...box} className="v-dim" strokeDasharray="4 4" d={network} />
      <path {...box} strokeWidth={2.2} pathLength={1} className="v-network" d={network} />
      {[0, 1, 2].map((n) => (
        <g key={n}>
          <rect {...box} x={79} y={23 + n * 20} width={36} height={14} rx={3} />
          <path {...box} strokeWidth={2.6} className="v-boot" style={v(n)} d={`M86 ${30 + n * 20}h9`} />
        </g>
      ))}
      <g className="v-key">
        <circle {...box} cx={0} cy={0} r={9} />
        <path {...box} d="M9 0h27M28 0v7M35 0v6" />
      </g>
    </>
  );
}

const art: Record<string, () => React.JSX.Element> = {
  Smartfind,
  CycleStock,
  DocKhazna,
  TransIT,
  "AWS Education": AwsEducation,
};

export function ProjectVisual({ name, className = "" }: { name: string; className?: string }) {
  const Art = art[name];
  return Art ? (
    <svg viewBox="0 0 160 100" className={`visual ${className}`} aria-hidden>
      <Art />
    </svg>
  ) : null;
}
