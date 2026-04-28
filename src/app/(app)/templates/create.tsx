import { createTemplateAsync } from "@/api/templates";
import TemplateEditor from "@/components/template-editor";
import { useAuth } from "@/providers/auth-provider";
import TemplateEditorProvider from "@/providers/template-editor-provider";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React from "react";

export default function CreateTemplateScreen() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();

  const handleSave = async (
    name: Parameters<typeof createTemplateAsync>[1],
    exercises: Parameters<typeof createTemplateAsync>[2],
  ) => {
    if (!session) return;
    await createTemplateAsync(session.user.id, name, exercises);
    queryClient.invalidateQueries({ queryKey: ["templates"] });
    router.back();
  };

  return (
    <TemplateEditorProvider primaryButtonLabel="Create" onSave={handleSave}>
      <TemplateEditor />
    </TemplateEditorProvider>
  );
}
