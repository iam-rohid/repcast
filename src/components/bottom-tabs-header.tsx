import { BottomTabHeaderProps } from "@react-navigation/bottom-tabs";
import { getHeaderTitle } from "@react-navigation/elements";
import { ReactNode } from "react";
import Header from "./header";

export default function BottomTabsHeader({
  navigation,
  route,
  options,
  headerBottom,
}: BottomTabHeaderProps & {
  headerBottom?: () => ReactNode;
}) {
  const title = getHeaderTitle(options, route.name);

  return (
    <Header
      title={title}
      headerLeft={(props) => (
        <>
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
