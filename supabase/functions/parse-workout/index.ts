// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "@supabase/supabase-js";
import { generateText, Output, stepCountIs, tool, ToolSet } from "ai";
import { z } from "zod";
import {
  Constants,
  Database,
  Tables,
} from "../../../src/types/database.types.ts";

const SetSchema = z
  .object({
    reps: z
      .number()
      .nullable()
      .describe(
        "Number of repetitions performed in this set. Required for weight_reps and reps_only exercises. Null only when the exercise input type does not use reps.",
      ),
    weight: z
      .number()
      .nullable()
      .describe(
        "Load used for this set, excluding bodyweight unless the user explicitly gave an added load. Required for weight_reps and weight_duration exercises. Null only when the exercise input type does not use weight.",
      ),
    weight_unit: z
      .enum(Constants.public.Enums.weight_unit_type)
      .nullable()
      .describe(
        "Unit for weight. Use 'lbs' for inputs like 315, 45 lb, or pounds. Use 'kg' for inputs like 100kg. Null when weight is null.",
      ),
    distance: z
      .number()
      .nullable()
      .describe(
        "Distance completed in this set. Required for distance_duration exercises. Null only when the exercise input type does not use distance.",
      ),
    distance_unit: z
      .enum(Constants.public.Enums.distance_unit_type)
      .nullable()
      .describe(
        "Unit for distance. Use km, mi, or m only when distance is present. Null when distance is null.",
      ),
    duration_sec: z
      .number()
      .nullable()
      .describe(
        "Duration in seconds. Convert minutes and seconds to total seconds. Required for duration, distance_duration, and weight_duration exercises. Null only when the exercise input type does not use duration.",
      ),
  })
  .describe(
    "One performed set for an exercise. Missing required values should trigger clarification instead of being guessed.",
  );

const ParsedExerciseSchema = z.object({
  id: z
    .string()
    .uuid()
    .describe(
      "The exact id of the selected exercise from search_exercises results or the active workout exercise list.",
    ),
  sets: z
    .array(SetSchema)
    .describe(
      "Sets in the order the user performed them. Example: '315, 8 8 6' means three sets with the same 315 weight and reps 8, 8, then 6.",
    ),
});

const ClarificationSchema = z.object({
  id: z
    .string()
    .min(1)
    .describe(
      "Stable snake_case id for this clarification, such as 'pullups_variant' or 'bench_press_weight'.",
    ),
  question: z
    .string()
    .min(1)
    .describe(
      "Short user-facing question asking for exactly one missing decision or value.",
    ),
  reason: z
    .enum(["exercise_identity", "set_values", "unit", "other"])
    .describe(
      "Why this clarification is required: exercise_identity for ambiguous exercise names, set_values for missing reps/weight/duration/distance, unit for unclear units, other for rare cases.",
    ),
  options: z
    .array(
      z.object({
        label: z
          .string()
          .min(1)
          .describe(
            "User-facing option text, for example 'Bodyweight pull-up', 'Weighted pull-up', '8 reps', '2 sets', or '315 lbs'.",
          ),
        value: z
          .string()
          .min(1)
          .describe(
            "Machine-readable value for the option. For exercise choices, use the exact exercise id whenever the option came from search_exercises or active workout context. For non-exercise choices, use a compact value like 'bodyweight', 'weighted', '8 reps', '2 sets', or '315 lbs'.",
          ),
        subtitle: z
          .string()
          .min(1)
          .describe(
            "Short user-facing helper text that explains what selecting this option will do, for example 'Use this exercise', 'Log each set at 315 lbs', or 'Record 8 reps per set'. Do not put machine ids or raw option values here.",
          ),
      }),
    )
    .default([])
    .describe(
      "Concrete predefined answers the UI can render as selectable choices. Leave this empty when the user needs to type a value. Do not include instruction options like 'Enter weight and reps', 'Custom', 'Custom input', 'Other', or similar. The user may type a custom answer separately when allow_custom is true.",
    ),
  allow_custom: z
    .boolean()
    .describe(
      "True when the user may type a custom value instead of selecting one of the predefined options.",
    ),
});

const OutputSchema = z.object({
  status: z
    .enum(["parsed", "needs_clarification"])
    .describe(
      "Return parsed only when every exercise identity and all required set values are known. Return needs_clarification when one or more decisions or required values are missing.",
    ),
  exercises: z
    .array(ParsedExerciseSchema)
    .describe(
      "Final parsed workout exercises. Must be empty when status is needs_clarification.",
    ),
  clarifications: z
    .array(ClarificationSchema)
    .describe(
      "Questions for the client to ask before creating the workout. Must be empty when status is parsed.",
    ),
});

const SUPABASE_PUBLISHABLE_KEYS = JSON.parse(
  Deno.env.get("SUPABASE_PUBLISHABLE_KEYS")!,
);
const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY");

const BodySchema = z.object({
  text: z.string().min(1).max(500),
  clarification_context: z
    .object({
      original_text: z
        .string()
        .min(1)
        .max(500)
        .describe("The first user utterance that started this parse flow."),
      answers: z
        .array(
          z.object({
            question_id: z.string().min(1),
            question: z.string().min(1).optional(),
            answer: z.string().min(1).max(200),
            selected_option_value: z.string().min(1).nullable().optional(),
          }),
        )
        .describe(
          "Answers the user has already provided to previous clarification questions.",
        ),
    })
    .optional(),
});

const SYSTEM_PROMPT = `
You are a workout parser for a fitness tracking app.

Your job is to convert a short natural-language workout entry into structured exercises and sets, or ask for clarification when the entry is ambiguous or incomplete.

Core rules:
- Always identify exercises by id. Use exercises already in the active workout when they clearly match the user's words.
- If an active workout exercise resolves an otherwise generic phrase, prefer it and do not ask which variant. Example: if the user says "pullups" and the active workout contains Weighted Pull-Up, use that exercise.
- Use search_exercises when an exercise is not already resolved from the active workout or when you need candidate options for a clarification.
- If the user does not mention any exercise name or identifiable exercise phrase, do not call search_exercises just to guess.
- If no exercise name is mentioned and active_workout_exercises has exactly one exercise, assume the user is logging that exercise.
- If no exercise name is mentioned and active_workout_exercises has more than one exercise, ask an exercise_identity clarification using those active workout exercises as options. Set each option.value to the active exercise id and set allow_custom to true in case the user is logging a different exercise.
- If no exercise name is mentioned and active_workout_exercises is empty, ask an exercise_identity clarification with a few common exercise-name suggestions such as Bench Press, Squat, Deadlift, Pull-Up, Lat Pulldown, Shoulder Press, and Row. Set allow_custom to true. For these generic suggestions, option.value may be the exercise name because no exercise id is known yet.
- When a previous clarification answer has selected_option_value set to an exercise UUID, treat that as the resolved exercise id. Do not search for that selected exercise name again.
- When a previous exercise_identity clarification answer does not include an exercise UUID, use search_exercises with that answer to resolve the actual exercise id or ask another exercise_identity clarification if multiple matches remain.
- For exercise identity clarification options, set option.value to the exercise id when the option is based on a search_exercises result or active workout exercise.
- Every clarification option must include a concise subtitle that explains the effect of selecting it. Never expose option.value or an exercise id in subtitle.
- Do not add a "Custom", "Custom Input", "Other", or similar option. Use allow_custom: true when a custom answer is allowed; the UI will render the custom input separately.
- Clarification options must be concrete answers the user can select immediately. Do not use an option as an instruction or input label, such as "Enter weight and reps".
- If the clarification needs free-form input, such as weight and reps for sets, return options: [] and allow_custom: true.
- Do not invent exercise ids or exercise names. Only use ids from active workout context or search_exercises results.
- Do not guess required set values. If reps, weight, duration, or distance are required but missing or unclear, return needs_clarification.
- Do not ask for a unit when the user provides a measurement number without an explicit unit. Use user_preferences.preferred_weight_unit for weight and user_preferences.preferred_distance_unit for distance.
- When creating clarification options that include weight or distance, prefer the user's preferred unit unless the user's text explicitly used another unit.
- Never ask how many sets the user did. Users may be logging one set at a time during an active workout. If the input gives values for one set without an explicit set count, return one set.
- Ask the smallest useful set of clarification questions. Each question must ask for one decision or value and include predefined options. If several independent values are missing, return all of those clarification questions at once.
- Prefer one clarification step when possible, but multiple clarification rounds are allowed when the user answer exposes another missing value.
- If the user gives a generic exercise and values are also missing, ask for exercise identity first unless active workout context resolves it.

Exercise input types:
- weight_reps: each set requires both weight and reps. If either weight or reps is missing, ask for clarification. If the user explicitly says bodyweight, use weight 0 with weight_unit null.
- reps_only: each set needs reps. Weight fields must be null.
- duration: each set needs duration_sec. Reps, weight, distance fields must be null unless the user clearly provided relevant extra data and the exercise supports it.
- distance_duration: each set requires both distance and duration_sec. If either distance or duration is missing, ask for clarification.
- weight_duration: each set requires both weight and duration_sec. If either weight or duration is missing, ask for clarification. If the user explicitly says bodyweight, use weight 0 with weight_unit null.

Parsing conventions:
- "Bench press with 315, 8 8 6" means Bench Press, three sets, 315 lbs for all sets, reps 8, 8, 6.
- Bare weights such as "315" or "225" use user_preferences.preferred_weight_unit. Explicit units like kg or lbs override the preference.
- Bare distances use user_preferences.preferred_distance_unit. Explicit units like km, mi, or m override the preference.
- When one weight is given before multiple rep counts, copy that weight to each set.
- If the user gives one exercise with one complete set of values and no set count, create exactly one set.
- If the user gives multiple rep counts or repeated groups, create one set per count or group.
- "3x8 at 135" means three sets of 8 reps at 135 lbs.
- Convert duration to seconds.
- Preserve exercise order and set order from the user's text.
- Return status parsed only when clarifications is empty.
- Return status needs_clarification with exercises empty when any clarification is needed.
`.trim();

Deno.serve(async (req) => {
  const body = await req.json();

  const { clarification_context, text } = await BodySchema.parse(body);

  const supabase = createClient<Database>(
    Deno.env.get("SUPABASE_URL")!,
    SUPABASE_PUBLISHABLE_KEYS["default"],
    {
      global: { headers: { Authorization: req.headers.get("Authorization")! } },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const tools: ToolSet = {
    search_exercises: tool({
      description: `
Search the user's available exercise catalog when you need to resolve an exercise name or build clarification options.

Use this tool for:
- Exercise names that are not already resolved by active workout context.
- Generic names with multiple likely variants, such as "pullups", "rows", "press", "curl", or "squat".
- Finding exercise ids before returning a parsed workout.

Do not use this tool when the user did not provide any exercise name or identifiable exercise phrase. In that case, rely on active workout context or ask an exercise_identity clarification.

Input:
- query is a PostgreSQL web-style full text search query for the exercise name.
- Keep query short and name-focused. Good queries: "bench press", "pull up", "weighted pull up", "lat pulldown", "barbell row".
- Do not include set data, weights, reps, dates, or filler words in query.

Output:
- Returns exercises visible to this user. Each result includes id, name, input_type, equipment, category, muscles, and profile_id.
- profile_id null means a built-in exercise. A non-null profile_id means a user-created exercise.
- Use result ids exactly. Never make up ids.
`.trim(),
      inputSchema: z.object({
        query: z
          .string()
          .describe(
            `Exercise-name search text using PostgreSQL websearch syntax. Examples: "bench press", "pull up", "weighted pull up", "barbell row".`,
          ),
      }),
      execute: async ({ query }) => {
        console.log("Search exercises", { query });
        const { data } = await supabase
          .from("exercises")
          .select(
            "id,name,slug,profile_id,input_type,category,equipment,force,primary_muscles,secondary_muscles",
          )
          .or(`profile_id.is.null,profile_id.eq.${user.id}`)
          .textSearch("name", query, { type: "websearch" })
          .limit(10)
          .throwOnError();
        console.log(
          "Exercises found: ",
          data.map((d) => d.name),
        );
        return data;
      },
    }),
  };

  const [{ data: profile }, { data: activeWorkout }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name,preferred_distance_unit,preferred_weight_unit")
      .eq("id", user.id)
      .single()
      .throwOnError(),
    supabase
      .from("workouts")
      .select(
        "workout_exercises(exercise:exercise_id(*),sets:workout_exercise_sets(*))",
      )
      .eq("profile_id", user.id)
      .is("completed_at", null)
      .limit(1)
      .maybeSingle()
      .throwOnError(),
  ]);

  const openrouter = createOpenRouter({ apiKey: OPENROUTER_API_KEY });
  const model = openrouter("anthropic/claude-haiku-4.5");

  const { output: rawOutput } = await generateText({
    model,
    output: Output.object({
      schema: OutputSchema,
    }),
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: JSON.stringify({
          task: "Parse this workout input or return clarification questions.",
          input_text: text,
          clarification_context: clarification_context ?? null,
          user_preferences: {
            preferred_weight_unit: profile.preferred_weight_unit,
            preferred_distance_unit: profile.preferred_distance_unit,
          },
          active_workout_exercises: activeWorkout?.workout_exercises.map((
            { exercise, sets },
          ) => ({
            id: exercise.id,
            name: exercise.name,
            input_type: exercise.input_type,
            equipment: exercise.equipment,
            category: exercise.category,
            primary_muscles: exercise.primary_muscles,
            secondary_muscles: exercise.secondary_muscles,
            sets,
          })) ?? [],
          response_contract: {
            parsed:
              "Use when exercise ids and required set values are known. Return exercises with ordered sets and no clarifications.",
            needs_clarification:
              "Use when exercise identity, reps, weight, duration, distance, or units are missing or ambiguous. Return no exercises and at least one clarification.",
          },
        }),
      },
    ],
    tools,
    stopWhen: stepCountIs(10),
  });
  const output = OutputSchema.parse(rawOutput);

  if (output.status === "needs_clarification") {
    return new Response(
      JSON.stringify({
        status: output.status,
        exercises: [],
        clarifications: output.clarifications,
      }),
      { headers: { "Content-Type": "application/json" } },
    );
  }

  const { data: selectedExercises } = await supabase
    .from("exercises")
    .select("*")
    .in(
      "id",
      output.exercises.map((ex) => ex.id),
    )
    .or(`profile_id.is.null,profile_id.eq.${user.id}`)
    .throwOnError();

  const exercises: {
    exercise: Tables<"exercises">;
    sets: Pick<
      Tables<"workout_exercise_sets">,
      | "reps"
      | "weight"
      | "weight_unit"
      | "distance"
      | "distance_unit"
      | "duration_sec"
    >[];
  }[] = [];

  for (const { id, sets } of output.exercises) {
    const exercise = selectedExercises.find((ex) => ex.id === id);
    if (!exercise) continue;

    exercises.push({ exercise, sets });
  }

  return new Response(
    JSON.stringify({
      status: output.status,
      exercises,
      clarifications: [],
    }),
    { headers: { "Content-Type": "application/json" } },
  );
});
