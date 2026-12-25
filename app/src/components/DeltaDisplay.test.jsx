// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import DeltaDisplay from "./DeltaDisplay";

describe("DeltaDisplay", () => {
  it("renders your answer and model answer", () => {
    render(
      <DeltaDisplay
        committedNumeric={16.5}
        modelExtracted={{ value: 16.9, unit: "%" }}
      />
    );
    expect(screen.getByText(/Your answer:/)).toBeInTheDocument();
    expect(screen.getByText(/Model:/)).toBeInTheDocument();
  });

  it("returns null when committedNumeric is null", () => {
    const { container } = render(
      <DeltaDisplay committedNumeric={null} modelExtracted={{ value: 16.9, unit: "%" }} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("returns null when modelExtracted is null", () => {
    const { container } = render(
      <DeltaDisplay committedNumeric={16.5} modelExtracted={null} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("displays formatted values with units", () => {
    render(
      <DeltaDisplay
        committedNumeric={5.5}
        modelExtracted={{ value: 5.5, unit: "$M" }}
      />
    );
    const matches = screen.getAllByText(/5.5/);
    expect(matches.length).toBeGreaterThanOrEqual(2); // your answer + model
  });

  it("shows delta value", () => {
    render(
      <DeltaDisplay
        committedNumeric={20}
        modelExtracted={{ value: 16.9, unit: "%" }}
      />
    );
    expect(screen.getByText(/Delta:/)).toBeInTheDocument();
    expect(screen.getByText(/\+3\.1pp \(Off\)/)).toBeInTheDocument();
  });

  it("shows a range and measures from its nearest edge", () => {
    const range = { value: 6.65, unit: "$M", range: [5.7, 7.6] };
    const { rerender } = render(<DeltaDisplay committedNumeric={6} modelExtracted={range} />);
    expect(screen.getByText("$5.7 to 7.6M")).toBeInTheDocument();
    expect(screen.getByText(/\(Exact\)/)).toBeInTheDocument();
    rerender(<DeltaDisplay committedNumeric={9.6} modelExtracted={range} />);
    expect(screen.getByText(/\+\$2\.0M \(Way Off\)/)).toBeInTheDocument();
  });

  it("shows negative dollars with the sign first", () => {
    render(<DeltaDisplay committedNumeric={0.9} modelExtracted={{ value: -0.6, unit: "$M" }} />);
    expect(screen.getByText("-$0.6M")).toBeInTheDocument();
  });
});
