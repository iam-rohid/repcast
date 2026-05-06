import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import RNToast, { ToastProps } from "react-native-toast-message";

export default function Toast({ ...props }: ToastProps) {
  const insets = useSafeAreaInsets();

  return <RNToast topOffset={insets.top} {...props} />;
}
