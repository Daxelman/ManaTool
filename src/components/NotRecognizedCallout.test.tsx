import { render, screen } from "@testing-library/react";
import NotRecognizedCallout from "./NotRecognizedCallout";

test("renders nothing when every card was recognized", () => {
  const { container } = render(<NotRecognizedCallout names={[]} />);
  expect(container).toBeEmptyDOMElement();
});

test("uses singular wording for one card", () => {
  render(<NotRecognizedCallout names={["Riverglide Pathway"]} />);
  expect(screen.getByRole("status")).toHaveTextContent("1 card not recognized");
  expect(screen.getByText("Riverglide Pathway")).toBeInTheDocument();
});

test("uses plural wording and lists every name", () => {
  render(<NotRecognizedCallout names={["Foo", "Bar Baz", "Qux"]} />);
  expect(screen.getByRole("status")).toHaveTextContent("3 cards not recognized");
  expect(screen.getByText("Foo, Bar Baz, Qux")).toBeInTheDocument();
});
