import { useId, type SVGProps } from "react";

// code — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CodeIcon({ size = 32, hue = 197, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-code ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-code{overflow:visible}.ki-code *{transform-box:fill-box;transform-origin:center}.ki-code [transform]{transform-box:view-box;transform-origin:0 0}.ki-code .slash{transform-box:view-box;transform-origin:32px 32px}.ki-code:hover .left,.ki-code.ki-on .left{animation:ki-code-left 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-code:hover .slash,.ki-code.ki-on .slash{animation:ki-code-slash 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-code:hover .right,.ki-code.ki-on .right{animation:ki-code-right 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-code-left{0%,100%{transform:none}12%{transform:translate(0.48px,0px)}38%{transform:translate(-3px,0px)}58%{transform:translate(-2.52px,0px)}78%{transform:translate(0.27px,0px)}}@keyframes ki-code-slash{0%,100%{transform:none}12%{transform:rotate(1.8deg)}36%{transform:rotate(-12deg)}54%{transform:rotate(-8.16deg)}74%{transform:rotate(1.44deg)}88%{transform:rotate(-0.48deg)}}@keyframes ki-code-right{0%,100%{transform:none}12%{transform:translate(-0.48px,0px)}38%{transform:translate(3px,0px)}58%{transform:translate(2.52px,0px)}78%{transform:translate(-0.27px,0px)}}@media (prefers-reduced-motion:reduce){.ki-code *{animation:none!important}}`}</style>
      <defs>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
      </linearGradient>
      <linearGradient id={`du${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.78 .15 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.48 .17 var(--h))" }}/>
      </linearGradient>
      <radialGradient id={`sh${uid}`}>
      <stop offset="0" stopColor="#000" stopOpacity=".22"/>
      <stop offset="1" stopColor="#000" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={`sk${uid}`}>
      <stop offset="0" stopColor="#000" stopOpacity=".42"/>
      <stop offset=".6" stopColor="#000" stopOpacity=".12"/>
      <stop offset="1" stopColor="#000" stopOpacity="0"/>
      </radialGradient>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="left">
      <path d="M18 20 6 32l12 12" fill="none" stroke={`url(#du${uid})`} strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M18 20 6 32l12 12" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="slash">
      <path d="M38 13 26 51" fill="none" stroke={`url(#du${uid})`} strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M38 13 26 51" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="right">
      <path d="M46 20l12 12-12 12" fill="none" stroke={`url(#du${uid})`} strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M46 20l12 12-12 12" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

