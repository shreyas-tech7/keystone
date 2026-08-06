import {
  exportTasksCsv,
  exportNotesCsv,
  exportHabitsCsv,
  exportHabitLogsCsv,
  exportAllJson,
  type ExportBundle,
} from "./export";
import type { TaskWithTags, Note, Habit, HabitLog } from "@/lib/types";

describe("CSV export functions", () => {
  const originalCreateObjectURL = global.URL.createObjectURL;

  function setupAnchorMock() {
    const anchor = {
      href: "",
      download: "",
      style: { display: "" } as CSSStyleDeclaration,
      setAttribute: vi.fn(),
      click: vi.fn(),
      appendChild: vi.fn(),
      removeChild: vi.fn(),
    };
    const createSpy = vi.spyOn(document, "createElement").mockReturnValue(anchor as unknown as HTMLAnchorElement);
    (document.body.appendChild as unknown) = vi.fn();
    (document.body.removeChild as unknown) = vi.fn();
    return { anchor, createSpy };
  }

  beforeEach(() => {
    global.document.body.innerHTML = "";
    global.URL.createObjectURL = vi.fn().mockReturnValue("blob:fake-url") as unknown as typeof URL.createObjectURL;
    global.URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    global.URL.createObjectURL = originalCreateObjectURL;
  });

  describe("exportTasksCsv", () => {
    it("creates a CSV download for tasks with correct filename", () => {
      const { anchor } = setupAnchorMock();
      const tasks: TaskWithTags[] = [
        {
          id: "1",
          user_id: "u1",
          parent_task_id: null,
          title: "Test Task",
          description: "A description",
          status: "todo",
          priority: "high",
          due_date: null,
          recurrence_rule: null,
          position: 0,
          created_at: "2024-01-01T00:00:00Z",
          completed_at: null,
          tags: [{ id: "t1", user_id: "u1", name: "bug", color: "#ff0000", created_at: "2024-01-01T00:00:00Z" }],
        },
      ];

      exportTasksCsv(tasks);

      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(anchor.click).toHaveBeenCalled();
      expect(anchor.download).toContain("keystone-tasks");
    });

    it("handles empty tasks array", () => {
      const { anchor } = setupAnchorMock();
      exportTasksCsv([]);
      expect(anchor.click).toHaveBeenCalled();
    });
  });

  describe("exportNotesCsv", () => {
    it("creates a CSV download for notes with correct filename", () => {
      const { anchor } = setupAnchorMock();
      const notes: Note[] = [
        {
          id: "1",
          user_id: "u1",
          title: "My Note",
          content: "# Hello",
          created_at: "2024-01-01T00:00:00Z",
          updated_at: "2024-01-01T00:00:00Z",
        },
      ];

      exportNotesCsv(notes);

      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(anchor.click).toHaveBeenCalled();
      expect(anchor.download).toContain("keystone-notes");
    });
  });

  describe("exportHabitsCsv", () => {
    it("creates a CSV download for habits", () => {
      const { anchor } = setupAnchorMock();
      const habits: Habit[] = [
        {
          id: "1",
          user_id: "u1",
          name: "Read daily",
          target_frequency: "daily",
          created_at: "2024-01-01T00:00:00Z",
        },
      ];

      const logs: HabitLog[] = [
        { id: "h1", habit_id: "1", user_id: "u1", completed_on: "2024-01-01" },
      ];

      exportHabitsCsv(habits, logs);

      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(anchor.click).toHaveBeenCalled();
    });
  });

  describe("exportHabitLogsCsv", () => {
    it("creates a CSV download for habit logs", () => {
      const { anchor } = setupAnchorMock();
      const habits: Habit[] = [
        {
          id: "1",
          user_id: "u1",
          name: "Read daily",
          target_frequency: "daily",
          created_at: "2024-01-01T00:00:00Z",
        },
      ];

      const logs: HabitLog[] = [
        { id: "h1", habit_id: "1", user_id: "u1", completed_on: "2024-01-01" },
      ];

      exportHabitLogsCsv(habits, logs);

      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(anchor.click).toHaveBeenCalled();
    });
  });

  describe("exportAllJson", () => {
    it("creates a JSON download for everything with correct filename", () => {
      const { anchor } = setupAnchorMock();
      const bundle: ExportBundle = {
        tasks: [],
        notes: [],
        habits: [],
        habit_logs: [],
      };

      exportAllJson(bundle);

      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(anchor.click).toHaveBeenCalled();
      expect(anchor.download).toContain("keystone-export");
    });
  });
});
