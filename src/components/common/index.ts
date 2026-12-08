/**
 * CANONICAL REUSABLE COMPONENT LIBRARY
 *
 * Implements typed, accessible, mobile-first design architecture:
 * 1. Navigation
 * 2. Search
 * 3. FilterPanel
 * 4. FilterChip
 * 5. SortMenu
 * 6. GameCard
 * 7. CharacterCard
 * 8. WeaponCard
 * 9. BossCard
 * 10. GuideCard
 * 11. EntityTable
 * 12. Pagination
 * 13. Breadcrumb
 * 14. Tabs
 * 15. Drawer
 * 16. Modal
 * 17. AgeGate
 * 18. ContentModeSelector
 * 19. Calculator
 * 20. ResultPanel
 * 21. ComparePanel
 */

export { Navigation, type NavItem, type NavigationProps } from "./navigation";
export { SearchBox as Search, type SearchBoxProps } from "./search-box";
export { FilterPanel, type FilterPanelProps } from "./filter-panel";
export { FilterChip, type FilterChipProps } from "./filter-chip";
export { SortMenu, type SortMenuProps, type SortOption } from "./sort-menu";
export { GameCard, type GameCardProps } from "./game-card";
export { EntityTable, type EntityTableProps, type ColumnDef } from "./entity-table";
export { Pagination, type PaginationState } from "./pagination";
export { Breadcrumb, type BreadcrumbProps, type BreadcrumbItem } from "./breadcrumb";
export { Tabs, TabPanel, type TabsProps, type TabPanelProps, type TabItem } from "./tabs";
export { Drawer, type DrawerProps } from "./drawer";
export { Modal, type ModalProps } from "./modal";
export { AgeGate, type AgeGateProps } from "./age-gate";
export { ContentModeSelector, type ContentModeSelectorProps } from "./content-mode-selector";
export { Calculator, type CalculatorProps, type CalculatorParam } from "./calculator";
export { ResultPanel, type ResultPanelProps, type MetricItem, type FactorItem } from "./result-panel";
export { ComparePanel, type ComparePanelProps, type CompareAttribute, type CompareEntityHeader } from "./compare-panel";
export { ExportModal, type ExportModalProps } from "./export-modal";
export { LegalAttributionCard, type LegalAttributionCardProps } from "./legal-attribution-card";
