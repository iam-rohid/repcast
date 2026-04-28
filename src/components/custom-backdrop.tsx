import { BottomSheetBackdrop } from "@gorhom/bottom-sheet";

export default function CustomBackdrop(props: any) {
  return (
    <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={1} />
  );
}
