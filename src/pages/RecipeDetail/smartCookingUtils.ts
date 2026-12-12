// 스마트 조리 모드 타이머 유틸

export const DEFAULT_TIMER_SECONDS = 180;

export interface TimedStep {
  title?: string;
  description?: string;
  time?: string;
}

// 단계 텍스트에서 조리 시간을 찾아 초 단위로 반환 ("1분 30초" → 90). 없으면 기본 3분.
export function detectStepSeconds(step: TimedStep): number {
  const text = `${step.title || ""} ${step.description || ""} ${step.time || ""}`;
  const minuteMatch = text.match(/(\d+)\s*분/);
  const secondMatch = text.match(/(\d+)\s*초/);

  const seconds =
    (minuteMatch ? parseInt(minuteMatch[1], 10) * 60 : 0) + (secondMatch ? parseInt(secondMatch[1], 10) : 0);

  return seconds > 0 ? seconds : DEFAULT_TIMER_SECONDS;
}

// 타이머 시간 포맷 (MM:SS)
export function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
