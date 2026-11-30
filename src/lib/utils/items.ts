import type { ItemWithComputed } from "../types/item";

export type ItemSortKey = "name" | "days_owned" | "price" | "daily_cost";
export type ItemSortDir = "asc" | "desc";

export const ITEM_CATEGORY_LABELS: Record<string, string> = {
    衣物: "WEAR",
    鞋子: "SHOES",
    配饰: "GEAR",
    电子产品: "TECH",
    生活电器: "HOME",
    手办: "FIGS",
    家具: "DECO",
    实体书: "BOOKS",
    专辑: "DISC",
};

export function getItemCategoryLabel(name: string): string {
    return ITEM_CATEGORY_LABELS[name] ?? name;
}

export function formatMoney(n: number): string {
    if (n >= 100) return Math.round(n).toLocaleString("en-US");
    if (n >= 10) return n.toFixed(1);
    return n.toFixed(2);
}

export function getItemPillContent(
    item: ItemWithComputed,
    sortKey: ItemSortKey,
): { main: string; unit: string } | null {
    if (sortKey === "name") return null;
    if (sortKey === "days_owned") {
        if (item.days_owned === null || item.days_owned === undefined) {
            return { main: "D", unit: "—" };
        }
        return { main: "D", unit: String(item.days_owned) };
    }
    if (sortKey === "price") {
        if (item.price === null || item.price === undefined) {
            return { main: "￥", unit: "—" };
        }
        return { main: "￥", unit: formatMoney(item.price) };
    }
    if (sortKey === "daily_cost") {
        if (item.daily_cost === null || item.daily_cost === undefined) {
            return { main: "￥", unit: "—" };
        }
        return { main: "￥", unit: formatMoney(item.daily_cost) };
    }
    return null;
}

export function nextItemSort(
    currentKey: ItemSortKey,
    currentDir: ItemSortDir,
    clickedKey: ItemSortKey,
): { sortKey: ItemSortKey; sortDir: ItemSortDir } {
    if (currentKey === clickedKey) {
        return {
            sortKey: currentKey,
            sortDir: currentDir === "asc" ? "desc" : "asc",
        };
    }
    return { sortKey: clickedKey, sortDir: "asc" };
}

export function filterAndSortItems(
    items: readonly ItemWithComputed[],
    filterCategory: string | null,
    sortKey: ItemSortKey,
    sortDir: ItemSortDir,
): ItemWithComputed[] {
    const filtered = filterCategory
        ? items.filter((item) => item.category === filterCategory)
        : items;
    const dir = sortDir === "asc" ? 1 : -1;
    const nullsLast = (v: number | null) =>
        v === null || v === undefined ? Number.POSITIVE_INFINITY : v;

    return [...filtered].sort((a, b) => {
        if (sortKey === "name") {
            return dir * a.name.localeCompare(b.name, "zh-CN");
        }
        if (sortKey === "days_owned") {
            return dir * (nullsLast(a.days_owned) - nullsLast(b.days_owned));
        }
        if (sortKey === "price") {
            return dir * (nullsLast(a.price) - nullsLast(b.price));
        }
        if (sortKey === "daily_cost") {
            return dir * (nullsLast(a.daily_cost) - nullsLast(b.daily_cost));
        }
        return 0;
    });
}

export function itemHash(s: string): number {
    let h = 0;
    for (let i = 0; i < s.length; i++) {
        h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    return ((h >>> 0) % 10000) / 10000;
}

export function getItemWidthPercent(item: ItemWithComputed): number {
    const nameLen = Math.min(item.name.length, 20);
    const base = 49 + (nameLen / 20) * 2;
    const jitter = (itemHash(item.id) - 0.5) * 2;
    return Math.max(48, Math.min(52, base + jitter));
}

export function getItemClipPath(item: ItemWithComputed): string {
    const h1 = itemHash(item.id + "_rt");
    const h2 = itemHash(item.id + "_rb");
    const h3 = itemHash(item.id + "_rs");
    const h4 = itemHash(item.id + "_rx");
    const leftInset = 10 + h3 * 4;
    const rtY = h1 * 10;
    const rbY = 90 + h2 * 10;
    const slant = 1 + h4 * 2;
    const topPulled = h4 > 0.5;
    const rtX = topPulled ? 100 - slant : 100;
    const rbX = topPulled ? 100 : 100 - slant;
    return `polygon(0% ${leftInset.toFixed(1)}%, ${rtX.toFixed(1)}% ${rtY.toFixed(1)}%, ${rbX.toFixed(1)}% ${rbY.toFixed(1)}%, 0% ${(100 - leftInset).toFixed(1)}%)`;
}

export function formatItemExtraValue(val: unknown): string {
    if (val === null || val === undefined) return "—";
    if (typeof val === "string") return val;
    if (typeof val === "number") return String(val);
    if (typeof val === "boolean") return val ? "是" : "否";
    if (Array.isArray(val)) return val.join(", ");
    return JSON.stringify(val);
}
