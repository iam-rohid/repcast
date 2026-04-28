import { getTemplatesAsync } from "@/api/templates";
import Box from "@/components/box";
import Text from "@/components/text";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { supabase } from "@/utils/supabase";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { FolderPlusIcon, PlusIcon } from "lucide-react-native";
import React, { Fragment } from "react";
import { Alert, StyleSheet, TouchableOpacity } from "react-native";
import { FolderCard } from "./folder-card";
import { TemplateCard, TemplateCardSkeleton } from "./template-card";

export function TemplatesList() {
  const theme = useTheme();
  const { session } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const templatesQuery = useQuery({
    queryKey: ["templates", session?.user.id],
    queryFn: () => getTemplatesAsync(session!.user.id),
  });

  const foldersQuery = useQuery({
    queryKey: ["folders", session?.user.id],
    queryFn: async () => {
      const { error, data } = await supabase
        .from("folders")
        .select("id, name, order, templates(count)")
        .eq("profile_id", session!.user.id)
        .order("order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) {
        throw new Error(error.message);
      }
      return data.map((folder) => ({
        id: folder.id,
        name: folder.name,
        order: folder.order,
        templatesCount: folder.templates[0]?.count ?? 0,
      }));
    },
  });

  const onCreateFolder = () => {
    Alert.prompt(
      "Create Folder",
      undefined,
      [
        {
          style: "cancel",
          text: "Cancel",
        },
        {
          style: "default",
          text: "Create Folder",
          onPress: async (value?: string) => {
            console.log(value);
            if (value && session?.user.id) {
              await supabase.from("folders").insert({
                name: value,
                order: 1,
                profile_id: session!.user.id,
              });
              queryClient.invalidateQueries({
                queryKey: ["folders"],
              });
            }
          },
        },
      ],
      "plain-text",
    );
  };

  return (
    <Box gap="sm">
      <Box flexDirection="row" alignItems="center" gap="md">
        <Box flex={1}>
          <Text variant="sectionTitle" numberOfLines={1}>
            My Templates
          </Text>
        </Box>
        <TouchableOpacity onPress={onCreateFolder}>
          <Box
            width={32}
            height={32}
            alignItems="center"
            justifyContent="center"
            bg="muted"
            borderRadius="md"
          >
            <FolderPlusIcon size={18} color={theme.colors.foreground} />
          </Box>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push("/templates/create")}>
          <Box
            width={32}
            height={32}
            alignItems="center"
            justifyContent="center"
            bg="muted"
            borderRadius="md"
          >
            <PlusIcon size={18} color={theme.colors.foreground} />
          </Box>
        </TouchableOpacity>
      </Box>
      <Box gap="sm">
        {foldersQuery.data?.map((folder) => (
          <FolderCard key={folder.id} folder={folder} />
        ))}

        <Box
          borderWidth={StyleSheet.hairlineWidth}
          borderColor="border"
          borderRadius="lg"
          bg="card"
        >
          {templatesQuery.isPending ? (
            Array.from({ length: 5 })
              .fill(1)
              .map((_, i) => <TemplateCardSkeleton key={i} />)
          ) : templatesQuery.isError ? (
            <Text>{templatesQuery.error.message}</Text>
          ) : templatesQuery.data.length === 0 ? (
            <Box p="lg">
              <Text color="mutedForeground" textAlign="center">
                No templates.
              </Text>
            </Box>
          ) : (
            templatesQuery.data.map((template, i) => (
              <Fragment key={template.id}>
                <TemplateCard key={template.id} template={template} />
                {i < templatesQuery.data.length - 1 ? (
                  <Box
                    style={{
                      paddingLeft: theme.spacing.md + theme.spacing.sm + 40,
                    }}
                  >
                    <Box height={1} bg="border" />
                  </Box>
                ) : null}
              </Fragment>
            ))
          )}
        </Box>
      </Box>
    </Box>
  );
}
