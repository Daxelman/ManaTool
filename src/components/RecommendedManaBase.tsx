import { ManaBreakdown, ManaColor } from "../services/optimizer";
import ColorChip from "./ColorChip";

const BASIC_LAND_NAMES: Record<ManaColor, string> = {
  W: "Plains",
  U: "Island",
  B: "Swamp",
  R: "Mountain",
  G: "Forest",
};

const RecommendedManaBase = ({
  manaBreakdown,
}: {
  manaBreakdown: ManaBreakdown;
}) => {
  const { recommendedLandCount, recommendedBasicCount, basicsNeeded } =
    manaBreakdown;
  const basics = Object.entries(basicsNeeded) as [ManaColor, number][];

  return (
    <section className="flex w-full flex-col gap-3">
      <h2 className="text-xl/7 font-semibold text-[#CFCCD8]">
        Recommended Mana Base
      </h2>
      <div className="flex flex-col gap-4 rounded-lg border border-[#4D475C] bg-[#3A3546] p-5 text-[#CFCCD8]">
        <div className="flex items-center gap-4">
          <p className="text-[44px]/[52px] font-bold">{recommendedLandCount}</p>
          <div className="flex flex-col gap-0.5">
            <p className="text-base/6 font-semibold">Total lands</p>
            <p className="text-sm/5">
              {recommendedBasicCount} basics ·{" "}
              {recommendedLandCount - recommendedBasicCount} non-basics
            </p>
          </div>
        </div>
        <hr className="border-[#4D475C]" />
        <p className="text-xs/4 font-medium tracking-[0.6px] uppercase">
          Basics you need (at least)
        </p>
        {basics.length > 0 ? (
          <ul>
            {basics.map(([color, count]) => (
              <li key={color} className="flex items-center gap-3 py-2.5">
                <ColorChip color={color} />
                <span className="flex-1 text-base/6">
                  {BASIC_LAND_NAMES[color]}
                </span>
                <span className="text-base/6 font-bold">{count}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm/5">No colored mana requirements found</p>
        )}
      </div>
    </section>
  );
};

export default RecommendedManaBase;
