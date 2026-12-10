"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Code2,
  Cpu,
  FileText,
  Flame,
  GraduationCap,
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

import {
  BrandOfficialLogo,
  CollegeCrestLogo,
} from "@/components/showcase/ShowcaseLogos";
import type { ShowcasePanelItem } from "@/data/showcase";
import { cn } from "@/lib/utils";

export type ExpandPanelImage = {
  id?: string;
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
  logoType?: ShowcasePanelItem["logoType"];
  ctaLabel?: string;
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
  building: Building2,
  "graduation-cap": GraduationCap,
} as const;

const Skiper52 = () => {
  const images: ExpandPanelImage[] = [
    {
      src: "/images/x.com/13.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 01",
    },
    {
      src: "/images/x.com/32.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 02",
    },
    {
      src: "/images/x.com/20.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 03",
    },
    {
      src: "/images/x.com/21.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 04",
    },
    {
      src: "/images/x.com/19.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 05",
    },
    {
      src: "/images/x.com/1.jpeg",
      alt: "Illustrations by my fav AarzooAly",
      code: "# 06",
    },
  ];

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-[#FAF9F6]">
      <HoverExpand_001 className="" images={images} />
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
  onPanelAction,
}: {
  images: ExpandPanelImage[];
  className?: string;
  onPanelAction?: (item: ExpandPanelImage) => void;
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
      initial={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        duration: 0.3,
        delay: 0.15,
      }}
      onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
      className={cn(
        "relative mx-auto w-full max-w-[1200px] lg:w-[85vw] lg:max-w-[1200px]",
        className,
      )}
    >
      <div
        onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
        className={cn(
          "flex w-full items-stretch justify-center",
          isMobile ? "flex-col gap-3" : "flex-row gap-2.5 sm:gap-3",
        )}
      >
        {images.map((image, index) => {
          const isActive = hoveredIndex === index;
          const IconComponent = image.iconName
            ? PANEL_ICONS[image.iconName]
            : null;

          const officialLogo =
            image.id && image.logoType === "brand" ? (
              <BrandOfficialLogo id={image.id} />
            ) : image.id && image.logoType === "college" ? (
              <CollegeCrestLogo id={image.id} />
            ) : null;

          const panelAnimate = isMobile
            ? {
                width: "100%",
                height: isActive ? (image.ctaLabel ? "21.5rem" : "18.5rem") : "4.75rem",
                flexGrow: 0,
              }
            : {
                flexGrow: isActive ? 3.5 : 1,
                height: isTablet ? "24rem" : "26.5rem",
              };

          return (
            <motion.div
              key={image.id ?? image.title ?? `${image.code}-${index}`}
              role="group"
              tabIndex={0}
              aria-expanded={isActive}
              aria-label={
                image.title
                  ? `${image.title} — ${image.subtitle ?? ""}`
                  : image.alt
              }
              style={isMobile ? undefined : { flexBasis: 0, minWidth: 0 }}
              className="relative cursor-pointer overflow-hidden rounded-3xl border border-black/10 shadow-[0_8px_24px_rgba(16,20,38,0.08)] focus-visible:outline-2 focus-visible:outline-[#14213D] focus-visible:outline-offset-2"
              initial={
                isMobile
                  ? { width: "100%", height: "4.75rem" }
                  : { flexGrow: 1, height: isTablet ? "24rem" : "26.5rem" }
              }
              animate={panelAnimate}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              onClick={
                useStrictHover
                  ? undefined
                  : () =>
                      setHoveredIndex((prev) => (prev === index ? null : index))
              }
              onMouseEnter={
                useStrictHover ? () => setHoveredIndex(index) : undefined
              }
              onMouseLeave={
                useStrictHover ? () => setHoveredIndex(null) : undefined
              }
              onFocus={() => setHoveredIndex(index)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setHoveredIndex(null);
                }
              }}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setHoveredIndex((prev) => (prev === index ? null : index));
                }
              }}
            >
              {/* Clean multi-tone vibrant panel surface (no line-art/circle overlays) */}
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
                      "linear-gradient(160deg, #3D405B 0%, #2B2D42 100%)",
                  }}
                >
                  {/* Collapsed cover label — fades cleanly to opacity 0 on expand so it never overlaps */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 0 : 1 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    aria-hidden={isActive}
                    className={cn(
                      "pointer-events-none relative z-10 flex size-full p-4",
                      isMobile
                        ? "flex-row items-center justify-between"
                        : "flex-col items-center justify-between py-6",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {IconComponent && (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white shadow-sm backdrop-blur-[2px]">
                          <IconComponent
                            className="h-4 w-4 text-white"
                            aria-hidden="true"
                          />
                        </span>
                      )}
                      {isMobile && image.title && (
                        <div className="min-w-0 text-left">
                          <p className="truncate font-serif text-xl text-white">
                            {image.title}
                          </p>
                          {image.subtitle && (
                            <p className="truncate text-xs text-white/80">
                              {image.subtitle}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {!isMobile && image.title && (
                      <span
                        className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-white/95"
                        style={{
                          writingMode: "vertical-rl",
                          transform: "rotate(180deg)",
                        }}
                      >
                        {image.title}
                      </span>
                    )}

                    <span className="font-mono text-xs font-medium tracking-wider text-white/85">
                      {image.code}
                    </span>
                  </motion.div>
                </div>
              )}

              {/* Subtle bottom readability scrim only — keeps vibrant colors clean */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pointer-events-none absolute inset-0 h-full w-full bg-gradient-to-t from-black/35 via-black/5 to-transparent"
                  />
                )}
              </AnimatePresence>

              {/* Expanded Card Content */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, delay: 0.06 }}
                    className="absolute inset-0 z-20 flex h-full w-full flex-col justify-between p-5 sm:p-6"
                  >
                    {/* Top Row: Official Logo/Crest (or Icon) + Code + Reach Badge */}
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        {officialLogo ? (
                          officialLogo
                        ) : (
                          IconComponent && (
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/15 text-white">
                              <IconComponent
                                className="h-4 w-4 text-white"
                                aria-hidden="true"
                              />
                            </span>
                          )
                        )}
                        <span className="whitespace-nowrap font-mono text-xs font-medium tracking-wider text-white/90">
                          {image.code}
                        </span>
                      </div>

                      {image.tierOrReach && (
                        <span className="rounded-lg border border-white/30 bg-black/20 px-2.5 py-1 text-right font-mono text-[10px] font-medium uppercase leading-snug tracking-[0.1em] text-white backdrop-blur-[2px]">
                          {image.tierOrReach}
                        </span>
                      )}
                    </div>

                    {/* Bottom Row: Heading, Subtitle, Details, and optional CTA */}
                    {image.title ? (
                      <div className="min-w-0 text-left">
                        {image.subtitle && (
                          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-white/90 drop-shadow-xs">
                            {image.subtitle}
                          </p>
                        )}
                        <h3 className="mt-1 font-serif text-2xl leading-tight text-white drop-shadow-xs sm:text-3xl">
                          {image.title}
                        </h3>
                        {image.detail && (
                          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-white/95 drop-shadow-xs sm:text-sm">
                            {image.detail}
                          </p>
                        )}

                        {image.ctaLabel && onPanelAction && (
                          <div className="mt-4">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                onPanelAction(image);
                              }}
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#14213D] shadow-[0_6px_18px_rgba(16,20,38,0.22)] transition-all duration-200 hover:bg-[#F4EDE0] hover:shadow-[0_8px_22px_rgba(16,20,38,0.28)] cursor-pointer sm:text-sm"
                            >
                              <span>{image.ctaLabel}</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 text-[#FF6B5B]"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex w-full justify-end">
                        <p className="text-left text-xs text-white/75">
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
