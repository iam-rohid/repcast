import { useTheme } from "@react-navigation/native";

export const useIsDark = () => {
  const { dark } = useTheme();
  return dark;
};
