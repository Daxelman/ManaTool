import { useState } from "react";
import { lookupCards } from "../../services/cardLookup";
import { getRampAndDrawNames } from "../../services/tagLookup";
import type { ScryfallCard } from "../../types/scryfall";
import { ManaBreakdown, optimizeMana } from "../../services/optimizer";
import DeckListInput from "../../components/DeckListInput";
import ManaBreakdownSection from "../../components/ManaBreakdownSection";

type CardEntry = {
  quantity: number;
  name: string;
};

type ValidationResult = {
  found: (CardEntry & { data: ScryfallCard })[];
  notFound: CardEntry[];
};

function parseList(raw: string): CardEntry[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("//"))
    .map((line) => {
      const match = line.match(/^(\d+)x?\s+(.+)$/);
      if (!match) return null;
      return { quantity: parseInt(match[1]), name: match[2].trim() };
    })
    .filter((entry): entry is CardEntry => entry !== null);
}

const Home = () => {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [manaBreakdown, setManaBreakdown] = useState<ManaBreakdown | null>(
    null,
  );

  const handleSubmit = async (deckList: string) => {
    setError(null);
    setResult(null);
    const parsed = parseList(deckList);
    if (parsed.length === 0) {
      setError("No valid card entries found. Use the format: 4 Lightning Bolt");
      return;
    }
    setLoading(true);
    try {
      // Tag data sharpens the ramp/draw count; if Scryfall is unreachable the
      // optimizer falls back to its oracle-text heuristic. Started now so it
      // runs alongside the card lookup instead of after it.
      const rampAndDrawPromise = getRampAndDrawNames(setLoadingStatus).catch(
        () => undefined,
      );
      const { found, notFound } = await lookupCards(
        parsed.map((c) => c.name),
        setLoadingStatus,
      );

      const qty = new Map(
        parsed.map((c) => [c.name.toLowerCase(), c.quantity]),
      );

      const foundCards = found.map(({ name, data }) => ({
        name,
        quantity: qty.get(name.toLowerCase()) ?? 1,
        data,
      }));

      setResult({
        found: foundCards,
        notFound: notFound.map((name) => ({ quantity: 0, name })),
      });

      const rampAndDrawNames = await rampAndDrawPromise;
      setManaBreakdown(optimizeMana(foundCards, rampAndDrawNames));
    } catch (error) {
      console.log(error);
      setError(
        "Failed to load card data. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
      setLoadingStatus("");
    }
  };

  return (
    <div>
      <div className="flex justify-center">
        <img
          className="w-200"
          src={`${process.env.PUBLIC_URL}/ManaToolLogo.png`}
          alt="ManaTool Logo, with the tag line 'Tune Your Mana Base'"
        />
      </div>
      <div>{error && <p className="error">{error}</p>}</div>
      <div
        className={`flex flex-col items-center gap-8 ${
          !result ? "min-h-[40vh] justify-center" : ""
        }`}
      >
        <div className="w-full max-w-xl px-4">
          <DeckListInput
            onSubmit={handleSubmit}
            loading={loading}
            loadingStatus={loadingStatus}
            unrecognizedCount={
              result && manaBreakdown ? result.notFound.length : undefined
            }
          />
        </div>

        {result && manaBreakdown && (
          <div className="w-full max-w-2xl text-center">
            <ManaBreakdownSection manaBreakdown={manaBreakdown} />
            {result.notFound.length > 0 && (
              <>
                <h2>Card(s) Not Recognized ({result.notFound.length})</h2>
                <ul className="not-found-list">
                  {result.notFound.map((card) => (
                    <li key={card.name}>{card.name}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
