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
  MapPin,
  Music,
  PenTool,
  Rocket,
  Terminal,
  Ticket,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "swiper/css";
import "swiper/css/effect-creative";
import "swiper/css/pagination";
import "swiper/css/autoplay";

import { cn } from "@/lib/utils";
import type { ShowcasePanelItem } from "@/data/showcase";
import {
  ShowcaseLogoBadge,
  type ShowcaseLogoId,
} from "@/components/showcase/ShowcaseLogos";

export type ExpandPanelImage = {
  id?: string;
  src?: string;
  alt: string;
  code: string;
  title?: string;
  location?: string;
  subtitle?: string;
  detail?: string;
  tierOrReach?: string;
  ctaLabel?: string;
  logoId?: ShowcaseLogoId;
  textTone?: "light" | "dark";
  gradientStyle?: string;
  accentColor?: string;
  iconName?: ShowcasePanelItem["iconName"];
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
  "graduation-cap": GraduationCap,
  "building-2": Building2,
} as const;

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
  theme = "dark",
  expandedLayout = false,
  onPanelSelect,
}: {
  images: ExpandPanelImage[];
  className?: string;
  theme?: "dark" | "light";
  expandedLayout?: boolean;
  onPanelSelect?: (item: ExpandPanelImage, index: number) => void;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [viewportTier, setViewportTier] = useState<ViewportTier>(getViewportTier);
  const [hoverCapable, setHoverCapable] = useState<boolean>(detectHoverCapable);
  const lastPointerTypeRef = useRef<string>("mouse");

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
  const isLight = theme === "light";
  const useFlexHorizontal = expandedLayout && !isMobile;

  return (
    <motion.div
      initial={{ opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        duration: 0.3,
        delay: 0.35,
      }}
      onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
      className={cn(
        "relative w-full",
        expandedLayout
          ? "max-w-[min(1260px,90vw)] px-0 sm:px-2"
          : "max-w-6xl px-4 sm:px-5",
        className,
      )}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full"
      >
        <div
          key={isMobile ? "mobile" : "horizontal"}
          onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
          className={cn(
            "flex w-full justify-center",
            isMobile
              ? "flex-col items-center gap-2.5"
              : expandedLayout
                ? "h-[410px] flex-row items-stretch gap-2.5 lg:h-[470px] lg:gap-3 xl:h-[500px]"
                : "flex-row items-center gap-1.5",
          )}
        >
          {images.map((image, index) => {
            const isActive = hoveredIndex === index;
            const isPanelDarkText = isLight || image.textTone === "dark";
            const IconComponent = image.iconName
              ? PANEL_ICONS[image.iconName]
              : null;

            const panelAnimate = isMobile
              ? {
                  width: "100%",
                  height: isActive ? (image.ctaLabel ? "20.5rem" : "17.5rem") : "5rem",
                }
              : isTablet
                ? {
                    width: isActive ? "19rem" : "4.25rem",
                    height: "22rem",
                  }
                : {
                    width: isActive ? "24rem" : "5rem",
                    height: "24rem",
                  };

            const flexHorizontalStyle = useFlexHorizontal
              ? {
                  flexGrow: isActive ? 3.5 : hoveredIndex === null ? 1 : 0.85,
                  flexBasis: 0,
                  minWidth: 0,
                  transition:
                    "flex-grow 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 250ms ease, border-color 250ms ease",
                }
              : undefined;

            return (
              <motion.div
                key={image.title ?? `${image.code}-${index}`}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                aria-label={image.title ? `${image.title} — ${image.subtitle ?? ""}` : image.alt}
                className={cn(
                  "group/panel relative cursor-pointer overflow-hidden border focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-2",
                  expandedLayout ? "rounded-2xl" : "rounded-3xl",
                  useFlexHorizontal && "h-full",
                  isLight
                    ? isActive
                      ? "border-[rgba(0,0,0,0.14)] shadow-[0_14px_34px_rgba(17,17,17,0.10),0_2px_8px_rgba(17,17,17,0.05)]"
                      : "border-[rgba(0,0,0,0.08)] shadow-[0_2px_10px_rgba(17,17,17,0.04),0_8px_24px_rgba(17,17,17,0.05)]"
                    : expandedLayout
                      ? isActive
                        ? "border-black/25 shadow-[0_18px_40px_rgba(16,20,38,0.22),0_4px_12px_rgba(16,20,38,0.12)]"
                        : "border-black/15 shadow-[0_8px_24px_rgba(16,20,38,0.12),0_2px_6px_rgba(16,20,38,0.08)]"
                      : "border-white/15",
                )}
                style={flexHorizontalStyle}
                initial={
                  useFlexHorizontal
                    ? false
                    : isMobile
                      ? { width: "100%", height: "5rem" }
                      : { width: "2.5rem", height: "20rem" }
                }
                animate={useFlexHorizontal ? undefined : panelAnimate}
                transition={useFlexHorizontal ? undefined : { duration: 0.3, ease: "easeInOut" }}
                onPointerDown={(event) => {
                  lastPointerTypeRef.current = event.pointerType;
                }}
                onClick={() => {
                  if (onPanelSelect && (useStrictHover || isActive)) {
                    onPanelSelect(image, index);
                    return;
                  }
                  if (useStrictHover) {
                    setHoveredIndex(index);
                    return;
                  }
                  setHoveredIndex((prev) => (prev === index ? null : index));
                }}
                onMouseEnter={useStrictHover ? () => setHoveredIndex(index) : undefined}
                onMouseLeave={useStrictHover ? () => setHoveredIndex(null) : undefined}
                onFocus={() => {
                  if (lastPointerTypeRef.current === "touch") return;
                  setHoveredIndex(index);
                }}
                onBlur={() => {
                  lastPointerTypeRef.current = "mouse";
                  setHoveredIndex(null);
                }}
                onKeyDown={(event) => {
                  lastPointerTypeRef.current = "keyboard";
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    if (onPanelSelect && isActive) {
                      onPanelSelect(image, index);
                      return;
                    }
                    setHoveredIndex((prev) => (prev === index ? null : index));
                  }
                }}
              >
                {/* Cover visual: verified image URL OR bespoke editorial gradient + SVG geometry */}
                {image.src ? (
                  <img
                    src={image.src}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                    alt={image.alt}
                  />
                ) : (
                  <div
                    className="relative size-full select-none"
                    style={{
                      background:
                        image.gradientStyle ??
                        (isLight
                          ? "linear-gradient(160deg, #FFFFFF 0%, #F4F2EC 100%)"
                          : "linear-gradient(155deg, #2B2D42 0%, #3D405B 100%)"),
                    }}
                  >
                    {/* Collapsed cover label — smoothly fades out to opacity: 0 when expanded */}
                    <motion.div
                      initial={false}
                      animate={{ opacity: isActive ? 0 : 1 }}
                      transition={{
                        duration: isActive ? 0.12 : 0.2,
                        delay: isActive ? 0 : 0.08,
                      }}
                      aria-hidden={isActive}
                      className={cn(
                        "relative z-10 flex size-full p-4",
                        isActive && "pointer-events-none",
                        isMobile
                          ? "flex-row items-center justify-between"
                          : "flex-col items-center justify-between py-6",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        {IconComponent && (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white/95 text-[#111111] shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
                            <IconComponent
                              className="h-4 w-4 text-[#111111]"
                              aria-hidden="true"
                            />
                          </span>
                        )}
                        {isMobile && image.title && (
                          <div className="min-w-0 text-left">
                            <p
                              className={cn(
                                "truncate font-sf-display text-base font-bold tracking-[-0.015em]",
                                isPanelDarkText ? "text-[#141414]" : "text-[#FFFFFF]",
                              )}
                            >
                              {image.title}
                            </p>
                            {image.subtitle && (
                              <p
                                className={cn(
                                  "truncate text-xs",
                                  isPanelDarkText ? "text-[#141414]/75" : "text-white/85",
                                )}
                              >
                                {image.subtitle}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {!isMobile && image.title && (
                        <span
                          className={cn(
                            "font-mono text-xs font-semibold uppercase tracking-[0.16em]",
                            isPanelDarkText
                              ? "text-[#141414]"
                              : "text-[#FFFFFF] drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]",
                          )}
                          style={{
                            writingMode: "vertical-rl",
                            transform: "rotate(180deg)",
                          }}
                        >
                          {image.title}
                        </span>
                      )}

                      <span
                        className={cn(
                          "cf-tabular-code font-sf-rounded text-xs font-bold tracking-wider",
                          isPanelDarkText ? "text-[#141414]/85" : "text-white/95",
                        )}
                      >
                        {image.code}
                      </span>
                    </motion.div>
                  </div>
                )}

                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.2, delay: 0.08 } }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="absolute inset-0 z-20 flex h-full w-full flex-col justify-between p-5 sm:p-7"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex shrink-0 items-center gap-2.5">
                          {image.logoId ? (
                            <ShowcaseLogoBadge logoId={image.logoId} />
                          ) : (
                            IconComponent && (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white/95 text-[#111111] shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
                                <IconComponent
                                  className="h-4 w-4 text-[#111111]"
                                  aria-hidden="true"
                                />
                              </span>
                            )
                          )}
                          <span
                            className={cn(
                              "whitespace-nowrap font-sf-rounded text-xs font-bold tabular-nums tracking-wider",
                              isPanelDarkText ? "text-[#141414]/85" : "text-white/90",
                            )}
                          >
                            {image.code}
                          </span>
                        </div>

                        {image.tierOrReach && (
                          <span
                            className={cn(
                              "cf-tabular-code rounded-full border px-3 py-1 text-right font-sf-rounded text-xs font-bold uppercase leading-snug tracking-[0.08em]",
                              isPanelDarkText
                                ? "border-[#141414]/20 bg-white/85 text-[#141414] shadow-[0_1px_3px_rgba(17,17,17,0.06)]"
                                : "border-white/30 bg-black/20 text-[#FFFFFF]",
                            )}
                          >
                            {image.tierOrReach}
                          </span>
                        )}
                      </div>

                      {image.title ? (
                        <div className="text-left">
                          {image.location && (
                            <span
                              className={cn(
                                "mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sf-rounded text-xs font-semibold uppercase tracking-[0.08em]",
                                isPanelDarkText
                                  ? "border-[#141414]/20 bg-white/80 text-[#141414]"
                                  : "border-white/30 bg-black/20 text-[#FFFFFF]",
                              )}
                            >
                              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>{image.location}</span>
                            </span>
                          )}
                          {image.subtitle && (
                            <p
                              className={cn(
                                "font-sf-rounded text-xs uppercase tracking-[0.08em]",
                                isPanelDarkText
                                  ? "font-bold text-[#141414]/85"
                                  : "font-semibold text-white/90",
                              )}
                            >
                              {image.subtitle}
                            </p>
                          )}
                          <h3
                            className={cn(
                              "mt-1 font-sf-display text-2xl font-bold leading-tight tracking-[-0.015em]",
                              expandedLayout && "lg:text-4xl",
                              isPanelDarkText ? "text-[#141414]" : "text-[#FFFFFF]",
                            )}
                          >
                            {image.title}
                          </h3>
                          {image.detail && (
                            <p
                              className={cn(
                                "mt-2.5 line-clamp-3 text-xs leading-relaxed sm:text-sm sm:leading-relaxed",
                                isPanelDarkText ? "text-[#141414]/90" : "text-white/95",
                              )}
                            >
                              {image.detail}
                            </p>
                          )}
                          {image.ctaLabel && (
                            <div className="mt-4">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-2 rounded-full px-4 py-2 font-sf-rounded text-xs font-bold shadow-sm transition-colors",
                                  isPanelDarkText
                                    ? "bg-[#141414] text-[#FFFFFF] group-hover/panel:bg-[#2A2A2A]"
                                    : "bg-[#FFFFFF] text-[#111111] group-hover/panel:bg-[#FAF9F6]",
                                )}
                              >
                                <span>{image.ctaLabel}</span>
                                <ArrowRight
                                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover/panel:translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex w-full justify-end">
                          <p
                            className={cn(
                              "text-left text-xs",
                              isPanelDarkText ? "text-[#141414]/65" : "text-white/75",
                            )}
                          >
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
