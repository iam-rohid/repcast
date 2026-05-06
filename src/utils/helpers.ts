import { Tables } from "@/types/database.types";

export const joinExercisesList = (
  exercises: Pick<Tables<"exercises">, "name">[],
  max = 5,
) => {
  if (exercises.length === 0) {
    return "No exercises";
  } else if (exercises.length === 1) {
    return exercises[0]!.name;
  } else if (exercises.length <= max + 1) {
    return [
      exercises
        .slice(0, exercises.length - 1)
        .map((ex) => ex.name)
        .join(", "),
      exercises[exercises.length - 1]!.name,
    ].join(" and ");
  } else {
    return [
      exercises
        .slice(0, max)
        .map((ex) => ex.name)
        .join(", "),
      `${exercises.slice(max).length} more`,
    ].join(" and ");
  }
};

export function getWorkoutDuration(
  startedAt: string,
  completedAt?: string | null,
): string {
  const ms = (completedAt ? new Date(completedAt) : new Date()).getTime() -
    new Date(startedAt).getTime();

  const totalMinutes = Math.floor(ms / 60000);

  if (totalMinutes < 1) {
    return `${Math.floor(ms / 1000)}s`;
  }

  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  return `${hours}h ${mins} min`;
}

export function formatClockTime(msec: number) {
  const hours = Math.floor(msec / (1000 * 60 * 60));
  msec -= hours * 1000 * 60 * 60;
  const minutes = Math.floor(msec / (1000 * 60));
  msec -= minutes * 1000 * 60;
  const seconds = Math.floor(msec / 1000);

  const formattedHours = hours.toString().padStart(2, "0");
  const formattedMinutes = minutes.toString().padStart(2, "0");
  const formattedSeconds = seconds.toString().padStart(2, "0");

  return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
}
