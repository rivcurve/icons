/* Adapted from the MIT UIArc Free Theme Switch: https://uiarc.dev/r/theme-switch.json.
 * Preserves the Arc Button, settled-on-hydration animation and icon motion tokens.
 * Rivcurve extends the original binary toggle to three labeled radio choices. */
"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
import { motionTokens } from "../lib/motion-tokens";
import { Icon } from "@/components/icon";
import type { Theme } from "@/components/theme-settings";
import styles from "./theme-switch.module.css";

const choices = [
  { value: "light", label: "Light", icon: "sun", description: "Use light appearance" },
  { value: "dark", label: "Dark", icon: "moon", description: "Use dark appearance" },
  { value: "system", label: "System", icon: "monitor", description: "Follow system appearance" },
] as const;

interface ThemeSwitchProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const iconSpring = {
  ...motionTokens.spring.snappy,
  opacity: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.enter] },
  filter: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.enter] },
} as const;
const iconExit = { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] } as const;
const blur = `blur(${motionTokens.blur.subtle}px)`;

/** The stored preference can reach the theme prop during hydration; don't animate that correction. */
function useSettled() {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setSettled(true)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, []);
  return settled;
}

function ThemeIcon({ choice, checked, reduced, settled }: {
  choice: (typeof choices)[number]; checked: boolean; reduced: boolean; settled: boolean;
}) {
  const angle = choice.value === "light" ? 30 : choice.value === "dark" ? -30 : 0;
  return (
    <span className={styles.iconWrap} aria-hidden="true">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={checked ? "checked" : "rest"}
          className={styles.icon}
          initial={!settled || reduced || !checked ? false : { opacity: 0, scale: .7, rotate: angle, filter: blur }}
          animate={{ opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" }}
          exit={!settled || reduced || checked ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: .7, rotate: angle, filter: blur, transition: iconExit }}
          transition={reduced ? { duration: 0 } : iconSpring}
        >
          <Icon name={choice.icon} size={17} />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function ThemeSwitch({ theme, onThemeChange }: ThemeSwitchProps) {
  const reduced = useReducedMotion() ?? false;
  const settled = useSettled();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function selectWithKeyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = choices.length;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": case "ArrowUp": next = (index - 1 + count) % count; break;
      case "ArrowRight": case "ArrowDown": next = (index + 1) % count; break;
      case "Home": next = 0; break;
      case "End": next = count - 1; break;
      default: return;
    }
    event.preventDefault();
    onThemeChange(choices[next].value);
    buttons.current[next]?.focus();
  }

  return (
    <div className={styles.switcher} data-settled={settled || undefined} role="radiogroup" aria-label="Color theme">
      {choices.map((choice, index) => {
        const checked = theme === choice.value;
        return (
          <Tooltip key={choice.value} content={choice.description} side="bottom">
            <Button
              ref={node => { buttons.current[index] = node; }}
              type="button"
              variant="ghost"
              size="sm"
              className={styles.option}
              role="radio"
              aria-checked={checked}
              aria-label={choice.label}
              data-choice={choice.value}
              tabIndex={checked ? 0 : -1}
              onClick={() => onThemeChange(choice.value)}
              onKeyDown={event => selectWithKeyboard(event, index)}
            >
              <ThemeIcon choice={choice} checked={checked} reduced={reduced} settled={settled} />
            </Button>
          </Tooltip>
        );
      })}
    </div>
  );
}
