import { ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import type { AdminCategory } from '../types';
import { megaMenuContent, type MegaMenuCategory, type MegaMenuItem } from '../data/megaMenuContent';

type ElementRef = { current: HTMLDivElement | null };

type CategoryMegaMenuProps = {
  open: boolean;
  onClose: () => void;
  desktopAnchorRef: ElementRef;
  menuContainerRef: ElementRef;
};

type NavigationEntry = {
  key: string;
  label: string;
  children: NavigationEntry[];
};

type NavigationRoot = {
  key: string;
  label: string;
  badge?: MegaMenuCategory['badge'];
  rows: NavigationEntry[][];
  accessoryRows: NavigationEntry[][];
};

type OpenPanel = {
  item: NavigationEntry;
  key: string;
  left: number;
  top: number;
};

const badgeClasses: Record<NonNullable<MegaMenuCategory['badge']>['tone'], string> = {
  sale: 'bg-[#ed1c24] text-white',
  popular: 'bg-[#10b95b] text-white',
  offer: 'bg-[#79b900] text-white',
};

function normalizedName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function visibleCategoryTree(categories: AdminCategory[], parentName = ''): AdminCategory[] {
  const parentKey = normalizedName(parentName);
  return [...categories]
    .filter((category) =>
      category.enabled &&
      category.name.trim() &&
      normalizedName(category.name) !== parentKey,
    )
    .sort((first, second) => first.order - second.order)
    .map((category) => ({
      ...category,
      children: visibleCategoryTree(category.children ?? [], category.name),
    }));
}

function findCategory(categories: AdminCategory[], name: string): AdminCategory | undefined {
  for (const category of categories) {
    if (normalizedName(category.name) === normalizedName(name)) return category;
    const childMatch = findCategory(category.children ?? [], name);
    if (childMatch) return childMatch;
  }
  return undefined;
}

function categoryEntry(category: AdminCategory, path: string): NavigationEntry {
  const key = `${path}/${category.id}`;
  return {
    key,
    label: category.name,
    children: (category.children ?? []).map((child) => categoryEntry(child, key)),
  };
}

function menuEntry(
  item: MegaMenuItem,
  path: string,
  index: number,
  categories: AdminCategory[],
): NavigationEntry {
  const key = `${path}/${index}-${normalizedName(item.label)}`;
  const explicitChildren = (item.children ?? []).filter((child) => child.label.trim());
  const categoryChildren = explicitChildren.length
    ? []
    : findCategory(categories, item.label)?.children ?? [];
  return {
    key,
    label: item.label,
    children: explicitChildren.length
      ? explicitChildren.map((child, childIndex) =>
          menuEntry(child, key, childIndex, categories),
        )
      : categoryChildren.map((child) => categoryEntry(child, key)),
  };
}

function chunkRows(items: NavigationEntry[], size: number): NavigationEntry[][] {
  const rows: NavigationEntry[][] = [];
  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }
  return rows;
}

function getDesktopPosition(anchor: HTMLDivElement | null) {
  const rect = anchor?.getBoundingClientRect();
  if (!rect) return null;

  const menuWidth = Math.min(280, window.innerWidth - 16);
  return {
    left: Math.max(8, Math.min(rect.left - 16, window.innerWidth - menuWidth - 8)),
    top: rect.bottom,
  };
}

function buildNavigationRoots(
  menu: MegaMenuCategory[],
  categories: AdminCategory[],
): NavigationRoot[] {
  const roots = menu
    .filter((category) => category.label.trim())
    .map((category, index) => {
      const key = `menu-${index}-${normalizedName(category.label)}`;
      const rows = category.rows
        .map((row, rowIndex) =>
          row
            .filter((item) => item.label.trim())
            .map((item, itemIndex) =>
              menuEntry(item, `${key}/row-${rowIndex}`, itemIndex, categories),
            ),
        )
        .filter((row) => row.length > 0);
      const accessoryRows = (category.accessoryRows ?? [])
        .map((row, rowIndex) =>
          row
            .filter((item) => item.label.trim())
            .map((item, itemIndex) =>
              menuEntry(item, `${key}/accessories-${rowIndex}`, itemIndex, categories),
            ),
        )
        .filter((row) => row.length > 0);
      const matchingCategory = categories.find(
        (node) => normalizedName(node.name) === normalizedName(category.label),
      );
      const fallbackRows = matchingCategory?.children?.length
        ? chunkRows(
            matchingCategory.children.map((child) => categoryEntry(child, key)),
            3,
          )
        : [];

      return {
        key,
        label: category.label,
        badge: category.badge,
        rows: rows.length ? rows : fallbackRows,
        accessoryRows,
      };
    });

  if (roots.length) return roots;

  return categories.map((category) => {
    const key = `category-${category.id}`;
    const children = (category.children ?? []).map((child) => categoryEntry(child, key));
    return {
      key,
      label: category.name,
      rows: chunkRows(children, 3),
      accessoryRows: [],
    };
  });
}

function rootEntries(root: NavigationRoot) {
  return [...root.rows.flat(), ...root.accessoryRows.flat()];
}

function CategoryLink({
  label,
  onSelect,
  onFocus,
  className,
}: {
  label: string;
  onSelect: () => void;
  onFocus?: (element: HTMLButtonElement) => void;
  className: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onFocus={(event) => onFocus?.(event.currentTarget)}
      className={className}
    >
      {label}
    </button>
  );
}

export function CategoryMegaMenu({
  open,
  onClose,
  desktopAnchorRef,
  menuContainerRef,
}: CategoryMegaMenuProps) {
  const { navigate, categoryContent, menuContent, publicDataReady, apiError } = useStore();
  const categories = useMemo(() => visibleCategoryTree(categoryContent), [categoryContent]);
  const fallbackMenu = menuContent.length === 0 && apiError ? megaMenuContent : menuContent;
  const roots = useMemo(
    () => buildNavigationRoots(fallbackMenu, categories),
    [fallbackMenu, categories],
  );
  const [activeRootKey, setActiveRootKey] = useState<string | null>(null);
  const [openPath, setOpenPath] = useState<OpenPanel[]>([]);
  const [expandedMobileItems, setExpandedMobileItems] = useState<Set<string>>(() => new Set());
  const [desktopPosition, setDesktopPosition] = useState({ left: 0, top: 0 });

  useEffect(() => {
    setActiveRootKey(null);
    setOpenPath([]);
    setExpandedMobileItems(new Set());
  }, [open, roots]);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      if (!window.matchMedia('(min-width: 1280px)').matches) return;
      const position = getDesktopPosition(desktopAnchorRef.current);
      if (position) setDesktopPosition(position);
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, desktopAnchorRef]);

  if (!open) return null;

  const desktopMode = window.matchMedia('(min-width: 1280px)').matches;
  const position = getDesktopPosition(desktopAnchorRef.current) ?? desktopPosition;
  const activeRoot = roots.find((root) => root.key === activeRootKey);
  const emptyMessage = !publicDataReady
    ? 'Loading categories…'
    : apiError
      ? 'Categories could not be loaded.'
      : 'No categories available.';
  const rootWidth = Math.min(280, window.innerWidth - 16);
  const maxPanelHeight = Math.max(
    120,
    Math.min(620, window.innerHeight - position.top - 8),
  );
  const availableRight = window.innerWidth - position.left - rootWidth - 8;
  const submenuOpensRight = availableRight >= 320;
  const submenuWidth = Math.min(
    990,
    Math.max(280, submenuOpensRight ? availableRight : position.left - 16),
  );
  const submenuLeft = submenuOpensRight
    ? position.left + rootWidth
    : Math.max(8, position.left - submenuWidth);

  const navigateToCategory = (label: string) => {
    navigate({ area: 'storefront', page: 'catalog', category: label });
    onClose();
  };

  const selectRoot = (root: NavigationRoot) => {
    if (!root.rows.length && !root.accessoryRows.length) {
      setActiveRootKey(null);
      setOpenPath([]);
      return;
    }
    setActiveRootKey(root.key);
    setOpenPath([]);
  };

  const openNestedPanel = (
    item: NavigationEntry,
    depth: number,
    parentKey: string,
    element: HTMLElement,
  ) => {
    if (!item.children.length) {
      setOpenPath((path) => path.slice(0, depth));
      return;
    }

    const rect = element.getBoundingClientRect();
    const panelWidth = Math.min(320, window.innerWidth - 16);
    const panelHeight = Math.min(item.children.length * 48 + 16, window.innerHeight * 0.7, 560);
    const opensRight = rect.right + panelWidth <= window.innerWidth - 8;
    const left = opensRight
      ? rect.right
      : Math.max(8, rect.left - panelWidth);
    const top = Math.max(8, Math.min(rect.top, window.innerHeight - panelHeight - 8));
    const key = `${parentKey}/${item.key}`;

    setOpenPath((path) => [
      ...path.slice(0, depth),
      { item, key, left, top },
    ]);
  };

  const toggleMobileItem = (key: string) => {
    setExpandedMobileItems((items) => {
      const next = new Set(items);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const renderNestedEntry = (
    item: NavigationEntry,
    depth: number,
    parentKey: string,
    gridItem = false,
  ) => {
    const key = `${parentKey}/${item.key}`;
    const expanded = openPath[depth]?.key === key;
    return (
      <li key={key} className={gridItem ? 'min-w-0' : 'border-b border-[#e7e7e7] last:border-0'}>
        <div
          className={`flex min-h-[48px] items-center gap-2 transition-colors ${
            expanded ? 'bg-[#f1f1f1]' : 'hover:bg-[#f7f7f7]'
          }`}
          onMouseEnter={(event) =>
            openNestedPanel(item, depth, parentKey, event.currentTarget)
          }
        >
          <CategoryLink
            label={item.label}
            onSelect={() => navigateToCategory(item.label)}
            onFocus={(element) =>
              openNestedPanel(item, depth, parentKey, element)
            }
            className={`min-w-0 flex-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4a83b6] ${
              gridItem
                ? 'px-5 py-3 text-[15px] font-semibold text-[#2e2e2e] hover:text-[#4383b8]'
                : 'px-4 py-3 text-[14px] font-medium text-[#343434] hover:text-[#4383b8]'
            }`}
          />
          {item.children.length ? (
            <button
              type="button"
              aria-label={`Open ${item.label} submenu`}
              aria-expanded={expanded}
              onClick={(event) => {
                event.stopPropagation();
                openNestedPanel(item, depth, parentKey, event.currentTarget.parentElement ?? event.currentTarget);
              }}
              className="flex h-10 w-9 shrink-0 items-center justify-center text-[#343434] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4a83b6]"
            >
              <ChevronRight
                size={16}
                className={`transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
      </li>
    );
  };

  const renderMobileEntry = (
    item: NavigationEntry,
    parentKey: string,
    depth: number,
  ) => {
    const key = `${parentKey}/${item.key}`;
    const expanded = expandedMobileItems.has(key);
    return (
      <li key={key} className={depth === 0 ? 'border-b border-[#e5e5e5] last:border-0' : ''}>
        <div className={`flex min-h-[48px] items-center gap-2 ${depth > 0 ? 'pl-4' : ''}`}>
          <CategoryLink
            label={item.label}
            onSelect={() => navigateToCategory(item.label)}
            className={`min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4a83b6] ${
              depth === 0
                ? 'px-5 py-3 text-[16px] font-medium uppercase text-[#252525]'
                : 'px-2 py-3 text-[15px] text-[#444]'
            }`}
          />
          {item.children.length ? (
            <button
              type="button"
              aria-label={`${expanded ? 'Collapse' : 'Expand'} ${item.label}`}
              aria-expanded={expanded}
              onClick={() => toggleMobileItem(key)}
              className="rounded p-3 text-[#555] hover:bg-[#f3f3f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4a83b6]"
            >
              <ChevronRight
                size={17}
                className={`transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
        {item.children.length ? (
          <div
            aria-hidden={!expanded}
            inert={!expanded}
            className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out ${
              expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <ul className="min-h-0 overflow-hidden pl-2">
              {item.children.map((child) => renderMobileEntry(child, key, depth + 1))}
            </ul>
          </div>
        ) : null}
      </li>
    );
  };

  const renderRootRow = (root: NavigationRoot) => {
    const expanded = activeRootKey === root.key;
    const hasSubmenu = root.rows.length > 0 || root.accessoryRows.length > 0;
    return (
      <li key={root.key} className="border-b border-[#d8d8d8] last:border-0">
        <div
          className={`flex min-h-[48px] items-center gap-1 transition-colors ${
            expanded ? 'bg-[#d9d9d9]' : 'bg-white hover:bg-[#f5f5f5]'
          }`}
          onMouseEnter={() => selectRoot(root)}
        >
          <CategoryLink
            label={root.label}
            onSelect={() => navigateToCategory(root.label)}
            onFocus={() => selectRoot(root)}
            className="min-w-0 flex-1 px-5 py-3 text-left text-[13px] font-medium uppercase text-[#272727] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4a83b6]"
          />
          {root.badge ? (
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-4 ${badgeClasses[root.badge.tone]}`}>
              {root.badge.label}
            </span>
          ) : null}
          {hasSubmenu ? (
            <button
              type="button"
              aria-label={`Open ${root.label} submenu`}
              aria-expanded={expanded}
              onClick={() => selectRoot(root)}
              className="flex h-12 w-10 shrink-0 items-center justify-center text-[#262626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4a83b6]"
            >
              <ChevronRight
                size={16}
                className={`transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
      </li>
    );
  };

  const activeRows = activeRoot?.rows ?? [];
  const activeAccessoryRows = activeRoot?.accessoryRows ?? [];
  const mobileEntries = roots.map((root) => ({
    key: root.key,
    label: root.label,
    children: rootEntries(root),
  }));

  return (
    <>
      {desktopMode ? (
        <div
          ref={menuContainerRef}
          className="fixed inset-x-0 bottom-0 z-[60] bg-black/45"
          style={{ top: position.top }}
        >
          <button
            type="button"
            aria-label="Close categories"
            onClick={onClose}
            className="absolute inset-0 cursor-default"
          />

          <nav
            aria-label="Product categories"
            className="fixed z-[70] overflow-y-auto border border-[#e7e7e7] bg-white"
            style={{
              left: position.left,
              top: position.top,
              width: rootWidth,
              maxHeight: maxPanelHeight,
            }}
          >
            <ul>
              {roots.length
                ? roots.map(renderRootRow)
                : <li className="px-5 py-4 text-sm text-[#596273]">{emptyMessage}</li>}
            </ul>
          </nav>

          {activeRoot ? (
            <section
              aria-label={`${activeRoot.label} submenu`}
              className="fixed z-[70] overflow-y-auto rounded-l-md border border-[#e7e7e7] bg-white shadow-sm"
              style={{
                left: submenuLeft,
                top: position.top,
                width: submenuWidth,
                maxHeight: maxPanelHeight,
              }}
            >
              <div className="p-2">
                <ul className="space-y-1">
                  {activeRows.map((row, rowIndex) => (
                    <li key={`${activeRoot.key}-row-${rowIndex}`}>
                      <ul className="grid grid-cols-3">
                        {row.map((item) =>
                          renderNestedEntry(item, 0, activeRoot.key, true),
                        )}
                      </ul>
                    </li>
                  ))}
                </ul>
                {activeAccessoryRows.length ? (
                  <ul className="mt-2 border-t border-[#e8e8e8] pt-2">
                    {activeAccessoryRows.map((row, rowIndex) => (
                      <li key={`${activeRoot.key}-accessories-${rowIndex}`}>
                        <ul className="grid grid-cols-3">
                          {row.map((item) =>
                            renderNestedEntry(item, 0, `${activeRoot.key}-accessories`, true),
                          )}
                        </ul>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ) : null}

          {openPath.map((panel, depth) => (
            <section
              key={panel.key}
              aria-label={`${panel.item.label} submenu`}
              className="fixed z-[80] max-h-[min(70vh,560px)] w-[320px] overflow-y-auto border border-[#e7e7e7] bg-white shadow-md"
              style={{ left: panel.left, top: panel.top }}
            >
              <ul>
                {panel.item.children.map((item) =>
                  renderNestedEntry(item, depth + 1, panel.key),
                )}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div ref={menuContainerRef} className="fixed inset-0 z-[60] bg-black/45">
          <button
            type="button"
            aria-label="Close categories"
            onClick={onClose}
            className="absolute inset-0 cursor-default"
          />
          <nav
            aria-label="Product categories"
            className="absolute bottom-0 left-0 top-0 z-10 w-[min(82vw,420px)] overflow-y-auto border-r border-[#dedede] bg-white shadow-xl mega-menu-enter"
          >
            <div className="flex h-16 items-center justify-between border-b border-[#e8e8e8] px-5">
              <span className="font-semibold text-[#252525]">Categories</span>
              <button
                type="button"
                aria-label="Close categories"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#333] hover:bg-slate-100"
              >
                <X size={24} aria-hidden="true" />
              </button>
            </div>
            <ul>
              {mobileEntries.length
                ? mobileEntries.map((entry) => renderMobileEntry(entry, 'mobile', 0))
                : !publicDataReady
                  ? (
                    <li
                      role="status"
                      aria-label="Loading categories"
                      className="space-y-3 px-5 py-5"
                    >
                      {Array.from({ length: 9 }, (_, index) => (
                        <div
                          key={index}
                          className="h-10 animate-pulse rounded-sm bg-[#eeeeee]"
                        />
                      ))}
                    </li>
                  )
                  : <li className="px-5 py-4 text-sm text-[#596273]">{emptyMessage}</li>}
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
