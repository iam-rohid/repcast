import { useTheme } from "@/providers/theme-provider";
import { Template } from "@/types";
import { joinExercisesList } from "@/utils/helpers";
import { formatDistanceToNow } from "date-fns";
import { LayoutGridIcon } from "lucide-react-native";
import { TouchableOpacity } from "react-native";
import Box from "./box";
import Text from "./text";

export function TemplateCard({ template }: { template: Template }) {
  const theme = useTheme();

  return (
    <TouchableOpacity>
      <Box
        bg="card"
        borderRadius="lg"
        flexDirection="row"
        alignItems="center"
        p="sm"
        pr="md"
        gap="md"
      >
        <Box
          bg="secondary"
          width={40}
          height={40}
          alignItems="center"
          justifyContent="center"
          borderRadius="md"
        >
          <LayoutGridIcon size={24} color={theme.colors.foreground} />
        </Box>
        <Box style={{ flex: 1 }}>
          <Box flexDirection="row" alignItems="center" gap="sm">
            <Text fontSize={16} fontWeight="600" color="foreground">
              {template.name}
            </Text>
            <Text color="mutedForeground">
              {formatDistanceToNow(template.created_at, { addSuffix: true })}
            </Text>
          </Box>
          <Text color="mutedForeground" style={{ marginTop: 2 }}>
            {joinExercisesList(template.exercises)}
          </Text>
        </Box>
      </Box>
    </TouchableOpacity>
  );
}

export function TemplateCardSkeleton() {
  return (
    <Box
      bg="card"
      borderRadius="lg"
      flexDirection="row"
      alignItems="center"
      p="sm"
      pr="md"
      gap="md"
    >
      <Box
        width={40}
        height={40}
        alignItems="center"
        justifyContent="center"
        borderRadius="md"
        bg="secondary"
      ></Box>
      <Box flex={1}>
        <Box height={18} bg="secondary" width="40%" borderRadius="md" />
        <Box
          height={16}
          bg="secondary"
          width="60%"
          borderRadius="md"
          style={{ marginTop: 4 }}
        />
      </Box>
    </Box>
  );
}
