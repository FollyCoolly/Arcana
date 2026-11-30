export type LetterConfig = {
    char: string;
    size?: string;
    yOffset?: number;
    rotate?: number;
    weight?: number;
    color?: "white" | "black";
    outline?: boolean;
    rounded?: boolean;
    special?: "star-dot" | "star-counter";
};

export type SelectionQuadConfig = {
    rot: number;
    clip: string;
};

export const SELECTION_QUAD_CONFIGS: readonly SelectionQuadConfig[] = [
    { rot: -8, clip: "polygon(3% 5%, 97% 0%, 95% 95%, 1% 100%)" },
    { rot: -4, clip: "polygon(1% 8%, 99% 2%, 97% 92%, 3% 98%)" },
    { rot: -1, clip: "polygon(2% 0%, 98% 6%, 96% 96%, 0% 88%)" },
    { rot: 1, clip: "polygon(0% 6%, 98% 0%, 100% 94%, 2% 100%)" },
    { rot: 3, clip: "polygon(1% 4%, 97% 0%, 100% 90%, 3% 96%)" },
    { rot: -2, clip: "polygon(0% 8%, 99% 0%, 100% 100%, 2% 92%)" },
];

const LETTER_SIZES = [
    "0.75em",
    "0.82em",
    "0.88em",
    "0.92em",
    "1.0em",
    "1.08em",
    "1.15em",
];
const LETTER_OFFSETS = [-3, -2, -1, 0, 1, 2, 3, 4];
const LETTER_ROTATES = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];

const letterConfigCache = new Map<string, LetterConfig[]>();

export function buildLetterConfigs(name: string, index: number): LetterConfig[] {
    const key = `${index}:${name}`;
    const cached = letterConfigCache.get(key);
    if (cached) return cached;

    const letters: LetterConfig[] = name.split("").map((char, i) => {
        if (char === " ") {
            return { char: " ", size: "0.5em", yOffset: 0, rotate: 0 };
        }
        const seed = index * 37 + i * 13;
        const colorVariant = (seed * 3) % 5;
        return {
            char,
            size: LETTER_SIZES[seed % LETTER_SIZES.length],
            yOffset: LETTER_OFFSETS[(seed * 7) % LETTER_OFFSETS.length],
            rotate: LETTER_ROTATES[(seed * 11) % LETTER_ROTATES.length],
            weight: i === 0 ? 800 : 700,
            color: colorVariant === 0 ? ("black" as const) : undefined,
            outline: colorVariant === 0 && seed % 2 === 0,
            rounded: colorVariant === 0 && seed % 2 !== 0,
        };
    });

    letterConfigCache.set(key, letters);
    return letters;
}

export function applySelectionQuad(
    container: HTMLElement | undefined,
    button: HTMLElement | undefined,
    index: number,
    cssVarPrefix: "--pack-quad" | "--cat-quad",
): void {
    if (!container || !button || index < 0) return;

    const btnRect = button.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const centerX = btnRect.left + btnRect.width / 2 - containerRect.left;
    const centerY = btnRect.top + btnRect.height / 2 - containerRect.top;

    const quadW = button.offsetWidth * 1.5;
    const quadH = button.offsetHeight * 1.3;
    const cfg = SELECTION_QUAD_CONFIGS[index % SELECTION_QUAD_CONFIGS.length];

    container.style.setProperty(`${cssVarPrefix}-x`, `${centerX - quadW / 2}px`);
    container.style.setProperty(`${cssVarPrefix}-y`, `${centerY - quadH / 2}px`);
    container.style.setProperty(`${cssVarPrefix}-w`, `${quadW}px`);
    container.style.setProperty(`${cssVarPrefix}-h`, `${quadH}px`);
    container.style.setProperty(`${cssVarPrefix}-rot`, `${cfg.rot}deg`);
    container.style.setProperty(`${cssVarPrefix}-clip`, cfg.clip);
}
