import { describe, expect, it } from "vitest";
import { DEFAULT_TIMER_SECONDS, detectStepSeconds, formatTimer } from "./smartCookingUtils";

describe("detectStepSeconds", () => {
  it("분 단위를 초로 변환", () => {
    expect(detectStepSeconds({ description: "5분간 끓인다" })).toBe(300);
  });
  it("초 단위", () => {
    expect(detectStepSeconds({ description: "30초 데친다" })).toBe(30);
  });
  it("분과 초를 합산", () => {
    expect(detectStepSeconds({ description: "1분 30초 볶는다" })).toBe(90);
  });
  it("time 필드도 읽는다", () => {
    expect(detectStepSeconds({ time: "10분" })).toBe(600);
  });
  it("title 필드도 읽는다", () => {
    expect(detectStepSeconds({ title: "2분 굽기" })).toBe(120);
  });
  it("시간 표기가 없으면 기본 3분", () => {
    expect(detectStepSeconds({ description: "간을 맞춘다" })).toBe(180);
    expect(detectStepSeconds({})).toBe(DEFAULT_TIMER_SECONDS);
    expect(DEFAULT_TIMER_SECONDS).toBe(180);
  });
});

describe("formatTimer", () => {
  it("MM:SS 형식", () => {
    expect(formatTimer(90)).toBe("01:30");
    expect(formatTimer(0)).toBe("00:00");
    expect(formatTimer(600)).toBe("10:00");
  });
});
