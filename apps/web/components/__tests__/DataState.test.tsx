import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryState } from "../DataState";

describe("QueryState", () => {
  it("renders the loading fallback while isLoading is true", () => {
    render(
      <QueryState isLoading isError={false} data={undefined} loadingFallback={<p>Loading…</p>}>
        {() => <p>Content</p>}
      </QueryState>,
    );
    expect(screen.getByText("Loading…")).toBeInTheDocument();
  });

  it("renders the error state and calls onRetry when clicked", () => {
    const onRetry = vi.fn();
    render(
      <QueryState isLoading={false} isError error={new Error("Network down")} data={undefined} onRetry={onRetry}>
        {() => <p>Content</p>}
      </QueryState>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Network down");
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders the empty state for an empty array instead of the children", () => {
    render(
      <QueryState
        isLoading={false}
        isError={false}
        data={[] as string[]}
        empty={{ title: "Nothing here yet" }}
      >
        {() => <p>Content</p>}
      </QueryState>,
    );
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
    expect(screen.queryByText("Content")).not.toBeInTheDocument();
  });

  it("renders children when data is present", () => {
    render(
      <QueryState isLoading={false} isError={false} data={["a"]}>
        {(data) => <p>{data.length} item</p>}
      </QueryState>,
    );
    expect(screen.getByText("1 item")).toBeInTheDocument();
  });
});
