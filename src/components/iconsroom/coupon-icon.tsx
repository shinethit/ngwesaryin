import { useId, type SVGProps } from "react";

// coupon — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CouponIcon({ size = 32, hue = 347, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-coupon ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-coupon{overflow:visible}.ki-coupon *{transform-box:fill-box;transform-origin:center}.ki-coupon [transform]{transform-box:view-box;transform-origin:0 0}.ki-coupon .ticket{transform-box:view-box;transform-origin:18px 31px}.ki-coupon:hover .ticket,.ki-coupon.ki-on .ticket{animation:ki-coupon-ticket 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-coupon-ticket{0%,100%{transform:none}12%{transform:rotate(1.8deg)}36%{transform:rotate(-12deg)}54%{transform:rotate(-8.16deg)}74%{transform:rotate(1.44deg)}88%{transform:rotate(-0.48deg)}}@media (prefers-reduced-motion:reduce){.ki-coupon *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="ticket">
      <path d="M10 14h44q3 0 3 3v9c-9 0-9 12 0 12v9q0 3-3 3H10q-3 0-3-3v-9c9 0 9-12 0-12v-9q0-3 3-3Z" fill={`url(#b${uid})`}/>
      <path d="M10 14h44q3 0 3 3v9c-9 0-9 12 0 12v9q0 3-3 3H10q-3 0-3-3v-9c9 0 9-12 0-12v-9q0-3 3-3Z" fill={`url(#s${uid})`}/>
      <path d="M10 14h44q3 0 3 3v9c-9 0-9 12 0 12v9q0 3-3 3H10q-3 0-3-3v-9c9 0 9-12 0-12v-9q0-3 3-3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23 41l15-19" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M20.7 25a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z" fill={`url(#w${uid})`}/>
      <path d="M20.7 25a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M20.7 25a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M34.7 38a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z" fill={`url(#w${uid})`}/>
      <path d="M34.7 38a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M34.7 38a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M46 18v4m0 6v4m0 6v4" fill="none" stroke="#fff9" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

