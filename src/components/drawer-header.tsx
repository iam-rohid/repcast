import Ionicons from "@expo/vector-icons/Ionicons";
import { DrawerHeaderProps } from "@react-navigation/drawer";
import { getHeaderTitle } from "@react-navigation/elements";
import { ReactNode } from "react";
import Header, { HeaderIconButton } from "./header";

export default function DrawerHeader({
  navigation,
  route,
  options,
  headerBottom,
}: DrawerHeaderProps & {
  headerBottom?: () => ReactNode;
}) {
  const title = getHeaderTitle(options, route.name);

  return (
    <Header
      title={title}
      headerLeft={(props) => (
        <>
          <HeaderIconButton onPress={() => navigation.toggleDrawer()}>
            {(props) => <Ionicons name="menu" {...props} />}
          </HeaderIconButton>
          {options.headerLeft?.({
            canGoBack: false,
            ...props,
          })}
        </>
      )}
      // headerRight={options.headerRight}
      // searchOptions={options.headerSearchBarOptions}
      headerBottom={headerBottom}
    />
  );
}
