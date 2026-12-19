import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./AccordionGallery.css";

export default function AccordionGallery({
  items,
  defaultIndex = 0,
  accentColor = "#d4c3a0",
  overlayColor = "#183936",
  textColor = "#ffffff",
  height = 350,
  gap = 8,
  radius = 14,
  expandRatio = 0.52,
  duration = 0.6,
  ease = "power3.out",
  parallax = 0.5,
  tilt = 5,
  stagger = 0.06,
  trigger = "hover",
  showLabels = true,
  grayscale = true,
  className = "",
}) {
  const rootRef = useRef(null);
  const panelRefs = useRef([]);
  const mediaRefs = useRef([]);
  const barRefs = useRef([]);
  const textRefs = useRef([]);
  const timelineRef = useRef(null);
  const firstRunRef = useRef(true);
  const mediaSizeRef = useRef(320);
  const count = items.length;
  const [active, setActive] = useState(
    Math.min(Math.max(defaultIndex, 0), Math.max(count - 1, 0)),
  );
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const vertical = false;

  const applyLayout = useCallback(
    (animate) => {
      if (!panelRefs.current.length) return;

      const ratio = Math.min(Math.max(expandRatio, 0.2), 0.9);
      const grow = count > 1 ? (ratio * (count - 1)) / (1 - ratio) : 1;
      const mediaSize = mediaSizeRef.current;
      timelineRef.current?.kill();
      const animationDuration =
        animate && !prefersReducedMotion ? duration : 0;
      const timeline = gsap.timeline();

      panelRefs.current.forEach((panel, index) => {
        if (!panel) return;

        const isActive = index === active;
        const media = mediaRefs.current[index];
        const bar = barRefs.current[index];
        const text = textRefs.current[index];
        const rotation = isActive ? 0 : index < active ? tilt : -tilt;
        const rotationProperty = vertical
          ? { rotateX: -rotation }
          : { rotateY: rotation };

        timeline.to(
          panel,
          {
            flexGrow: isActive ? grow : 1,
            ...rotationProperty,
            duration: animationDuration,
            ease,
          },
          0,
        );

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - index));
          const shift = drift * parallax * mediaSize * 0.06;
          timeline.to(
            media,
            {
              xPercent: -50,
              yPercent: -50,
              x: isActive ? 0 : shift,
              y: 0,
              "--ag-gray": grayscale ? (isActive ? 0 : 1) : 0,
              "--ag-dim": isActive ? 0 : 0.35,
              duration: animationDuration,
              ease,
            },
            0,
          );
        }

        if (showLabels && bar && text) {
          timeline.to(
            [bar, text],
            isActive
              ? {
                  opacity: 1,
                  x: 0,
                  duration: animationDuration,
                  ease,
                  stagger: prefersReducedMotion ? 0 : stagger,
                }
              : {
                  opacity: 0,
                  x: -14,
                  duration: animationDuration * 0.6,
                  ease,
                },
            0,
          );
        }
      });

      timelineRef.current = timeline;
    },
    [
      active,
      count,
      duration,
      ease,
      expandRatio,
      grayscale,
      parallax,
      prefersReducedMotion,
      showLabels,
      stagger,
      tilt,
      vertical,
    ],
  );

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;

    const measure = () => {
      const bounds = element.getBoundingClientRect();
      const available = Math.max(bounds.width - gap * (count - 1), 120);
      mediaSizeRef.current = Math.max(
        140,
        available * Math.min(Math.max(expandRatio, 0.2), 0.9) * 1.22,
      );
      element.style.setProperty("--ag-media-size", `${mediaSizeRef.current}px`);
      applyLayout(!firstRunRef.current);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [applyLayout, count, expandRatio, gap]);

  useEffect(() => {
    applyLayout(!firstRunRef.current);
    firstRunRef.current = false;
  }, [applyLayout]);

  useEffect(
    () => () => timelineRef.current?.kill(),
    [],
  );

  const handleClick = (index, event) => {
    if (index !== active) {
      event.preventDefault();
      setActive(index);
      return;
    }

    if (items[index].onSelect) {
      event.preventDefault();
      items[index].onSelect();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = (index + 1) % count;
      setActive(next);
      panelRefs.current[next]?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const previous = (index - 1 + count) % count;
      setActive(previous);
      panelRefs.current[previous]?.focus();
    }
  };

  const rootStyle = {
    "--ag-accent": accentColor,
    "--ag-overlay": overlayColor,
    "--ag-text": textColor,
    "--ag-gap": `${gap}px`,
    "--ag-radius": `${radius}px`,
    height: `${height}px`,
  };

  if (count === 0) return null;

  return (
    <div
      ref={rootRef}
      className={`accordion-gallery${className ? ` ${className}` : ""}`}
      style={rootStyle}
      role="group"
      aria-label="Preparation activities"
    >
      {items.map((item, index) => {
        const isActive = index === active;
        const Tag = item.link ? "a" : "button";
        const accessibleName = [item.label, item.description]
          .filter(Boolean)
          .join(". ");

        return (
          <Tag
            key={item.label || index}
            ref={(element) => {
              panelRefs.current[index] = element;
            }}
            className={`ag-panel${isActive ? " ag-panel--active" : ""}`}
            style={{ borderRadius: `${radius}px` }}
            href={item.link || undefined}
            type={item.link ? undefined : "button"}
            onClick={(event) => handleClick(index, event)}
            onMouseEnter={() => {
              if (trigger === "hover") setActive(index);
            }}
            onFocus={() => setActive(index)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            aria-label={accessibleName}
            aria-current={item.link && isActive ? "true" : undefined}
            aria-pressed={!item.link ? isActive : undefined}
          >
            <span className="ag-panel__frame">
              <span
                className="ag-panel__media"
                ref={(element) => {
                  mediaRefs.current[index] = element;
                }}
              >
                <img
                  src={item.image}
                  alt={item.alt || item.label || ""}
                  draggable="false"
                  loading={index === active ? "eager" : "lazy"}
                />
              </span>
              <span className="ag-panel__overlay" aria-hidden="true" />
            </span>
            {showLabels && (
              <span className="ag-panel__label" aria-hidden="true">
                <span
                  className="ag-panel__bar"
                  ref={(element) => {
                    barRefs.current[index] = element;
                  }}
                />
                <span
                  className="ag-panel__copy"
                  ref={(element) => {
                    textRefs.current[index] = element;
                  }}
                >
                  <span className="ag-panel__text">{item.label}</span>
                  {item.description && (
                    <span className="ag-panel__description">
                      {item.description}
                    </span>
                  )}
                </span>
              </span>
            )}
          </Tag>
        );
      })}
    </div>
  );
}
