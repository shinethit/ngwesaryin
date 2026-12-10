import { useId, type SVGProps } from "react";

// map-pin — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MapPinIcon({ size = 32, hue = 18, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-map-pin ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-map-pin{overflow:visible}.ki-map-pin *{transform-box:fill-box;transform-origin:center}.ki-map-pin [transform]{transform-box:view-box;transform-origin:0 0}.ki-map-pin .pn{transform-origin:50% 100%}.ki-map-pin:hover .pn,.ki-map-pin.ki-on .pn{animation:ki-map-pin-pin 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-map-pin:hover .sh,.ki-map-pin.ki-on .sh{animation:ki-map-pin-shd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-map-pin-pin{0%,100%{transform:none}12%{transform:scale(1.06,.9)}34%{transform:translateY(-15px) scale(.94,1.07)}52%{transform:translateY(0) scale(1.14,.86)}66%{transform:translateY(-4px) scale(.97,1.04)}80%{transform:translateY(0) scale(1.03,.97)}}@keyframes ki-map-pin-shd{0%,100%{transform:none;opacity:1}12%{transform:scaleX(1.1)}34%{transform:scaleX(.55);opacity:.5}52%{transform:scaleX(1.2);opacity:1}66%{transform:scaleX(.85)}}@media (prefers-reduced-motion:reduce){.ki-map-pin *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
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
      <ellipse cx="33.5" cy="59" rx="15" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="7.44" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pn">
      <path d="M32 5.5a18.5 18.5 0 0 0-18.5 18.5c0 13.3 15.4 28 17.2 29.6.7.6 1.9.6 2.6 0C35.1 52 50.5 37.3 50.5 24A18.5 18.5 0 0 0 32 5.5z" fill={`url(#b${uid})`}/>
      <path d="M32 5.5a18.5 18.5 0 0 0-18.5 18.5c0 13.3 15.4 28 17.2 29.6.7.6 1.9.6 2.6 0C35.1 52 50.5 37.3 50.5 24A18.5 18.5 0 0 0 32 5.5z" fill={`url(#s${uid})`}/>
      <path d="M32 5.5a18.5 18.5 0 0 0-18.5 18.5c0 13.3 15.4 28 17.2 29.6.7.6 1.9.6 2.6 0C35.1 52 50.5 37.3 50.5 24A18.5 18.5 0 0 0 32 5.5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.5 24a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" fill={`url(#w${uid})`}/>
      <path d="M24.5 24a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" fill={`url(#s${uid})`}/>
      <path d="M24.5 24a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25.18 11.82A4.5 2 -45 1 0 18.82 18.18A4.5 2 -45 1 0 25.18 11.82Z" fill="#fff" opacity="0.8"/>
      </g>
    </svg>
  );
}

