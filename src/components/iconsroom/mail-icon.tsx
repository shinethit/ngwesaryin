import { useId, type SVGProps } from "react";

// mail — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MailIcon({ size = 32, hue = 225, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-mail ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-mail{overflow:visible}.ki-mail *{transform-box:fill-box;transform-origin:center}.ki-mail [transform]{transform-box:view-box;transform-origin:0 0}.ki-mail .fb{transform-origin:50% 100%;transform:scaleY(0)}.ki-mail .ff{transform-origin:50% 0}.ki-mail .ev{transform-origin:50% 100%}.ki-mail:hover .ev,.ki-mail.ki-on .ev{animation:ki-mail-ev 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-mail:hover .ff,.ki-mail.ki-on .ff{animation:ki-mail-ff 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-mail:hover .fb,.ki-mail.ki-on .fb{animation:ki-mail-fb 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-mail:hover .lt,.ki-mail.ki-on .lt{animation:ki-mail-lt 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-mail-ev{0%,100%{transform:none}8%{transform:scale(1.03,.95)}20%{transform:none}84%{transform:scale(1.03,.96)}92%{transform:none}}@keyframes ki-mail-ff{0%,18%{transform:scaleY(1)}30%,76%{transform:scaleY(0)}88%{transform:scaleY(1.06)}100%{transform:scaleY(1)}}@keyframes ki-mail-fb{0%,28%{transform:scaleY(0)}40%{transform:scaleY(1.08)}48%,68%{transform:scaleY(1)}78%,100%{transform:scaleY(0)}}@keyframes ki-mail-lt{0%,32%{transform:none}50%{transform:translateY(-15px)}60%{transform:translateY(-12px)}70%{transform:translateY(-13px)}80%,100%{transform:none}}@media (prefers-reduced-motion:reduce){.ki-mail *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="ev">
      <path d="M15 19h34a8 8 0 0 1 8 8v20a8 8 0 0 1 -8 8h-34a8 8 0 0 1 -8 -8v-20a8 8 0 0 1 8 -8Z" fill={`url(#pd${uid})`}/>
      <path d="M15 19h34a8 8 0 0 1 8 8v20a8 8 0 0 1 -8 8h-34a8 8 0 0 1 -8 -8v-20a8 8 0 0 1 8 -8Z" fill={`url(#s${uid})`}/>
      <path d="M15 19h34a8 8 0 0 1 8 8v20a8 8 0 0 1 -8 8h-34a8 8 0 0 1 -8 -8v-20a8 8 0 0 1 8 -8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="fb">
      <path d="M12 19h40c1.5 0 2.2-1.8 1-2.8L32 1 11 16.2c-1.2 1-.5 2.8 1 2.8z" fill={`url(#pd${uid})`}/>
      </g>
      <g className="lt">
      <path d="M17 15h30a4 4 0 0 1 4 4v22a4 4 0 0 1 -4 4h-30a4 4 0 0 1 -4 -4v-22a4 4 0 0 1 4 -4Z" fill={`url(#w${uid})`}/>
      <path d="M17 15h30a4 4 0 0 1 4 4v22a4 4 0 0 1 -4 4h-30a4 4 0 0 1 -4 -4v-22a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M17 15h30a4 4 0 0 1 4 4v22a4 4 0 0 1 -4 4h-30a4 4 0 0 1 -4 -4v-22a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19 23h18M19 28h26M19 33h20" style={{ stroke: "oklch(.7 .1 var(--h))" }} strokeWidth="2.4" strokeLinecap="round"/>
      </g>
      <path d="M7 30.5 32 45l25-14.5V47a8 8 0 0 1-8 8H15a8 8 0 0 1-8-8z" fill={`url(#p${uid})`}/>
      <path d="M7 30.5 32 45l25-14.5V47a8 8 0 0 1-8 8H15a8 8 0 0 1-8-8z" fill={`url(#s${uid})`}/>
      <path d="M7 30.5 32 45l25-14.5V47a8 8 0 0 1-8 8H15a8 8 0 0 1-8-8z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="ff">
      <path d="M9.6 21.6C10.7 20 12 19 15 19h34c3 0 4.3 1 5.4 2.6L32 38.5z" fill={`url(#p${uid})`}/>
      <path d="M9.6 21.6C10.7 20 12 19 15 19h34c3 0 4.3 1 5.4 2.6L32 38.5z" fill={`url(#s${uid})`}/>
      <path d="M9.6 21.6C10.7 20 12 19 15 19h34c3 0 4.3 1 5.4 2.6L32 38.5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M9.6 21.6C10.7 20 12 19 15 19h34c3 0 4.3 1 5.4 2.6L32 38.5z" fill={`url(#pd${uid})`} opacity=".35"/>
      <path d="M26.8 35a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0 -10.4 0Z" fill={`url(#b${uid})`}/>
      <path d="M26.8 35a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0 -10.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M26.8 35a5.2 5.2 0 1 0 10.4 0a5.2 5.2 0 1 0 -10.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31.59 32.4A1.6 1 -30 1 0 28.81 34A1.6 1 -30 1 0 31.59 32.4Z" fill="#fff" opacity="0.8"/>
      </g>
      <path d="M15.2 44A1.2 4 0 1 0 12.8 44A1.2 4 0 1 0 15.2 44Z" fill="#fff" opacity="0.5"/>
      </g>
    </svg>
  );
}

