import { useState, useRef, useEffect } from "react";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Accessible Tabs component adhering to WAI-ARIA authoring practices.
 * - Arrow key navigation (ArrowLeft / ArrowRight / Home / End)
 * - role="tablist", role="tab", aria-selected
 * - Segmented control appearance without candy pill styling
 */
export function Tabs({ tabs, activeTab, onChange, className = "", size = "md" }: TabsProps) {
  const tabListRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const enabledTabs = tabs.filter((t) => !t.disabled);
    const currentIndex = enabledTabs.findIndex((t) => t.id === tabs[index]?.id);

    let nextIndex = -1;
    if (e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % enabledTabs.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + enabledTabs.length) % enabledTabs.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = enabledTabs.length - 1;
    }

    if (nextIndex !== -1 && enabledTabs[nextIndex]) {
      e.preventDefault();
      const nextId = enabledTabs[nextIndex]!.id;
      onChange(nextId);
      // Set focus to the target tab element
      const buttons = tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      const targetButton = Array.from(buttons || []).find((b) => b.getAttribute("data-tab-id") === nextId);
      targetButton?.focus();
    }
  };

  const sizeClasses = {
    sm: "py-1 px-2.5 text-xs min-h-[36px]",
    md: "py-1.5 px-3.5 text-xs min-h-[44px]",
    lg: "py-2 px-4 text-sm min-h-[48px]",
  };

  return (
    <div
      ref={tabListRef}
      role="tablist"
      aria-orientation="horizontal"
      className={`inline-flex items-center gap-1 rounded-xl border border-border/80 bg-secondary/50 p-1 ${className}`}
    >
      {tabs.map((tab, idx) => {
        const isSelected = tab.id === activeTab;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            data-tab-id={tab.id}
            id={`tab-${tab.id}`}
            aria-selected={isSelected}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={isSelected ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              sizeClasses[size]
            } ${
              isSelected
                ? "bg-card text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-card/50"
            } ${tab.disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" />}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className={`font-mono text-[11px] tabular-nums ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                ({tab.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface TabPanelProps {
  id: string;
  activeTab: string;
  children: React.ReactNode;
  className?: string;
}

export function TabPanel({ id, activeTab, children, className = "" }: TabPanelProps) {
  if (activeTab !== id) return null;

  return (
    <div
      role="tabpanel"
      id={`tabpanel-${id}`}
      aria-labelledby={`tab-${id}`}
      tabIndex={0}
      className={`focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary ${className}`}
    >
      {children}
    </div>
  );
}
