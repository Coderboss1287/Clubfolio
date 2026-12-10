import { cn } from '../../lib/cn'

export interface HandIllustrationProps {
  className?: string
  strokeColor?: string
  paperFill?: string
}

/**
 * Classical copperplate/engraved line-art hand reaching from the left edge toward center.
 * Represents Brands extending campus partnerships.
 */
export function LeftBrandsHand({
  className,
  strokeColor = '#101426',
  paperFill = '#F6F4EF',
}: HandIllustrationProps) {
  return (
    <svg
      viewBox="0 0 520 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('w-full h-auto select-none', className)}
    >
      {/* Curled lower fingers behind palm */}
      <path
        d="M348 122C374 130 396 135 406 140C412 144 408 152 396 151C373 148 348 142 324 137"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M366 106C400 114 429 120 442 125C449 128 446 137 433 136C407 134 380 128 354 122"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M384 90C422 95 458 100 476 105C485 108 483 117 470 117C440 116 408 111 374 106"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Primary forearm, dorsal hand arch, extended index finger, and lower palm heel */}
      <path
        d="M-8 88C68 77 154 75 224 83C248 85 266 75 290 67C322 57 360 59 394 67C427 73 464 75 496 80C507 82 507 93 495 94C458 96 422 94 388 92L346 124C328 139 302 146 270 146C240 146 216 141 186 143C120 147 54 156 -8 160Z"
        fill={paperFill}
      />

      {/* Subtle engraved shadow tone along lower forearm and palm underside */}
      <path
        d="M-8 128C68 124 142 122 206 126C244 128 278 130 314 122L346 124C326 139 300 146 270 146C240 146 216 141 186 143C120 147 54 156 -8 160Z"
        fill={strokeColor}
        fillOpacity="0.06"
      />

      {/* Main outer ink contour (top forearm through index tip) */}
      <path
        d="M-8 88C68 77 154 75 224 83C248 85 266 75 290 67C322 57 360 59 394 67C427 73 464 75 496 80C507 82 507 93 495 94C458 96 422 94 388 92"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower forearm contour cleanly meeting palm heel */}
      <path
        d="M332 135C314 142 294 146 270 146C240 146 216 141 186 143C120 147 54 156 -8 160"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Natural anatomical thumb tucked cleanly along lower palm */}
      <path
        d="M286 118C310 120 338 122 362 121C376 120 388 115 397 112C404 110 407 118 398 124C379 135 352 139 326 136"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Clamped forearm cuff folds (inside contour) */}
      <path
        d="M36 84C34 108 36 135 42 155M52 83C49 107 51 134 57 154"
        stroke={strokeColor}
        strokeWidth="1.05"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />

      {/* Metacarpal tendon and knuckle engraving lines */}
      <path
        d="M242 94C274 86 308 81 344 79M254 105C288 98 322 93 356 91M266 114C294 109 320 107 344 107"
        stroke={strokeColor}
        strokeWidth="0.88"
        strokeOpacity="0.48"
        strokeLinecap="round"
      />
      {/* Joint creases & fingernail */}
      <path
        d="M372 68C374 74 374 80 372 85M428 74C430 78 430 82 428 86M464 78C465 81 465 84 464 87"
        stroke={strokeColor}
        strokeWidth="0.92"
        strokeOpacity="0.52"
        strokeLinecap="round"
      />
      <path
        d="M489 81C495 81 500 83 502 86C498 87 492 87 488 85Z"
        stroke={strokeColor}
        strokeWidth="0.9"
        strokeOpacity="0.62"
        strokeLinejoin="round"
      />
      {/* Fine copperplate forearm contour hatching */}
      <path
        d="M94 131C122 129 154 129 184 132M104 138C134 136 164 136 194 138M226 133C252 136 278 137 304 134"
        stroke={strokeColor}
        strokeWidth="0.82"
        strokeOpacity="0.36"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Classical copperplate/engraved line-art hand reaching from the right edge toward center.
 * Represents College Clubs extending toward connection.
 */
export function RightClubsHand({
  className,
  strokeColor = '#101426',
  paperFill = '#F6F4EF',
}: HandIllustrationProps) {
  return (
    <svg
      viewBox="0 0 520 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('w-full h-auto select-none', className)}
    >
      {/* Curled relaxed fingers behind palm */}
      <path
        d="M174 128C148 134 126 139 115 144C108 148 112 156 125 154C147 151 172 144 198 139"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M152 113C120 120 90 125 78 130C70 134 74 143 88 141C114 138 143 132 168 126"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M134 97C96 102 60 107 43 112C34 115 36 124 50 124C80 122 112 118 144 113"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Primary forearm, resting wrist arch, and extended index finger */}
      <path
        d="M528 100C450 92 366 92 296 98C270 100 250 85 222 75C190 64 154 65 122 73C89 79 56 82 24 87C13 89 13 100 25 101C60 102 94 100 128 98L178 132C198 146 226 153 256 151C288 149 312 143 342 145C406 149 468 160 528 166Z"
        fill={paperFill}
      />

      {/* Subtle engraved shadow tone along lower wrist and forearm */}
      <path
        d="M528 136C454 132 378 129 314 131C276 133 242 135 206 128L178 132C198 146 226 153 256 151C288 149 312 143 342 145C406 149 468 160 528 166Z"
        fill={strokeColor}
        fillOpacity="0.06"
      />

      {/* Main outer ink contour */}
      <path
        d="M528 100C450 92 366 92 296 98C270 100 250 85 222 75C190 64 154 65 122 73C89 79 56 82 24 87C13 89 13 100 25 101C60 102 94 100 128 98"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M192 140C212 148 234 153 256 151C288 149 312 143 342 145C406 149 468 160 528 166"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Natural anatomical thumb resting cleanly along palm */}
      <path
        d="M236 124C212 126 184 127 160 126C146 125 134 121 125 118C118 116 115 124 124 130C143 141 170 144 196 141"
        fill={paperFill}
        stroke={strokeColor}
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Clamped wrist cuff folds (inside forearm contour) */}
      <path
        d="M478 97C480 121 478 144 472 160M462 96C464 120 462 142 457 158"
        stroke={strokeColor}
        strokeWidth="1.05"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />

      {/* Metacarpal tendon and knuckle engraving lines */}
      <path
        d="M276 104C244 95 210 88 174 86M264 115C230 106 196 100 160 99M252 124C224 118 196 115 170 115"
        stroke={strokeColor}
        strokeWidth="0.88"
        strokeOpacity="0.48"
        strokeLinecap="round"
      />
      {/* Joint creases & fingernail */}
      <path
        d="M148 75C145 81 145 87 148 92M92 81C90 85 90 89 92 93M56 85C55 88 55 91 56 94"
        stroke={strokeColor}
        strokeWidth="0.92"
        strokeOpacity="0.52"
        strokeLinecap="round"
      />
      <path
        d="M31 88C25 88 20 90 18 93C22 94 28 94 32 92Z"
        stroke={strokeColor}
        strokeWidth="0.9"
        strokeOpacity="0.62"
        strokeLinejoin="round"
      />
      {/* Fine copperplate forearm contour hatching */}
      <path
        d="M424 138C394 135 362 134 332 136M414 145C384 142 354 141 324 143M292 138C266 141 240 143 212 139"
        stroke={strokeColor}
        strokeWidth="0.82"
        strokeOpacity="0.36"
        strokeLinecap="round"
      />
    </svg>
  )
}
