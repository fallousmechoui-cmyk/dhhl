/**
 * useStep.ts — the main hook for form pages
 *
 * Combines heartbeat + form submission + routing into a single hook.
 * Use this on any page that has a form the visitor fills out.
 *
 * Usage:
 *   const { submit, isLoading, error } = useStep({
 *     stage: 'Billing',       // current stage
 *     nextStage: 'CC',        // where to go if poll times out
 *     timeoutSeconds: 30,     // how long to poll for backend decision
 *   });
 *
 *   <form onSubmit={(e) => { e.preventDefault(); submit(formData); }}>
 *
 * What happens when submit() is called:
 *   1. POSTs formData to /api/ingest with the current stage
 *   2. Waits for the backend to decide the next step (polls /api/navigation)
 *   3. Navigates to the next page using StageToRound mapping
 */
"use client";

import { useState } from "react";
import { Stage, StageToRound } from "../index";
import { submitData } from "./submitData";
import { useHeartbeat } from "./useHeartbeat";
import { useAppRouter } from "./useSlug";

interface UseStepOptions {
  stage: Stage;
  nextStage: Stage;
  timeoutSeconds?: number;
}

export function useStep({
  stage,
  nextStage,
  timeoutSeconds = 30,
}: UseStepOptions) {
  const router = useAppRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Heartbeat runs automatically while this page is mounted
  useHeartbeat(stage);

  const submit = async (formData: Record<string, any>) => {
    setIsLoading(true);
    setError(null);

    try {
      const resultStage = await submitData({
        currentStage: stage,
        nextStage,
        data: formData,
        timeoutSeconds,
      });

      const route = StageToRound[resultStage];
      if (route === undefined) {
        console.error(`Unknown stage returned: ${resultStage}`);
        return;
      }
      if (route) router.push(route);

      return resultStage;
    } catch (err) {
      console.error("Submission failed", err);
      setError(err instanceof Error ? err : new Error("Submission failed"));
    } finally {
      setIsLoading(false);
    }
  };

  return { submit, isLoading, error };
}
