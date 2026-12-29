import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BarChart } from "../BarChart";

describe("BarChart", () => {
  const props = {
    labels: ["Sem 1", "Sem 2"],
    series: [
      { name: "SGPA", colorVar: "--accent", values: [8.2, 7.9] },
      { name: "CGPA", colorVar: "--brand", values: [7.5, 8.05] },
    ],
  };

  it("renders a legend entry per series", () => {
    render(<BarChart {...props} />);
    expect(screen.getByText("SGPA")).toBeInTheDocument();
    expect(screen.getByText("CGPA")).toBeInTheDocument();
  });

  it("prints a value label above each bar", () => {
    render(<BarChart {...props} />);
    expect(screen.getByText("8.20")).toBeInTheDocument();
    expect(screen.getByText("7.90")).toBeInTheDocument();
    expect(screen.getByText("7.50")).toBeInTheDocument();
    expect(screen.getByText("8.05")).toBeInTheDocument();
  });

  it("skips bars for null values without crashing", () => {
    render(
      <BarChart
        labels={["Sem 1"]}
        series={[{ name: "SGPA", colorVar: "--accent", values: [null] }]}
      />,
    );
    expect(screen.getByText("Sem 1")).toBeInTheDocument();
    expect(screen.queryByText("null")).not.toBeInTheDocument();
  });
});
