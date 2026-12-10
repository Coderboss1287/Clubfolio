"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Code2,
  Cpu,
  FileText,
  Flame,
  Headphones,
  Music,
  PenTool,
  Rocket,
  Terminal,
  Ticket,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import "swiper/css";
import "swiper/css/effect-creative";
import "swiper/css/pagination";
import "swiper/css/autoplay";

import { cn } from "@/lib/utils";
import type { ShowcasePanelItem } from "@/data/showcase";

export type ExpandPanelImage = {
  src?: string;
  alt: string;
  code: string;
  title?: string;
  subtitle?: string;
  detail?: string;
  tierOrReach?: string;
  gradientStyle?: string;
  accentColor?: string;
  iconName?: ShowcasePanelItem["iconName"];
  patternVariant?: ShowcasePanelItem["patternVariant"];
};

const PANEL_ICONS = {
  zap: Zap,
  "file-text": FileText,
  music: Music,
  flame: Flame,
  code: Code2,
  headphones: Headphones,
  terminal: Terminal,
  ticket: Ticket,
  rocket: Rocket,
  "pen-tool": PenTool,
  trophy: Trophy,
  cpu: Cpu,
} as const;

function PanelGeometricPattern({
  variant = "arcs",
  accentColor = "#7565F5",
}: {
  variant?: ShowcasePanelItem["patternVariant"];
  accentColor?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 384"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
      preserveAspectRatio="xMidYMid slice"
    >
      {variant === "arcs" && (
        <>
          <circle cx="240" cy="96" r="110" stroke={accentColor} strokeWidth="1" strokeOpacity="0.45" />
          <circle cx="240" cy="96" r="165" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.16" />
          <path d="M24 300C96 220 212 220 296 300" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.22" />
        </>
      )}
      {variant === "grid" && (
        <>
          <path d="M0 96H320M0 192H320M0 288H320M80 0V384M160 0V384M240 0V384" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.12" />
          <rect x="80" y="96" width="80" height="96" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.45" />
        </>
      )}
      {variant === "waves" && (
        <>
          <path d="M-20 140C50 90 130 190 210 140C260 110 300 130 340 150" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.5" />
          <path d="M-20 185C50 135 130 235 210 185C260 155 300 175 340 195" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.22" />
          <path d="M-20 230C50 180 130 280 210 230C260 200 300 220 340 240" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.15" />
        </>
      )}
      {variant === "diagonal" && (
        <>
          <path d="M-40 320L240 40M40 384L320 104M120 384L360 144" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.18" />
          <path d="M10 270L210 70" stroke={accentColor} strokeWidth="1.4" strokeOpacity="0.5" />
        </>
      )}
      {variant === "nodes" && (
        <>
          <path d="M56 84L160 148L252 92M160 148L140 258L244 294" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.24" />
          <circle cx="56" cy="84" r="5" fill={accentColor} fillOpacity="0.7" />
          <circle cx="160" cy="148" r="6" stroke={accentColor} strokeWidth="1.5" />
          <circle cx="252" cy="92" r="4" fill="#F6F4EF" fillOpacity="0.5" />
          <circle cx="140" cy="258" r="4" fill="#F6F4EF" fillOpacity="0.45" />
        </>
      )}
      {variant === "rings" && (
        <>
          <circle cx="160" cy="170" r="58" stroke={accentColor} strokeWidth="1.3" strokeOpacity="0.55" />
          <circle cx="160" cy="170" r="98" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.2" strokeDasharray="4 6" />
          <circle cx="160" cy="170" r="142" stroke="#F6F4EF" strokeWidth="1" strokeOpacity="0.12" />
        </>
      )}
    </svg>
  );
}

const Skiper52 = () => {
  const images = [
    {
      src: "/images/x.com/13.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/32.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/20.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/21.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/19.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/1.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/2.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/3.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
    {
      src: "/images/x.com/4.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 23",
    },
  ];

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-[#f5f4f3]">
      <HoverExpand_001 className="" images={images} />{" "}
    </div>
  );
};

export { Skiper52 };

type ViewportTier = "mobile" | "tablet" | "desktop";

function getViewportTier(): ViewportTier {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 768) return "mobile";
  if (window.innerWidth < 1024) return "tablet";
  return "desktop";
}

function detectHoverCapable(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

const HoverExpand_001 = ({
  images,
  className,
}: {
  images: ExpandPanelImage[];
  className?: string;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [viewportTier, setViewportTier] = useState<ViewportTier>(getViewportTier);
  const [hoverCapable, setHoverCapable] = useState<boolean>(detectHoverCapable);

  useEffect(() => {
    const updateEnvironment = () => {
      setViewportTier(getViewportTier());
      setHoverCapable(detectHoverCapable());
    };
    updateEnvironment();
    window.addEventListener("resize", updateEnvironment);
    return () => window.removeEventListener("resize", updateEnvironment);
  }, []);

  const isMobile = viewportTier === "mobile";
  const isTablet = viewportTier === "tablet";
  const useStrictHover = hoverCapable && !isMobile;

  return (
    <motion.div
      initial={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        duration: 0.3,
        delay: 0.5,
      }}
      onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
      className={cn("relative w-full max-w-6xl px-4 sm:px-5", className)}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full"
      >
        <div
          onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
          className={cn(
            "flex w-full items-center justify-center",
            isMobile ? "flex-col gap-2.5" : "flex-row gap-1.5",
          )}
        >
          {images.map((image, index) => {
            const isActive = hoveredIndex === index;
            const IconComponent = image.iconName
              ? PANEL_ICONS[image.iconName]
              : null;

            const panelAnimate = isMobile
              ? {
                  width: "100%",
                  height: isActive ? "17rem" : "4.75rem",
                }
              : isTablet
                ? {
                    width: isActive ? "19rem" : "4.25rem",
                    height: isActive ? "22rem" : "22rem",
                  }
                : {
                    width: isActive ? "24rem" : "5rem",
                    height: isActive ? "24rem" : "24rem",
                  };

            return (
              <motion.div
                key={image.title ?? `${image.code}-${index}`}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                aria-label={image.title ? `${image.title} — ${image.subtitle ?? ""}` : image.alt}
                className="relative cursor-pointer overflow-hidden rounded-3xl border border-white/15 focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-2"
                initial={
                  isMobile
                    ? { width: "100%", height: "4.75rem" }
                    : { width: "2.5rem", height: "20rem" }
                }
                animate={panelAnimate}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                onClick={
                  useStrictHover
                    ? undefined
                    : () => setHoveredIndex((prev) => (prev === index ? null : index))
                }
                onMouseEnter={useStrictHover ? () => setHoveredIndex(index) : undefined}
                onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
                onFocus={() => setHoveredIndex(index)}
                onBlur={() => setHoveredIndex(null)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setHoveredIndex((prev) => (prev === index ? null : index));
                  }
                }}
              >
                {/* Cover visual: verified image URL OR bespoke editorial gradient + SVG geometry */}
                {image.src ? (
                  <img
                    src={image.src}
                    className="size-full object-cover"
                    alt={image.alt}
                  />
                ) : (
                  <div
                    className="relative size-full select-none"
                    style={{
                      background:
                        image.gradientStyle ??
                        "linear-gradient(155deg, #101426 0%, #202231 100%)",
                    }}
                  >
                    <PanelGeometricPattern
                      variant={image.patternVariant}
                      accentColor={image.accentColor}
                    />

                    {/* Collapsed cover label (always legible before expanding) */}
                    {!isActive && (
                      <div
                        className={cn(
                          "relative z-10 flex size-full p-4",
                          isMobile
                            ? "flex-row items-center justify-between"
                            : "flex-col items-center justify-between py-5",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          {IconComponent && (
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-black/25 text-[#F6F4EF]"
                              style={{
                                borderColor: image.accentColor
                                  ? `${image.accentColor}55`
                                  : undefined,
                              }}
                            >
                              <IconComponent
                                className="h-4 w-4"
                                style={{ color: image.accentColor ?? "#F6F4EF" }}
                                aria-hidden="true"
                              />
                            </span>
                          )}
                          {isMobile && image.title && (
                            <div className="min-w-0 text-left">
                              <p className="truncate font-serif text-xl text-[#F6F4EF]">
                                {image.title}
                              </p>
                              {image.subtitle && (
                                <p className="truncate text-xs text-white/65">
                                  {image.subtitle}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {!isMobile && image.title && (
                          <span
                            className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/75"
                            style={{
                              writingMode: "vertical-rl",
                              transform: "rotate(180deg)",
                            }}
                          >
                            {image.title}
                          </span>
                        )}

                        <span className="font-mono text-[11px] tracking-wider text-white/60">
                          {image.code}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-0 h-full w-full bg-gradient-to-t from-black/75 via-black/30 to-transparent"
                    />
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex h-full w-full flex-col justify-between p-5 sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex shrink-0 items-center gap-2.5">
                          {IconComponent && (
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-black/35"
                              style={{
                                borderColor: image.accentColor
                                  ? `${image.accentColor}66`
                                  : "rgba(255,255,255,0.2)",
                              }}
                            >
                              <IconComponent
                                className="h-4 w-4"
                                style={{ color: image.accentColor ?? "#F6F4EF" }}
                                aria-hidden="true"
                              />
                            </span>
                          )}
                          <span className="whitespace-nowrap font-mono text-xs tracking-wider text-white/75">
                            {image.code}
                          </span>
                        </div>

                        {image.tierOrReach && (
                          <span
                            className="rounded-md border px-2.5 py-1 text-right font-mono text-[10px] uppercase leading-snug tracking-[0.11em] text-[#F6F4EF]"
                            style={{
                              borderColor: image.accentColor
                                ? `${image.accentColor}70`
                                : "rgba(255,255,255,0.25)",
                              backgroundColor: "rgba(16, 20, 38, 0.55)",
                            }}
                          >
                            {image.tierOrReach}
                          </span>
                        )}
                      </div>

                      {image.title ? (
                        <div className="text-left">
                          {image.subtitle && (
                            <p
                              className="font-mono text-[11px] uppercase tracking-[0.12em]"
                              style={{ color: image.accentColor ?? "#F2B84B" }}
                            >
                              {image.subtitle}
                            </p>
                          )}
                          <h3 className="mt-1 font-serif text-2xl leading-tight text-[#F6F4EF] sm:text-3xl">
                            {image.title}
                          </h3>
                          {image.detail && (
                            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-white/80 sm:text-sm">
                              {image.detail}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex w-full justify-end">
                          <p className="text-left text-xs text-white/50">
                            {image.code}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};

export { HoverExpand_001 };

/**
 * Skiper 52 HoverExpand_001 — React + Framer Motion
 * Illustrations by AarzooAly - https://x.com/AarzooAly
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Feedback and contributions are welcome.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.me
 * Twitter: https://x.com/gxuri__
 */
