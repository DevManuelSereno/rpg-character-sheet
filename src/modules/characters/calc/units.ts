/** "+2", "+0", "−1": o menos é o U+2212, como pede o DESIGN.md */
export const formatModifier = (value: number): string => (value < 0 ? `−${Math.abs(value)}` : `+${value}`)
