import { getTemplatesAsync } from "@/api/templates";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  FolderIcon,
} from "lucide-react-native";
import pluralize from "pluralize";
import { Fragment, useState } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import Box from "./box";
import { TemplateCard, TemplateCardSkeleton } from "./template-card";
import Text from "./text";

export function FolderCard({
  folder,
}: {
  folder: { id: string; name: string; order: number; templatesCount: number };
}) {
  const [expanded, setExpanded] = useState(false);
  const theme = useTheme();
  const { session } = useAuth();
  const templatesQuery = useQuery({
    queryKey: ["templates", folder.id, session?.user.id],
    queryFn: async () =>
      getTemplatesAsync(session!.user.id, { folderId: folder.id }),
    enabled: expanded,
  });

  return (
    <Box
      bg="card"
      borderWidth={StyleSheet.hairlineWidth}
      borderColor="border"
      borderRadius="lg"
      overflow="hidden"
    >
      <TouchableOpacity onPress={() => setExpanded(!expanded)}>
        <Box p="sm" pr="md" gap="md" flexDirection="row" alignItems="center">
          <Box
            width={40}
            height={40}
            alignItems="center"
            justifyContent="center"
            borderRadius="md"
            bg="secondary"
          >
            <FolderIcon size={24} color={theme.colors.foreground} />
          </Box>
          <Box style={{ flex: 1 }}>
            <Box flexDirection="row" alignItems="center" gap="sm">
              <Text fontSize={16} fontWeight="600" color="foreground">
                {folder.name}
              </Text>
            </Box>
            <Text color="mutedForeground" style={{ marginTop: 2 }}>
              {folder.templatesCount}{" "}
              {pluralize("template", folder.templatesCount)}
            </Text>
          </Box>

          {expanded ? (
            <ChevronDownIcon color={theme.colors.foreground} size={20} />
          ) : (
            <ChevronRightIcon color={theme.colors.foreground} size={20} />
          )}
        </Box>
      </TouchableOpacity>
      {expanded ? (
        <Box borderTopWidth={StyleSheet.hairlineWidth} borderColor="border">
          {templatesQuery.isPending ? (
            Array.from({ length: 3 })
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
      ) : null}
    </Box>
  );
}
