export type MonitoringPeriod = "7" | "30";

export type MonitoringDay = { key: string; label: string; date: string };

export type MonitoringData =
  | {
      status: "ready";
      activityCount: number;
      totalSeconds: number | null;
      countsByDay: Record<string, number>;
      history: { id: string; name: string; finishedAt: string; dateLabel: string; seconds: number | null }[];
      historyPage: number;
      historyPages: number;
    }
  | { status: "no-child" | "demo" | "unavailable" | "history-limit" };
