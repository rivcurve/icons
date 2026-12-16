/* Adapted from the MIT UIArc Free Theme Switch: https://uiarc.dev/r/theme-switch.json.
 * Retains Arc controls and the three-choice accessible Theme Switch integration.
 * ThemeSwitcher owns preference and persistence; these controls have no local theme or motion state. */
"use client";

import { useRef, type KeyboardEvent } from "react";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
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

export function ThemeSwitch({ theme, onThemeChange }: ThemeSwitchProps) {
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
    <div className={styles.switcher} role="radiogroup" aria-label="Color theme">
      {choices.map((choice, index) => {
        const checked = theme === choice.value;
        return (
          <Tooltip key={choice.value} content={choice.description} side="bottom">
            <Button
              ref={node => { buttons.current[index] = node; }}
              type="button"
              variant="ghost"
              className={styles.option}
              role="radio"
              aria-checked={checked}
              aria-label={choice.label}
              data-choice={choice.value}
              tabIndex={checked ? 0 : -1}
              onClick={() => onThemeChange(choice.value)}
              onKeyDown={event => selectWithKeyboard(event, index)}
            >
              <Icon name={choice.icon} size={17} />
            </Button>
          </Tooltip>
        );
      })}
    </div>
  );
}
