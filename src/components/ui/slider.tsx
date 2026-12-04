import * as React from "react";

import { cn } from "@/lib/utils";

interface SliderProps {
  className?: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number[];
  defaultValue?: number[];
  disabled?: boolean;
  "aria-label"?: string;
  onValueChange?: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
}

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      className,
      min = 0,
      max = 100,
      step = 1,
      value,
      defaultValue = [min],
      disabled = false,
      "aria-label": ariaLabel,
      onValueChange,
      onValueCommit,
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const values = value ?? internalValue;
    const activeIndex = React.useRef<number | null>(null);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const composedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const setValues = (nextValues: number[]) => {
      if (value === undefined) setInternalValue(nextValues);
      onValueChange?.(nextValues);
    };

    const getValueAtPointer = (clientX: number) => {
      const bounds = rootRef.current?.getBoundingClientRect();
      if (!bounds || bounds.width === 0) return values[0] ?? min;
      const ratio = Math.min(1, Math.max(0, (clientX - bounds.left) / bounds.width));
      const steppedValue = min + Math.round((ratio * (max - min)) / step) * step;
      return Math.min(max, Math.max(min, steppedValue));
    };

    const updateHandle = (index: number, nextValue: number) => {
      const nextValues = [...values];
      const lowerBound = index === 0 ? min : (values[index - 1] ?? min);
      const upperBound = index === values.length - 1 ? max : (values[index + 1] ?? max);
      nextValues[index] = Math.min(upperBound, Math.max(lowerBound, nextValue));
      setValues(nextValues);
    };

    const startDrag = (index: number) => {
      activeIndex.current = index;
    };

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      const target = event.target;
      const thumb =
        target instanceof HTMLElement ? target.closest<HTMLElement>("[data-slider-index]") : null;
      const index = thumb
        ? Number(thumb.dataset["sliderIndex"])
        : values.reduce(
            (closest, current, currentIndex) =>
              Math.abs(current - getValueAtPointer(event.clientX)) <
              Math.abs((values[closest] ?? min) - getValueAtPointer(event.clientX))
                ? currentIndex
                : closest,
            0,
          );
      startDrag(index);
      if (!thumb) updateHandle(index, getValueAtPointer(event.clientX));
      event.currentTarget.setPointerCapture(event.pointerId);
    };

    const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLButtonElement>) => {
      const currentValue = values[index] ?? min;
      const increments: Record<string, number> = {
        ArrowDown: -step,
        ArrowLeft: -step,
        ArrowUp: step,
        ArrowRight: step,
        PageDown: -step * 10,
        PageUp: step * 10,
        Home: min - currentValue,
        End: max - currentValue,
      };
      const increment = increments[event.key];
      if (increment === undefined || disabled) return;
      event.preventDefault();
      updateHandle(index, currentValue + increment);
    };

    return (
      <div
        ref={composedRef}
        className={cn("relative flex h-6 w-full touch-none select-none items-center", className)}
        onPointerDown={handlePointerDown}
        onPointerMove={(event) => {
          if (activeIndex.current !== null) {
            updateHandle(activeIndex.current, getValueAtPointer(event.clientX));
          }
        }}
        onPointerUp={() => {
          if (activeIndex.current !== null) onValueCommit?.(values);
          activeIndex.current = null;
        }}
        onPointerCancel={() => {
          activeIndex.current = null;
        }}
      >
        <div className="absolute left-0 right-0 h-1.5 rounded-full bg-primary/20" />
        <div
          className="absolute h-1.5 rounded-full bg-primary"
          style={{
            left: `${(((values[0] ?? min) - min) / (max - min)) * 100}%`,
            right: `${100 - (((values[values.length - 1] ?? max) - min) / (max - min)) * 100}%`,
          }}
        />
        {values.map((currentValue, index) => (
          <button
            key={index}
            type="button"
            role="slider"
            aria-label={
              values.length === 2
                ? `${ariaLabel ?? "Value"} ${index === 0 ? "minimum" : "maximum"}`
                : ariaLabel
            }
            aria-valuemin={index === 0 ? min : (values[index - 1] ?? min)}
            aria-valuemax={index === values.length - 1 ? max : (values[index + 1] ?? max)}
            aria-valuenow={currentValue}
            aria-orientation="horizontal"
            data-slider-index={index}
            disabled={disabled}
            onPointerDown={() => startDrag(index)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onKeyUp={(event) => {
              if (
                [
                  "ArrowDown",
                  "ArrowLeft",
                  "ArrowUp",
                  "ArrowRight",
                  "PageDown",
                  "PageUp",
                  "Home",
                  "End",
                ].includes(event.key)
              ) {
                onValueCommit?.(values);
              }
            }}
            className="absolute top-1/2 z-10 block h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            style={{ left: `${(((currentValue ?? min) - min) / (max - min)) * 100}%` }}
          />
        ))}
      </div>
    );
  },
);
Slider.displayName = "Slider";

export { Slider };
