import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import DeckListInput, { countDeck } from "./DeckListInput";

const setup = (unrecognizedCount?: number) => {
  const onSubmit = jest.fn();
  const utils = render(
    <DeckListInput
      onSubmit={onSubmit}
      loading={false}
      loadingStatus=""
      unrecognizedCount={unrecognizedCount}
    />,
  );
  const textarea = screen.getByLabelText("Decklist") as HTMLTextAreaElement;
  const type = (value: string) => fireEvent.change(textarea, { target: { value } });
  const editor = () => screen.getByTestId("deck-input");
  return { ...utils, onSubmit, textarea, type, editor };
};

const mockClipboard = (readText: () => Promise<string>) =>
  Object.defineProperty(navigator, "clipboard", {
    value: { readText },
    configurable: true,
  });

test("countDeck sums leading quantities, counts bare lines as 1 and skips comments", () => {
  expect(countDeck("4 Lightning Bolt\n1x Sol Ring\nIsland\n\n// sideboard\n")).toEqual({
    cards: 6,
    lines: 4,
  });
  expect(countDeck("")).toEqual({ cards: 0, lines: 0 });
});

test("status bar shows a live card and line count, then Ready", () => {
  const { type } = setup();
  expect(screen.getByText("0 cards")).toBeInTheDocument();
  expect(screen.getByText("Ready")).toBeInTheDocument();

  type("4 Lightning Bolt\n1x Sol Ring\nIsland");
  expect(screen.getByText("6 cards · 3 lines")).toBeInTheDocument();
});

test("line numbers follow the number of lines", () => {
  const { type } = setup();
  type("a\nb\nc\nd\ne");
  expect(screen.getByTestId("line-numbers")).toHaveTextContent("12345");
});

test("Paste replaces the input with the clipboard text", async () => {
  mockClipboard(() => Promise.resolve("1 Sol Ring\n2 Island"));
  const { textarea } = setup();
  fireEvent.click(screen.getByRole("button", { name: "Paste" }));
  await waitFor(() => expect(textarea.value).toBe("1 Sol Ring\n2 Island"));
});

test("Paste leaves the input unchanged when clipboard access is denied", async () => {
  const readText = jest.fn(() => Promise.reject(new Error("denied")));
  mockClipboard(readText);
  const { textarea, type } = setup();
  type("4 Lightning Bolt");
  fireEvent.click(screen.getByRole("button", { name: "Paste" }));
  await waitFor(() => expect(readText).toHaveBeenCalled());
  expect(textarea.value).toBe("4 Lightning Bolt");
});

test("ring turns on after results return and off when the input is cleared", () => {
  const { type, editor, rerender, onSubmit } = setup();
  type("4 Lightning Bolt\n1 Foo");
  expect(editor()).toHaveAttribute("data-state", "empty");

  fireEvent.click(screen.getByRole("button", { name: "Give Me Good Mana" }));
  expect(onSubmit).toHaveBeenCalledWith("4 Lightning Bolt\n1 Foo");
  rerender(
    <DeckListInput onSubmit={onSubmit} loading={false} loadingStatus="" unrecognizedCount={1} />,
  );
  expect(editor()).toHaveAttribute("data-state", "filled");
  expect(screen.getByText("1 unrecognized")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect((screen.getByLabelText("Decklist") as HTMLTextAreaElement).value).toBe("");
  expect(editor()).toHaveAttribute("data-state", "empty");
  expect(screen.getByText("Ready")).toBeInTheDocument();
  expect(screen.getByText("0 cards")).toBeInTheDocument();

  // Typing again does not bring the ring back until the deck is resubmitted.
  type("1 Sol Ring");
  expect(editor()).toHaveAttribute("data-state", "empty");
});
