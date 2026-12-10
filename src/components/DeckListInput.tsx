import { useRef, useState } from "react";

type DeckListInputProps = {
  onSubmit: (deckList: string) => void;
  loading: boolean;
  loadingStatus: string;
  /** Not-recognized count from the last results; undefined until results return. */
  unrecognizedCount?: number;
};

const PLACEHOLDER = "4 Lightning Bolt\n2 Counterspell\n1 Sol Ring";
const RING_GRADIENT =
  "linear-gradient(90deg, #000000 0%, #2D3FCB 28%, #C42129 50%, #E9E3C3 72%, #1FA53A 100%)";

/** Card count (leading "4 " / "1x " quantity, else 1; `//` comments skipped) and non-empty line count. */
export function countDeck(text: string) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const cards = lines
    .filter((line) => !line.startsWith("//"))
    .reduce((sum, line) => sum + Number(line.match(/^(\d+)x?\s/)?.[1] ?? 1), 0);
  return { cards, lines: lines.length };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const ghostButton =
  "rounded-md border border-[#4D475C] px-2.5 py-1 font-roboto text-xs leading-4 font-medium text-[#CFCCD8]/85 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D3FCB]";

const DeckListInput = ({
  onSubmit,
  loading,
  loadingStatus,
  unrecognizedCount,
}: DeckListInputProps) => {
  const [inputList, setInputList] = useState("");
  // Set on submit, cleared when the input is emptied: the ring shows only for
  // a deck that was posted and has not been cleared since.
  const [posted, setPosted] = useState(false);
  const gutterRef = useRef<HTMLDivElement>(null);

  const setText = (text: string) => {
    setInputList(text);
    if (!text) setPosted(false);
  };

  const paste = async () => {
    try {
      setText(await navigator.clipboard.readText());
    } catch {
      // Clipboard denied or unavailable: leave the input as it is.
    }
  };

  const filled = posted && unrecognizedCount !== undefined;
  const { cards, lines } = countDeck(inputList);
  const lineNumbers = (inputList || PLACEHOLDER).split("\n").length;

  return (
    <div className="flex flex-col items-center">
      <p className="text-center">
        Paste you deck below, hit the button, and we'll try and give you an
        optimized mana base.
      </p>
      <div
        data-testid="deck-input"
        data-state={filled ? "filled" : "empty"}
        className={`relative mt-4 flex h-[420px] w-full max-w-[500px] rounded-[14px] bg-[#4D475C] p-0.5 transition-shadow focus-within:bg-[#2D3FCB] ${
          filled ? "shadow-[0_8px_24px_rgba(0,0,0,0.35)]" : ""
        }`}
      >
        {/* Gradient Ring: its own layer so it can be animated later (MAN-9). */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 rounded-[14px] ${
            filled ? "opacity-100" : "opacity-0"
          }`}
          style={{ backgroundImage: RING_GRADIENT }}
        />
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-[#25212E]">
          <div className="flex justify-end gap-2 border-b border-[#4D475C] px-3.5 py-2.5">
            <button type="button" className={ghostButton} onClick={paste}>
              Paste
            </button>
            <button type="button" className={ghostButton} onClick={() => setText("")}>
              Clear
            </button>
          </div>
          <div className="flex min-h-0 flex-1 gap-3 font-roboto-mono text-[13px] leading-[22px]">
            <div
              ref={gutterRef}
              data-testid="line-numbers"
              aria-hidden
              className="w-8 shrink-0 overflow-hidden py-3 text-right text-[#CFCCD8]/30 select-none"
            >
              {Array.from({ length: lineNumbers }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
              {/* Room for the textarea's horizontal scrollbar so the last numbers can scroll into view. */}
              <div className="h-6" />
            </div>
            <textarea
              aria-label="Decklist"
              className="min-w-0 flex-1 resize-none bg-transparent py-3 pr-3.5 whitespace-pre text-[#CFCCD8] placeholder:text-[#CFCCD8]/40 focus:outline-none"
              wrap="off"
              spellCheck={false}
              value={inputList}
              onChange={(e) => setText(e.target.value)}
              onScroll={(e) => {
                if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
              }}
              placeholder={PLACEHOLDER}
            />
          </div>
          <div className="flex justify-between border-t border-[#4D475C] px-3.5 py-2 font-roboto-mono text-xs leading-4 text-[#CFCCD8]/55">
            <span>
              {plural(cards, "card")}
              {lines > 0 && ` · ${plural(lines, "line")}`}
            </span>
            <span>{filled ? `${unrecognizedCount} unrecognized` : "Ready"}</span>
          </div>
        </div>
      </div>
      <br />
      <button
        className="mt-5 rounded border border-gray-400 bg-white px-4 py-2 font-semibold text-gray-800 shadow hover:bg-gray-100"
        type="button"
        onClick={() => {
          setPosted(true);
          onSubmit(inputList);
        }}
        disabled={loading}
      >
        {loading ? loadingStatus || "Checking cards..." : "Give Me Good Mana"}
      </button>
    </div>
  );
};

export default DeckListInput;
