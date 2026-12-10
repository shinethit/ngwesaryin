import { useId, type SVGProps } from "react";

// sun — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SunIcon({ size = 32, hue = 68, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-sun ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-sun{overflow:visible}.ki-sun *{transform-box:fill-box;transform-origin:center}.ki-sun [transform]{transform-box:view-box;transform-origin:0 0}.ki-sun:hover .ry,.ki-sun.ki-on .ry{animation:ki-sun-ry 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-sun:hover .co,.ki-sun.ki-on .co{animation:ki-sun-co 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-sun:hover .gw,.ki-sun.ki-on .gw{animation:ki-sun-gw 1300ms ease-out;animation-fill-mode:both}@keyframes ki-sun-ry{0%{transform:none}14%{transform:scale(.86)}58%{transform:rotate(58deg) scale(1.1)}78%{transform:rotate(42deg) scale(.98)}100%{transform:rotate(45deg)}}@keyframes ki-sun-co{0%,100%{transform:none}14%{transform:scale(1.12)}36%{transform:scale(.94)}54%{transform:scale(1.03)}}@keyframes ki-sun-gw{0%,10%{opacity:0;transform:scale(.6)}40%{opacity:.28;transform:scale(1.05)}100%{opacity:0;transform:scale(1.2)}}@media (prefers-reduced-motion:reduce){.ki-sun *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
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
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="15" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="7.44" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path className="gw" d="M10 31a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#b${uid})`} opacity="0"/>
      <g className="ry">
      <path d="M34.6 12.5L34.6 5A2.6 2.6 0 0 0 29.4 5L29.4 12.5A2.6 2.6 0 0 0 34.6 12.5Z" fill={`url(#bu${uid})`}/>
      <path d="M34.6 12.5L34.6 5A2.6 2.6 0 0 0 29.4 5L29.4 12.5A2.6 2.6 0 0 0 34.6 12.5Z" fill={`url(#s${uid})`}/>
      <path d="M34.6 12.5L34.6 5A2.6 2.6 0 0 0 29.4 5L29.4 12.5A2.6 2.6 0 0 0 34.6 12.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M46.92 19.76L52.22 14.45A2.6 2.6 0 0 0 48.55 10.78L43.24 16.08A2.6 2.6 0 0 0 46.92 19.76Z" fill={`url(#bu${uid})`}/>
      <path d="M46.92 19.76L52.22 14.45A2.6 2.6 0 0 0 48.55 10.78L43.24 16.08A2.6 2.6 0 0 0 46.92 19.76Z" fill={`url(#s${uid})`}/>
      <path d="M46.92 19.76L52.22 14.45A2.6 2.6 0 0 0 48.55 10.78L43.24 16.08A2.6 2.6 0 0 0 46.92 19.76Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M50.5 33.6L58 33.6A2.6 2.6 0 0 0 58 28.4L50.5 28.4A2.6 2.6 0 0 0 50.5 33.6Z" fill={`url(#bu${uid})`}/>
      <path d="M50.5 33.6L58 33.6A2.6 2.6 0 0 0 58 28.4L50.5 28.4A2.6 2.6 0 0 0 50.5 33.6Z" fill={`url(#s${uid})`}/>
      <path d="M50.5 33.6L58 33.6A2.6 2.6 0 0 0 58 28.4L50.5 28.4A2.6 2.6 0 0 0 50.5 33.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43.24 45.92L48.55 51.22A2.6 2.6 0 0 0 52.22 47.55L46.92 42.24A2.6 2.6 0 0 0 43.24 45.92Z" fill={`url(#bu${uid})`}/>
      <path d="M43.24 45.92L48.55 51.22A2.6 2.6 0 0 0 52.22 47.55L46.92 42.24A2.6 2.6 0 0 0 43.24 45.92Z" fill={`url(#s${uid})`}/>
      <path d="M43.24 45.92L48.55 51.22A2.6 2.6 0 0 0 52.22 47.55L46.92 42.24A2.6 2.6 0 0 0 43.24 45.92Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.4 49.5L29.4 57A2.6 2.6 0 0 0 34.6 57L34.6 49.5A2.6 2.6 0 0 0 29.4 49.5Z" fill={`url(#bu${uid})`}/>
      <path d="M29.4 49.5L29.4 57A2.6 2.6 0 0 0 34.6 57L34.6 49.5A2.6 2.6 0 0 0 29.4 49.5Z" fill={`url(#s${uid})`}/>
      <path d="M29.4 49.5L29.4 57A2.6 2.6 0 0 0 34.6 57L34.6 49.5A2.6 2.6 0 0 0 29.4 49.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.08 42.24L11.78 47.55A2.6 2.6 0 0 0 15.45 51.22L20.76 45.92A2.6 2.6 0 0 0 17.08 42.24Z" fill={`url(#bu${uid})`}/>
      <path d="M17.08 42.24L11.78 47.55A2.6 2.6 0 0 0 15.45 51.22L20.76 45.92A2.6 2.6 0 0 0 17.08 42.24Z" fill={`url(#s${uid})`}/>
      <path d="M17.08 42.24L11.78 47.55A2.6 2.6 0 0 0 15.45 51.22L20.76 45.92A2.6 2.6 0 0 0 17.08 42.24Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13.5 28.4L6 28.4A2.6 2.6 0 0 0 6 33.6L13.5 33.6A2.6 2.6 0 0 0 13.5 28.4Z" fill={`url(#bu${uid})`}/>
      <path d="M13.5 28.4L6 28.4A2.6 2.6 0 0 0 6 33.6L13.5 33.6A2.6 2.6 0 0 0 13.5 28.4Z" fill={`url(#s${uid})`}/>
      <path d="M13.5 28.4L6 28.4A2.6 2.6 0 0 0 6 33.6L13.5 33.6A2.6 2.6 0 0 0 13.5 28.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.76 16.08L15.45 10.78A2.6 2.6 0 0 0 11.78 14.45L17.08 19.76A2.6 2.6 0 0 0 20.76 16.08Z" fill={`url(#bu${uid})`}/>
      <path d="M20.76 16.08L15.45 10.78A2.6 2.6 0 0 0 11.78 14.45L17.08 19.76A2.6 2.6 0 0 0 20.76 16.08Z" fill={`url(#s${uid})`}/>
      <path d="M20.76 16.08L15.45 10.78A2.6 2.6 0 0 0 11.78 14.45L17.08 19.76A2.6 2.6 0 0 0 20.76 16.08Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="co">
      <path d="M19.5 31a12.5 12.5 0 1 0 25 0a12.5 12.5 0 1 0 -25 0Z" fill={`url(#b${uid})`}/>
      <path d="M19.5 31a12.5 12.5 0 1 0 25 0a12.5 12.5 0 1 0 -25 0Z" fill={`url(#s${uid})`}/>
      <path d="M19.5 31a12.5 12.5 0 1 0 25 0a12.5 12.5 0 1 0 -25 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.28 23.21A4 2.2 -35 1 0 23.72 27.79A4 2.2 -35 1 0 30.28 23.21Z" fill="#fff" opacity="0.85"/>
      </g>
    </svg>
  );
}

