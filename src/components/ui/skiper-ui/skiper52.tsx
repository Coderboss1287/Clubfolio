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
  budgetMetric?: string;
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
      alt: "Panel 01",
      code: "#01",
    },
    {
      src: "/images/x.com/32.jpeg",
      alt: "Panel 02",
      code: "#02",
    },
    {
      src: "/images/x.com/20.jpeg",
      alt: "Panel 03",
      code: "#03",
    },
    {
      src: "/images/x.com/21.jpeg",
      alt: "Panel 04",
      code: "#04",
    },
    {
      src: "/images/x.com/19.jpeg",
      alt: "Panel 05",
      code: "#05",
    },
    {
      src: "/images/x.com/1.jpeg",
      alt: "Panel 06",
      code: "#06",
    },
  ];

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-[#FFFFFF]">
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
      initial={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        duration: 0.25,
        delay: 0.1,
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
          isMobile ? "flex-col gap-3" : "flex-row gap-3",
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
                height: isActive
                  ? image.ctaLabel
                    ? "21.5rem"
                    : "18.5rem"
                  : "4.75rem",
                flexGrow: 0,
              }
            : {
                flexGrow: isActive ? 3.5 : 1,
                height: isTablet ? "23rem" : "25.5rem",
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
              className={cn(
                "relative cursor-pointer overflow-hidden rounded-lg border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2",
                isActive
                  ? "border-[#2563EB] bg-[#FFFFFF]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1]",
              )}
              initial={
                isMobile
                  ? { width: "100%", height: "4.75rem" }
                  : { flexGrow: 1, height: isTablet ? "23rem" : "25.5rem" }
              }
              animate={panelAnimate}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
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
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                ) {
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
              {image.src ? (
                <img
                  src={image.src}
                  className="size-full object-cover"
                  alt={image.alt}
                />
              ) : (
                <div className="relative size-full select-none">
                  {/* Collapsed cover label — cleanly fades out (opacity-0) on expand */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 0 : 1 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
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
                        <IconComponent
                          className="h-4 w-4 shrink-0 text-[#475569]"
                          aria-hidden="true"
                        />
                      )}
                      {isMobile && image.title && (
                        <div className="min-w-0 text-left">
                          <p className="truncate font-sf-display text-base font-bold tracking-[-0.015em] text-[#0F172A]">
                            {image.title}
                          </p>
                          {image.subtitle && (
                            <p className="truncate text-xs text-[#475569]">
                              {image.subtitle}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {!isMobile && image.title && (
                      <span
                        className="font-sf-display text-xs font-bold tracking-[0.04em] text-[#0F172A]"
                        style={{
                          writingMode: "vertical-rl",
                          transform: "rotate(180deg)",
                        }}
                      >
                        {image.title}
                      </span>
                    )}

                    <span className="font-sf-rounded text-xs font-bold tabular-nums tracking-wider text-[#475569]">
                      {image.code}
                    </span>
                  </motion.div>
                </div>
              )}

              {/* Expanded Card Content */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, delay: 0.05 }}
                    className="absolute inset-0 z-20 flex h-full w-full flex-col justify-between bg-[#FFFFFF] p-5 sm:p-6"
                  >
                    {/* Top Row: Official Logo/Crest (or Icon) + Tabular Index & Reach */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                      <div className="flex items-center gap-2.5">
                        {officialLogo ? (
                          officialLogo
                        ) : (
                          IconComponent && (
                            <IconComponent
                              className="h-4 w-4 shrink-0 text-[#0F172A]"
                              aria-hidden="true"
                            />
                          )
                        )}
                        <span className="whitespace-nowrap font-sf-rounded text-xs font-bold tabular-nums text-[#475569]">
                          {image.code}
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-1 text-right">
                        {image.tierOrReach && (
                          <span className="font-sf-rounded text-[11px] font-bold tabular-nums text-[#0F172A]">
                            {image.tierOrReach}
                          </span>
                        )}
                        {image.budgetMetric && (
                          <span className="font-sf-rounded text-[11px] font-semibold tabular-nums text-[#475569]">
                            {image.budgetMetric}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row: Heading, Subtitle, Details, and optional Cobalt CTA */}
                    {image.title ? (
                      <div className="min-w-0 text-left">
                        {image.subtitle && (
                          <p className="font-sf-rounded text-[11px] font-semibold uppercase tracking-[0.05em] text-[#2563EB]">
                            {image.subtitle}
                          </p>
                        )}
                        <h3 className="mt-1 font-sf-display text-2xl font-bold leading-tight tracking-[-0.025em] text-[#0F172A] sm:text-3xl">
                          {image.title}
                        </h3>
                        {image.detail && (
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#475569]">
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
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 font-sf-rounded text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] cursor-pointer sm:text-sm"
                            >
                              <span>{image.ctaLabel}</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 text-white"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex w-full justify-end">
                        <p className="text-left font-mono text-xs tabular-nums text-[#475569]">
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
 */
