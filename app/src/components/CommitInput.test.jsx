// @vitest-environment jsdom
import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CommitInput from "./CommitInput";

describe("CommitInput - quantitative mode", () => {
  it("renders number input in quantitative mode", () => {
    render(
      <CommitInput
        mode="quantitative"
        disabled={false}
        value=""
        onChange={() => {}}
        numericValue={null}
        onNumericChange={() => {}}
      />
    );
    expect(screen.getByPlaceholderText("Enter your numeric answer...")).toBeInTheDocument();
  });

  it("calls onNumericChange when typing a number", () => {
    const onNumericChange = vi.fn();
    render(
      <CommitInput
        mode="quantitative"
        disabled={false}
        value=""
        onChange={() => {}}
        numericValue={null}
        onNumericChange={onNumericChange}
      />
    );
    const input = screen.getByPlaceholderText("Enter your numeric answer...");
    fireEvent.change(input, { target: { value: "16.9" } });
    expect(onNumericChange).toHaveBeenCalledWith(16.9);
  });

  it("passes null when input is cleared", () => {
    const onNumericChange = vi.fn();
    render(
      <CommitInput
        mode="quantitative"
        disabled={false}
        value=""
        onChange={() => {}}
        numericValue={16.9}
        onNumericChange={onNumericChange}
      />
    );
    const input = screen.getByPlaceholderText("Enter your numeric answer...");
    fireEvent.change(input, { target: { value: "" } });
    expect(onNumericChange).toHaveBeenCalledWith(null);
  });

  it("disables inputs when disabled prop is true", () => {
    render(
      <CommitInput
        mode="quantitative"
        disabled={true}
        value=""
        onChange={() => {}}
        numericValue={null}
        onNumericChange={() => {}}
      />
    );
    expect(screen.getByPlaceholderText("Enter your numeric answer...")).toBeDisabled();
  });
});

describe("CommitInput - unit and typed formats", () => {
  function Harness({ onNumber = () => {}, expected }) {
    const [number, setNumber] = useState(null);
    return (
      <CommitInput
        mode="quantitative"
        disabled={false}
        value=""
        onChange={() => {}}
        numericValue={number}
        onNumericChange={(n) => { setNumber(n); onNumber(n); }}
        expected={expected}
      />
    );
  }

  it("names the number and shows its unit", () => {
    render(<Harness expected={{ value: 51.5, unit: "days", label: "Days sales outstanding" }} />);
    expect(screen.getByLabelText("Days sales outstanding (days)")).toBeInTheDocument();
    expect(screen.queryByText(/51\.5/)).not.toBeInTheDocument();
  });

  it.each([
    ["-0.6", -0.6],
    ["$7.25M", 7.25],
    ["1,234.5", 1234.5],
    ["16.9%", 16.9],
  ])("accepts %s", (text, parsed) => {
    const onNumber = vi.fn();
    render(<Harness onNumber={onNumber} />);
    const input = screen.getByLabelText("Your answer");
    fireEvent.change(input, { target: { value: text } });
    expect(onNumber).toHaveBeenLastCalledWith(parsed);
    expect(input).toHaveValue(text);
  });

  it("keeps a lone minus sign while typing, without an error", () => {
    render(<Harness />);
    const input = screen.getByLabelText("Your answer");
    fireEvent.change(input, { target: { value: "-" } });
    expect(input).toHaveValue("-");
    expect(input).toHaveAttribute("aria-invalid", "false");
  });

  it("explains input that is not one number", () => {
    render(<Harness />);
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "5 to 7" } });
    expect(screen.getByText(/Enter one number/)).toBeInTheDocument();
  });
});

describe("CommitInput - qualitative mode", () => {
  it("renders textarea in qualitative mode", () => {
    render(
      <CommitInput
        mode="qualitative"
        disabled={false}
        value=""
        onChange={() => {}}
        numericValue={null}
        onNumericChange={() => {}}
      />
    );
    expect(screen.getByPlaceholderText(/Write your analysis/)).toBeInTheDocument();
  });

  it("shows character count", () => {
    render(
      <CommitInput
        mode="qualitative"
        disabled={false}
        value="Hello"
        onChange={() => {}}
        numericValue={null}
        onNumericChange={() => {}}
      />
    );
    expect(screen.getByText("5/50 characters minimum")).toBeInTheDocument();
  });

  it("shows ready state when minimum chars reached", () => {
    const longText = "A".repeat(50);
    render(
      <CommitInput
        mode="qualitative"
        disabled={false}
        value={longText}
        onChange={() => {}}
        numericValue={null}
        onNumericChange={() => {}}
      />
    );
    expect(screen.getByText(/ready to reveal/)).toBeInTheDocument();
  });

  it("calls onChange when typing", () => {
    const onChange = vi.fn();
    render(
      <CommitInput
        mode="qualitative"
        disabled={false}
        value=""
        onChange={onChange}
        numericValue={null}
        onNumericChange={() => {}}
      />
    );
    const textarea = screen.getByPlaceholderText(/Write your analysis/);
    fireEvent.change(textarea, { target: { value: "Test input" } });
    expect(onChange).toHaveBeenCalledWith("Test input");
  });

  it("labels the free-text boxes", () => {
    const props = { value: "", onChange: () => {}, onNumericChange: () => {} };
    const { unmount } = render(<CommitInput mode="qualitative" {...props} />);
    expect(screen.getByRole("textbox", { name: "Your analysis" })).toBeInTheDocument();
    unmount();
    render(<CommitInput mode="quantitative" {...props} />);
    expect(screen.getByRole("textbox", { name: /Show your work/ })).toBeInTheDocument();
  });
});
