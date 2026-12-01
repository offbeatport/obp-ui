type MarkdownHeading = {
    level: number;
    title: string;
    line: number;
};

const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const SETEXT = /^ {0,3}(=+|-+)[ \t]*$/;
const NOT_PARAGRAPH = /^(?: {4}|\t| {0,3}(?:[-*+>]|\d{1,9}[.)])(?:[ \t]|$)| {0,3}<)/;
const WRAPPED = /(\*\*|__|\*|_|`)(\S(?:.*?\S)?)\1/g;

type Paragraph = { line: number; text: string[] };

function plainTitle(text: string) {
    return text.replace(WRAPPED, "$2").trim();
}

function opensFence(line: string) {
    const match = FENCE.exec(line);
    const marks = match?.[1];
    if (!marks) return null;
    return marks[0] === "`" && match[2]?.includes("`") ? null : marks;
}

function closesFence(line: string, fence: string) {
    const match = FENCE.exec(line);
    const marks = match?.[1] ?? "";
    return marks[0] === fence[0] && marks.length >= fence.length && !match?.[2]?.trim();
}

function markdownOutline(text: string): MarkdownHeading[] {
    const found: MarkdownHeading[] = [];
    const add = (level: number, title: string, line: number) => {
        const plain = plainTitle(title);
        if (plain) found.push({ level, title: plain, line });
    };
    let fence: string | null = null;
    let paragraph: Paragraph | null = null;
    text.split(/\r\n?|\n/).forEach((line, index) => {
        if (fence) {
            if (closesFence(line, fence)) fence = null;
            return;
        }
        fence = opensFence(line);
        const atx = ATX.exec(line);
        const underline = SETEXT.exec(line);
        if (fence) {
            paragraph = null;
        } else if (atx?.[1]) {
            add(atx[1].length, atx[2] ?? "", index + 1);
            paragraph = null;
        } else if (underline?.[1] && paragraph) {
            add(underline[1][0] === "=" ? 1 : 2, paragraph.text.join(" "), paragraph.line);
            paragraph = null;
        } else if (!line.trim()) {
            paragraph = null;
        } else if (paragraph) {
            paragraph.text.push(line.trim());
        } else if (!NOT_PARAGRAPH.test(line) && !underline) {
            paragraph = { line: index + 1, text: [line.trim()] };
        }
    });
    return found;
}

export { type MarkdownHeading, markdownOutline };
