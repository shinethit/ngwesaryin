import { useId, type SVGProps } from "react";

// calendar-day — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CalendarDayIcon({ size = 32, hue = 12, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-calendar-day ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-calendar-day{overflow:visible}.ki-calendar-day *{transform-box:fill-box;transform-origin:center}.ki-calendar-day [transform]{transform-box:view-box;transform-origin:0 0}.ki-calendar-day .cal{transform-origin:50% 100%}.ki-calendar-day .p1{transform-origin:50% 0}.ki-calendar-day .bk{transform-origin:50% 100%;opacity:0}.ki-calendar-day .n8{transform-origin:50% 50%}.ki-calendar-day:hover .cal,.ki-calendar-day.ki-on .cal{animation:ki-calendar-day-cal 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-calendar-day:hover .p1,.ki-calendar-day.ki-on .p1{animation:ki-calendar-day-p1 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-calendar-day:hover .bk,.ki-calendar-day.ki-on .bk{animation:ki-calendar-day-bk 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-calendar-day:hover .n8,.ki-calendar-day.ki-on .n8{animation:ki-calendar-day-n8 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-calendar-day:hover .sh,.ki-calendar-day.ki-on .sh{animation:ki-calendar-day-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-calendar-day-cal{0%,100%{transform:none}10%{transform:scale(1.03,.95)}24%{transform:scale(.99,1.02)}36%{transform:none}48%{transform:translateY(-2px)}60%{transform:scale(1.02,.98)}72%{transform:none}}@keyframes ki-calendar-day-p1{0%,100%{transform:none;opacity:1}12%{transform:scaleY(1.03) skewX(-2deg)}34%,70%{transform:scaleY(0)}88%{transform:scaleY(1.035) skewX(.8deg)}95%{transform:scaleY(.99)}}@keyframes ki-calendar-day-bk{0%,34%{opacity:0;transform:scaleY(0)}35%{opacity:1;transform:scaleY(.1)}46%{opacity:1;transform:scaleY(1.05)}56%{opacity:1;transform:scaleY(.9)}70%{opacity:0;transform:translateY(-3px) scaleY(.3)}100%{opacity:0;transform:scaleY(0)}}@keyframes ki-calendar-day-n8{0%,34%,100%{transform:none}48%{transform:scale(1.18)}60%{transform:scale(.94)}72%{transform:scale(1.03)}84%{transform:none}}@keyframes ki-calendar-day-shd{0%,100%{transform:none}10%{transform:scaleX(1.06)}48%{transform:scaleX(.94)}60%{transform:scaleX(1.04)}}@media (prefers-reduced-motion:reduce){.ki-calendar-day *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`pd${uid}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#e9e2d3"/>
      <stop offset="1" stopColor="#c9bfab"/>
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
      <ellipse cx="33.5" cy="59" rx="23" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="12.4" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="cal">
      <g className="p2">
      <path d="M9 26h46v24a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z" fill={`url(#p${uid})`}/>
      <path d="M9 26h46v24a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z" fill={`url(#s${uid})`}/>
      <path d="M9 26h46v24a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="n8">
      <path d="M27.6 37.4a4.4 4.2 0 1 0 8.8 0a4.4 4.2 0 1 0 -8.8 0ZM26.8 46.2a5.2 4.6 0 1 0 10.4 0a5.2 4.6 0 1 0 -10.4 0Z" style={{ stroke: "oklch(.36 .04 var(--h))" }} strokeWidth="3.8"/>
      </g>
      </g>
      <g className="p1">
      <path d="M9 26h46v24a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z" fill={`url(#p${uid})`}/>
      <path d="M9 26h46v24a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z" fill={`url(#s${uid})`}/>
      <path d="M9 26h46v24a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25 33h14l-8 17.5" style={{ stroke: "oklch(.36 .04 var(--h))" }} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M15 31A1 3.5 0 1 0 13 31A1 3.5 0 1 0 15 31Z" fill="#fff" opacity="0.5"/>
      </g>
      <path d="M16 12h32a7 7 0 0 1 7 7v8H9v-8a7 7 0 0 1 7-7z" fill={`url(#b${uid})`}/>
      <path d="M16 12h32a7 7 0 0 1 7 7v8H9v-8a7 7 0 0 1 7-7z" fill={`url(#s${uid})`}/>
      <path d="M16 12h32a7 7 0 0 1 7 7v8H9v-8a7 7 0 0 1 7-7z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27.7 18.6h8.6a1.7 1.7 0 0 1 1.7 1.7v0a1.7 1.7 0 0 1 -1.7 1.7h-8.6a1.7 1.7 0 0 1 -1.7 -1.7v0a1.7 1.7 0 0 1 1.7 -1.7Z" fill="#fff" opacity=".75"/>
      <path d="M17.67 14.52A3.5 1.1 -25 1 0 11.33 17.48A3.5 1.1 -25 1 0 17.67 14.52Z" fill="#fff" opacity="0.8"/>
      <g className="bk">
      <path d="M9 27h46l-1.6-8H10.6z" fill={`url(#pd${uid})`}/>
      <path d="M9 27h46l-1.6-8H10.6z" fill={`url(#s${uid})`}/>
      <path d="M9 27h46l-1.6-8H10.6z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M19.3 15.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0ZM40.3 15.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill="#2b2c31"/>
      <path d="M21.5 5.5h0a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#mr${uid})`}/>
      <path d="M21.5 5.5h0a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M21.5 5.5h0a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42.5 5.5h0a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#mr${uid})`}/>
      <path d="M42.5 5.5h0a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M42.5 5.5h0a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

