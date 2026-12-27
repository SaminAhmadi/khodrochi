import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { bodyPanelSchema, type Car } from "@/lib/schemas/car.schema";
import { BodyPaintMap, describeBodyPaint } from "./BodyPaintMap";

const CLEAN_PANELS: Car["bodyPaint"] = {
  hood: "original",
  roof: "original",
  trunk: "original",
  fl: "original",
  fr: "original",
  rl: "original",
  rr: "original",
  pillars: "original",
};

describe("describeBodyPaint", () => {
  it("announces clean factory condition when all panels (including omitted keys) are original", () => {
    expect(describeBodyPaint(CLEAN_PANELS)).toBe(
      "وضعیت بدنه: کاملاً بی‌رنگ و فابریک",
    );
    expect(describeBodyPaint({})).toBe("وضعیت بدنه: کاملاً بی‌رنگ و فابریک");
  });

  it("lists every painted and replaced panel in canonical Persian order (Decision 0012)", () => {
    expect(
      describeBodyPaint({
        ...CLEAN_PANELS,
        hood: "painted",
        fl: "replaced",
        pillars: "painted",
      }),
    ).toBe("وضعیت بدنه: کاپوت رنگ‌شده، گلگیر جلو چپ تعویضی، ستون‌ها رنگ‌شده");
  });
});

describe("BodyPaintMap", () => {
  it("renders all 8 canonical body panels with semantic data-status attributes and zero hardcoded hex", () => {
    const { container } = render(
      <BodyPaintMap
        bodyPaint={{
          ...CLEAN_PANELS,
          hood: "painted",
          rr: "replaced",
        }}
      />,
    );

    const img = screen.getByRole("img", {
      name: "وضعیت بدنه: کاپوت رنگ‌شده، گلگیر عقب راست تعویضی",
    });
    expect(img).toBeInTheDocument();

    for (const panel of bodyPanelSchema.options) {
      const group = container.querySelector(`g[data-panel="${panel}"]`);
      expect(group).not.toBeNull();
    }

    expect(
      container.querySelector('g[data-panel="hood"]'),
    ).toHaveAttribute("data-status", "painted");
    expect(
      container.querySelector('g[data-panel="rr"]'),
    ).toHaveAttribute("data-status", "replaced");
    expect(
      container.querySelector('g[data-panel="roof"]'),
    ).toHaveAttribute("data-status", "original");

    // Non-color WCAG 1.4.1 cues: dashed stroke on painted, cross path on replaced.
    expect(
      container.querySelector('g[data-panel="hood"] rect'),
    ).toHaveAttribute("stroke-dasharray");
    expect(
      container.querySelectorAll('g[data-panel="rr"] path'),
    ).toHaveLength(1);
    expect(
      container.querySelectorAll('g[data-panel="roof"] path'),
    ).toHaveLength(0);

    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });

  it("supports md inspection size, missing optional panel keys, and visible status legend", () => {
    const { container } = render(
      <BodyPaintMap
        bodyPaint={{ pillars: "replaced" }}
        size="md"
        showLegend
      />,
    );

    const img = screen.getByRole("img", {
      name: "وضعیت بدنه: ستون‌ها تعویضی",
    });
    expect(img).toHaveClass("h-24");
    expect(screen.getByText("فابریک")).toBeInTheDocument();
    expect(screen.getByText("رنگ‌شده")).toBeInTheDocument();
    expect(screen.getByText("تعویضی")).toBeInTheDocument();
    // Both left and right pillar rails render their replaced cross marker.
    expect(
      container.querySelectorAll('g[data-panel="pillars"] path'),
    ).toHaveLength(2);
  });
});
