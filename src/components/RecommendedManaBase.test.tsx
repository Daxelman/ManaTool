import { render, screen } from "@testing-library/react";
import RecommendedManaBase from "./RecommendedManaBase";
import type { ManaBreakdown } from "../services/optimizer";

const breakdown = (basicsNeeded: ManaBreakdown["basicsNeeded"]): ManaBreakdown => ({
  colorIdentity: ["U", "R"],
  landCount: 35,
  nonLandCount: 64,
  averageManaValue: 2.14,
  rampAndDrawCount: 20,
  recommendedLandCount: 33,
  recommendedBasicCount: 12,
  basicsNeeded,
});

test("shows total lands, the basics split and a row per needed basic", () => {
  render(<RecommendedManaBase manaBreakdown={breakdown({ U: 9, R: 3 })} />);
  expect(screen.getByRole("heading", { name: "Recommended Mana Base" })).toBeInTheDocument();
  expect(screen.getByText("33")).toBeInTheDocument();
  expect(screen.getByText("12 basics · 21 non-basics")).toBeInTheDocument();

  const rows = screen.getAllByRole("listitem");
  expect(rows).toHaveLength(2);
  expect(rows[0]).toHaveTextContent(/^UIsland9$/);
  expect(rows[1]).toHaveTextContent(/^RMountain3$/);
});

test("shows a message instead of rows when no colored basics are needed", () => {
  render(<RecommendedManaBase manaBreakdown={breakdown({})} />);
  expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  expect(screen.getByText("No colored mana requirements found")).toBeInTheDocument();
});
