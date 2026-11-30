import { describe, expect, it } from "vitest";
import type { ItemWithComputed } from "../types/item";
import {
    filterAndSortItems,
    formatItemExtraValue,
    formatMoney,
    getItemCategoryLabel,
    getItemClipPath,
    getItemPillContent,
    getItemWidthPercent,
    nextItemSort,
} from "./items";

const makeItem = (overrides: Partial<ItemWithComputed>): ItemWithComputed => ({
    id: "i1",
    source_id: "src",
    name: "Camera",
    brand: null,
    price: null,
    purchase_date: null,
    purchase_channel: null,
    category: "电子产品",
    color: null,
    image: null,
    days_owned: null,
    daily_cost: null,
    extra: {},
    ...overrides,
});

describe("items utils", () => {
    it("filters by category and sorts numeric fields with nulls last", () => {
        const items: ItemWithComputed[] = [
            makeItem({ id: "1", name: "B", category: "电子产品", price: 500 }),
            makeItem({ id: "2", name: "A", category: "电子产品", price: null }),
            makeItem({ id: "3", name: "C", category: "电子产品", price: 120 }),
            makeItem({ id: "4", name: "Shoe", category: "鞋子", price: 300 }),
        ];

        expect(
            filterAndSortItems(items, "电子产品", "price", "asc").map((i) => i.id),
        ).toEqual(["3", "1", "2"]);
        expect(
            filterAndSortItems(items, "电子产品", "name", "asc").map((i) => i.name),
        ).toEqual(["A", "B", "C"]);
    });

    it("formats money, pills, categories, and extra metadata", () => {
        expect(formatMoney(5.234)).toBe("5.23");
        expect(formatMoney(42.56)).toBe("42.6");
        expect(formatMoney(1299.6)).toBe("1,300");

        const priced = makeItem({ price: 200, days_owned: 40, daily_cost: 5 });
        expect(getItemPillContent(priced, "name")).toBeNull();
        expect(getItemPillContent(priced, "days_owned")).toEqual({
            main: "D",
            unit: "40",
        });
        expect(getItemPillContent(priced, "price")).toEqual({
            main: "￥",
            unit: "200",
        });
        expect(getItemPillContent(makeItem({}), "daily_cost")).toEqual({
            main: "￥",
            unit: "—",
        });

        expect(getItemCategoryLabel("电子产品")).toBe("TECH");
        expect(getItemCategoryLabel("Custom")).toBe("Custom");
        expect(formatItemExtraValue(true)).toBe("是");
        expect(formatItemExtraValue(["a", "b"])).toBe("a, b");
        expect(formatItemExtraValue(null)).toBe("—");
    });

    it("toggles sort direction and produces deterministic visual geometry", () => {
        expect(nextItemSort("name", "asc", "name")).toEqual({
            sortKey: "name",
            sortDir: "desc",
        });
        expect(nextItemSort("name", "desc", "price")).toEqual({
            sortKey: "price",
            sortDir: "asc",
        });

        const item = makeItem({ id: "stable-id", name: "Mechanical Keyboard" });
        const width = getItemWidthPercent(item);
        expect(width).toBeGreaterThanOrEqual(48);
        expect(width).toBeLessThanOrEqual(52);
        expect(getItemClipPath(item)).toBe(getItemClipPath(item));
        expect(getItemClipPath(item)).toMatch(/^polygon\(/);
    });
});
