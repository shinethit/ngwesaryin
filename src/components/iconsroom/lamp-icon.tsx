import { useId, type SVGProps } from "react";

// lamp — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function LampIcon({ size = 32, hue = 85, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-lamp ${className}`}
      style={{ "--h": hue, "--h2": 340, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-lamp{overflow:visible}.ki-lamp *{transform-box:fill-box;transform-origin:center}.ki-lamp [transform]{transform-box:view-box;transform-origin:0 0}.ki-lamp .lp-lp{transform-origin:50% 100%}.ki-lamp .lp-ch{transform-origin:50% 0}.ki-lamp .lp-gw{opacity:0}.ki-lamp .lp-lit{opacity:0}.ki-lamp .lp-bl{opacity:0}.ki-lamp:hover .lp-ch,.ki-lamp.ki-on .lp-ch{animation:ki-lamp-pull 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-lamp:hover .lp-lp,.ki-lamp.ki-on .lp-lp{animation:ki-lamp-wob 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-lamp:hover .lp-gw,.ki-lamp.ki-on .lp-gw{animation:ki-lamp-on 1200ms ease;animation-fill-mode:both}.ki-lamp:hover .lp-lit,.ki-lamp.ki-on .lp-lit{animation:ki-lamp-lit 1200ms ease;animation-fill-mode:both}.ki-lamp:hover .lp-bl,.ki-lamp.ki-on .lp-bl{animation:ki-lamp-on 1200ms ease;animation-fill-mode:both}@keyframes ki-lamp-pull{0%,100%{transform:none}12%{transform:scaleY(.9)}26%{transform:scaleY(1.4)}34%{transform:scaleY(.9)}44%{transform:scaleY(1.08)}56%{transform:scaleY(.97)}68%{transform:none}}@keyframes ki-lamp-wob{0%,100%{transform:none}12%{transform:scale(1.01,.99)}26%{transform:rotate(1.6deg) scale(1.02,.98)}40%{transform:rotate(-1.2deg)}54%{transform:rotate(.6deg)}68%{transform:none}}@keyframes ki-lamp-on{0%,25%{opacity:0}29%{opacity:1}33%{opacity:.35}38%,100%{opacity:1}}@keyframes ki-lamp-lit{0%,25%{opacity:0}29%{opacity:.5}33%{opacity:.15}38%,100%{opacity:.5}}@media (prefers-reduced-motion:reduce){.ki-lamp *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
      </linearGradient>
      <linearGradient id={`mx${uid}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6d737d"/>
      <stop offset=".22" stopColor="#eef0f3"/>
      <stop offset=".42" stopColor="#a4aab3"/>
      <stop offset=".66" stopColor="#fafbfc"/>
      <stop offset="1" stopColor="#5e646e"/>
      </linearGradient>
      <linearGradient id={`o${uid}`} x1="0" y1="0" x2="1" y2=".3">
      <stop offset="0" stopColor="#d9a46c"/>
      <stop offset=".5" stopColor="#b47640"/>
      <stop offset="1" stopColor="#7f4c24"/>
      </linearGradient>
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
      <radialGradient id={`lglow${uid}`} cx=".5" cy="0" r="1">
      <stop offset="0" style={{ stopColor: "oklch(.97 .12 var(--h))" }} stopOpacity=".95"/>
      <stop offset=".55" style={{ stopColor: "oklch(.93 .14 var(--h))" }} stopOpacity=".45"/>
      <stop offset="1" style={{ stopColor: "oklch(.9 .14 var(--h))" }} stopOpacity="0"/>
      </radialGradient>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="17" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="8.68" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="lp-lp">
      <g className="lp-gw">
      <path d="M16 30H48L60 57H4Z" fill={`url(#lglow${uid})`}/>
      </g>
      <path d="M28.6 32.3a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" fill={`url(#w${uid})`}/>
      <path d="M28.6 32.3a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M28.6 32.3a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="lp-bl">
      <path d="M28.6 32.3a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" style={{ fill: "oklch(.97 .15 var(--h))" }}/>
      </g>
      <path d="M32 31h0a1.4 1.4 0 0 1 1.4 1.4v14.2a1.4 1.4 0 0 1 -1.4 1.4h0a1.4 1.4 0 0 1 -1.4 -1.4v-14.2a1.4 1.4 0 0 1 1.4 -1.4Z" fill={`url(#mx${uid})`}/>
      <path d="M32 31h0a1.4 1.4 0 0 1 1.4 1.4v14.2a1.4 1.4 0 0 1 -1.4 1.4h0a1.4 1.4 0 0 1 -1.4 -1.4v-14.2a1.4 1.4 0 0 1 1.4 -1.4Z" fill={`url(#s${uid})`}/>
      <path d="M32 31h0a1.4 1.4 0 0 1 1.4 1.4v14.2a1.4 1.4 0 0 1 -1.4 1.4h0a1.4 1.4 0 0 1 -1.4 -1.4v-14.2a1.4 1.4 0 0 1 1.4 -1.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19.5 56C19.5 50.5 24.5 47.6 32 47.6S44.5 50.5 44.5 56Z" fill={`url(#o${uid})`}/>
      <path d="M19.5 56C19.5 50.5 24.5 47.6 32 47.6S44.5 50.5 44.5 56Z" fill={`url(#s${uid})`}/>
      <path d="M19.5 56C19.5 50.5 24.5 47.6 32 47.6S44.5 50.5 44.5 56Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.9 46h4.2a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-4.2a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#m${uid})`}/>
      <path d="M29.9 46h4.2a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-4.2a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M29.9 46h4.2a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-4.2a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="lp-ch">
      <path d="M45 30.5V38.6" stroke="#9fa2ab" strokeWidth="1.2" strokeDasharray="1.1 .9"/>
      <path d="M43.1 40.4a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#o${uid})`}/>
      <path d="M43.1 40.4a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M43.1 40.4a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M23.5 9H40.5C41.7 9 42.7 9.7 43.1 10.8L50 28.2C50.5 29.6 49.5 31 48 31H16C14.5 31 13.5 29.6 14 28.2L20.9 10.8C21.3 9.7 22.3 9 23.5 9Z" fill={`url(#c${uid})`}/>
      <path d="M23.5 9H40.5C41.7 9 42.7 9.7 43.1 10.8L50 28.2C50.5 29.6 49.5 31 48 31H16C14.5 31 13.5 29.6 14 28.2L20.9 10.8C21.3 9.7 22.3 9 23.5 9Z" fill={`url(#s${uid})`}/>
      <path d="M23.5 9H40.5C41.7 9 42.7 9.7 43.1 10.8L50 28.2C50.5 29.6 49.5 31 48 31H16C14.5 31 13.5 29.6 14 28.2L20.9 10.8C21.3 9.7 22.3 9 23.5 9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="lp-lit">
      <path d="M23.5 9H40.5C41.7 9 42.7 9.7 43.1 10.8L50 28.2C50.5 29.6 49.5 31 48 31H16C14.5 31 13.5 29.6 14 28.2L20.9 10.8C21.3 9.7 22.3 9 23.5 9Z" style={{ fill: "oklch(.96 .1 var(--h))" }}/>
      </g>
      <path d="M16.2 27.8h31.6a1.7 1.7 0 0 1 1.7 1.7v0a1.7 1.7 0 0 1 -1.7 1.7h-31.6a1.7 1.7 0 0 1 -1.7 -1.7v0a1.7 1.7 0 0 1 1.7 -1.7Z" fill={`url(#p${uid})`}/>
      <path d="M16.2 27.8h31.6a1.7 1.7 0 0 1 1.7 1.7v0a1.7 1.7 0 0 1 -1.7 1.7h-31.6a1.7 1.7 0 0 1 -1.7 -1.7v0a1.7 1.7 0 0 1 1.7 -1.7Z" fill={`url(#s${uid})`}/>
      <path d="M16.2 27.8h31.6a1.7 1.7 0 0 1 1.7 1.7v0a1.7 1.7 0 0 1 -1.7 1.7h-31.6a1.7 1.7 0 0 1 -1.7 -1.7v0a1.7 1.7 0 0 1 1.7 -1.7Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.4 8.4h19.2a1.4 1.4 0 0 1 1.4 1.4v0a1.4 1.4 0 0 1 -1.4 1.4h-19.2a1.4 1.4 0 0 1 -1.4 -1.4v0a1.4 1.4 0 0 1 1.4 -1.4Z" fill={`url(#p${uid})`}/>
      <path d="M22.4 8.4h19.2a1.4 1.4 0 0 1 1.4 1.4v0a1.4 1.4 0 0 1 -1.4 1.4h-19.2a1.4 1.4 0 0 1 -1.4 -1.4v0a1.4 1.4 0 0 1 1.4 -1.4Z" fill={`url(#s${uid})`}/>
      <path d="M22.4 8.4h19.2a1.4 1.4 0 0 1 1.4 1.4v0a1.4 1.4 0 0 1 -1.4 1.4h-19.2a1.4 1.4 0 0 1 -1.4 -1.4v0a1.4 1.4 0 0 1 1.4 -1.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.21 15.49A1.3 5 22 1 0 21.79 14.51A1.3 5 22 1 0 24.21 15.49Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

