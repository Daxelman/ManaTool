import { ManaBreakdown } from "../services/optimizer";
import ColorIdentityCard from "./ColorIdentityCard";
import RecommendedManaBase from "./RecommendedManaBase";
import StatCard from "./StatCard";

type ManaBreakdownProps = {
  manaBreakdown: ManaBreakdown;
};

const ManaBreakdownSection = ({ manaBreakdown }: ManaBreakdownProps) => {
  return (
    <div className="flex flex-col items-start gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-xl/7 font-semibold text-[#CFCCD8]">
          Deck Breakdown
        </h2>
        <div className="grid items-start gap-5 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <ColorIdentityCard colorIdentity={manaBreakdown.colorIdentity} />
          <StatCard label="LAND COUNT" value={manaBreakdown.landCount} />
          <StatCard label="NON-LAND COUNT" value={manaBreakdown.nonLandCount} />
          <StatCard
            label="AVG MANA VALUE"
            value={manaBreakdown.averageManaValue.toFixed(2)}
          />
          <StatCard
            label="CHEAP RAMP / DRAW"
            value={manaBreakdown.rampAndDrawCount}
          />
        </div>
      </section>
      <RecommendedManaBase manaBreakdown={manaBreakdown} />
    </div>
  );
};

export default ManaBreakdownSection;
