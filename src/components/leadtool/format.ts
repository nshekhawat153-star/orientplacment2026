/** Same output as `fmt` in src/data (bands are stored in thousands of dollars); kept here so client components don't import the whole data file. */
export const k = (n: number) => "$" + Math.round(n) + "k";
export const range = (r: [number, number]) => "$" + r[0] + "k–$" + r[1] + "k";
export const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
