import { useId, type SVGProps } from "react";

// ticket — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TicketIcon({ size = 32, hue = 259, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-ticket ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-ticket{overflow:visible}.ki-ticket *{transform-box:fill-box;transform-origin:center}.ki-ticket [transform]{transform-box:view-box;transform-origin:0 0}.ki-ticket .pass{transform-box:view-box;transform-origin:15px 32px}.ki-ticket .stub{transform-box:view-box;transform-origin:37px 31px}.ki-ticket:hover .pass,.ki-ticket.ki-on .pass{animation:ki-ticket-pass 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-ticket:hover .stub,.ki-ticket.ki-on .stub{animation:ki-ticket-stub 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-ticket-pass{0%,100%{transform:none}12%{transform:rotate(0.9deg)}36%{transform:rotate(-6deg)}54%{transform:rotate(-4.08deg)}74%{transform:rotate(0.72deg)}88%{transform:rotate(-0.24deg)}}@keyframes ki-ticket-stub{0%,100%{transform:none}12%{transform:rotate(-1.05deg)}36%{transform:rotate(7deg)}54%{transform:rotate(4.76deg)}74%{transform:rotate(-0.84deg)}88%{transform:rotate(0.28deg)}}@media (prefers-reduced-motion:reduce){.ki-ticket *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <radialGradient id={`s${uid}`} cx=".3" cy=".17" r=".42">
      <stop offset="0" stopColor="#fff" stopOpacity=".75"/>
      <stop offset=".6" stopColor="#fff" stopOpacity=".12"/>
      <stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={`r${uid}`} x1=".15" y1="0" x2=".85" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity=".95"/>
      <stop offset=".38" stopColor="#fff" stopOpacity="0"/>
      <stop offset=".8" stopColor="#000" stopOpacity="0"/>
      <stop offset="1" stopColor="#000" stopOpacity=".16"/>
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
      <g className="pass">
      <path d="M8 15h48q2 0 2 2v10q-8 0-8 5t8 5v10q0 2-2 2H8q-2 0-2-2V37q8 0 8-5t-8-5V17q0-2 2-2Z" fill={`url(#p${uid})`}/>
      <path d="M8 15h48q2 0 2 2v10q-8 0-8 5t8 5v10q0 2-2 2H8q-2 0-2-2V37q8 0 8-5t-8-5V17q0-2 2-2Z" fill={`url(#s${uid})`}/>
      <path d="M8 15h48q2 0 2 2v10q-8 0-8 5t8 5v10q0 2-2 2H8q-2 0-2-2V37q8 0 8-5t-8-5V17q0-2 2-2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="stub">
      <path d="M40 17h3a2 2 0 0 1 2 2v26a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-26a2 2 0 0 1 2 -2Z" fill={`url(#b${uid})`}/>
      <path d="M40 17h3a2 2 0 0 1 2 2v26a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-26a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M40 17h3a2 2 0 0 1 2 2v26a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-26a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M34 19v3m0 4v3m0 4v3m0 4v4" fill="none" stroke="#9a8f85" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <path d="M17 24h11m-11 6h9m-9 7h8" fill="none" stroke="#857888" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

