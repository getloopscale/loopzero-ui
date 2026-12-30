/** The things a bot can be busy with that the face can act out. */
export const BOT_FACE_ACTIVITIES = [
  "search",
  "read",
  "document",
  "tasks",
  "records",
  "calendar",
  "email",
  "message",
  "call",
  "code",
  "connect",
  "routine",
  "progress",
  "approval",
  "done",
] as const;

export type BotFaceActivity = (typeof BOT_FACE_ACTIVITIES)[number];

/** Where the head goes to leave room: beside a card, above something wide, or in the middle. */
export type ActivityStage = "beside" | "above" | "middle";

const STAGE: Partial<Record<BotFaceActivity, ActivityStage>> = {
  records: "above",
  progress: "above",
  connect: "above",
  call: "middle",
  search: "middle",
};

export const stageOf = (activity: BotFaceActivity): ActivityStage => STAGE[activity] ?? "beside";

/** Below this many pixels the scene cannot be read, so the face shows its mood alone. */
export const SMALLEST_WITH_ACTIVITY = 36;
