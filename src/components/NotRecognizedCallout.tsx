import alertIcon from "../assets/icon-alert.svg";

const NotRecognizedCallout = ({ names }: { names: string[] }) => {
  if (names.length === 0) return null;
  return (
    <div
      role="status"
      className="flex w-full items-start gap-3 rounded-lg border border-[#F2B84B] bg-[#F2B84A1F] p-4"
    >
      <img src={alertIcon} alt="" width={20} height={20} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-base/6 font-semibold text-[#F2B84B]">
          {names.length} {names.length === 1 ? "card" : "cards"} not recognized
        </p>
        <p className="text-sm/5 text-[#CFCCD8]">{names.join(", ")}</p>
      </div>
    </div>
  );
};

export default NotRecognizedCallout;
