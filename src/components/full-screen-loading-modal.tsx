import { ActivityIndicator, Modal } from "react-native";
import Box from "./box";

export default function FullScreenLoadingModal({
  visible,
}: {
  visible: boolean;
}) {
  return (
    <Modal transparent visible={visible}>
      <Box flex={1} alignItems="center" justifyContent="center" bg="overlay">
        <Box
          width={64}
          height={64}
          alignItems="center"
          justifyContent="center"
          borderRadius="md"
          bg="background"
        >
          <ActivityIndicator />
        </Box>
      </Box>
    </Modal>
  );
}
