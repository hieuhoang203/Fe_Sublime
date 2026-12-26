"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown, Check } from "lucide-react";

interface CustomSelectOption {
  value: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  error?: boolean;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  className,
  error,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [focusedIndex, setFocusedIndex] = React.useState(-1);
  const selectRef = React.useRef<HTMLDivElement>(null);
  const optionRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  const selectedOption = options.find((option) => option.value === value);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    if (isOpen && focusedIndex >= 0) {
      optionRefs.current[focusedIndex]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [focusedIndex, isOpen]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return;

    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        if (isOpen && focusedIndex >= 0) {
          onChange(options[focusedIndex].value);
          setIsOpen(false);
          setFocusedIndex(-1);
        } else {
          setIsOpen(true);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setFocusedIndex(-1);
        break;
      case "ArrowDown":
        event.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          setFocusedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        if (isOpen) {
          setFocusedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
        }
        break;
    }
  };

  const handleOptionClick = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setFocusedIndex(-1);
  };

  return (
    <div ref={selectRef} className={cn("relative", className)}>
      {/* Select Trigger */}
      <div
        className={cn(
          "h-11 w-full px-3.5 rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 text-sm text-white cursor-pointer flex items-center justify-between gap-2 transition-colors duration-150 focus:outline-none focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760]",
          isOpen && "border-[#1ed760] ring-1 ring-[#1ed760]",
          error && "border-[#f15e6c] focus:border-[#f15e6c] focus:ring-[#f15e6c]",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        tabIndex={disabled ? -1 : 0}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <div className="flex items-center gap-2 min-w-0">
          {selectedOption?.icon && (
            <selectedOption.icon className="h-4 w-4 text-[#b3b3b3] shrink-0" />
          )}
          <span
            className={cn(
              "truncate",
              !selectedOption && "text-[#a7a7a7]"
            )}
          >
            {selectedOption?.label || placeholder}
          </span>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-[#b3b3b3] shrink-0 transition-transform duration-200",
            isOpen && "rotate-180 text-white"
          )}
        />
      </div>

      {/* Dropdown Options */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1.5 py-1 bg-[#242424] border border-white/10 rounded-lg shadow-2xl max-h-60 overflow-auto">
          {options.map((option, index) => {
            const IconComponent = option.icon;
            const isSelected = option.value === value;
            const isFocused = index === focusedIndex;

            return (
              <div
                key={option.value}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                className={cn(
                  "flex items-center gap-2.5 px-3.5 py-2.5 text-sm cursor-pointer transition-colors duration-150",
                  isSelected && "bg-[#1ed760]/15 text-[#1ed760] font-semibold",
                  !isSelected && isFocused && "bg-white/10 text-white",
                  !isSelected &&
                    !isFocused &&
                    "text-[#e5e5e5] hover:bg-white/10 hover:text-white"
                )}
                onClick={() => handleOptionClick(option.value)}
                onMouseEnter={() => setFocusedIndex(index)}
                role="option"
                aria-selected={isSelected}
              >
                {IconComponent && (
                  <IconComponent className="h-4 w-4 flex-shrink-0" />
                )}
                <span className="flex-1 truncate">{option.label}</span>
                {isSelected && <Check className="h-4 w-4 flex-shrink-0 text-[#1ed760]" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
