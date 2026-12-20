export type BotforgeToolTab = "permissions" | "embed";

export function getNextBotforgeTab(
  current: BotforgeToolTab,
  key: string,
): BotforgeToolTab | null {
  switch (key) {
    case "Home":
      return "permissions";
    case "End":
      return "embed";
    case "ArrowRight":
      return current === "permissions" ? "embed" : "permissions";
    case "ArrowLeft":
      return current === "embed" ? "permissions" : "embed";
    default:
      return null;
  }
}
