import type { SVGProps } from "react";

type SpeakingIconProps = SVGProps<SVGSVGElement> & {
  muted?: boolean;
};

/** Speaking profile with transparent eye and mouth cutouts. */
export function SpeakingIcon({ muted = false, ...props }: SpeakingIconProps) {
  return (
    <svg
      viewBox="96 80 368 368"
      fill="currentColor"
      aria-hidden="true"
      data-muted={muted}
      focusable="false"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M132 90C121 90 108 94 108 113V384C108 401 116 409 133 409H207C241 409 268 383 268 349V306C268 296 275 290 284 289C301 287 313 276 313 259C313 251 310 244 305 238L285 216C283 213 282 209 281 204C271 138 212 89 145 89C140 89 136 89 132 90Z
           M218 209A20 20 0 1 0 178 209A20 20 0 1 0 218 209Z
           M190 326L216 320C228 317 238 327 238 339C238 350 229 358 218 357L192 355C184 354 178 349 178 341C178 334 183 328 190 326Z"
      />
      <circle className="speaking-eyelid" cx="198" cy="209" r="20" />
      <g fill="none" stroke="currentColor" strokeWidth="30" strokeLinecap="round">
        <path className="speaking-wave speaking-wave-1" d="M354 284C382 312 382 354 354 382" />
        <path className="speaking-wave speaking-wave-2" d="M397 241C447 292 447 372 397 423" />
        <path className="speaking-mute" d="M354 294L421 371M421 294L354 371" />
      </g>
    </svg>
  );
}
