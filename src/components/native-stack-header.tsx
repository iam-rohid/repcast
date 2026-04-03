import Ionicons from "@expo/vector-icons/Ionicons";
import { getHeaderTitle } from "@react-navigation/elements";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { ReactNode } from "react";
import Header, { HeaderIconButton } from "./header";

export default function NativeStackHeader({
  navigation,
  route,
  options,
  back,
  headerBottom,
}: NativeStackHeaderProps & {
  headerBottom?: () => ReactNode;
}) {
  const title = getHeaderTitle(options, route.name);
  const isModal =
    options.presentation !== undefined && options.presentation !== "card";

  return (
    <Header
      title={title}
      presentation={options.presentation}
      headerLeft={(props) => (
        <>
          {back ? (
            <HeaderIconButton onPress={() => navigation.goBack()}>
              {(props) => (
                <Ionicons name={isModal ? "close" : "arrow-back"} {...props} />
              )}
            </HeaderIconButton>
          ) : null}
          {options.headerLeft?.({
            canGoBack: !!back,
            href: back?.href,
            label: back?.title,
            ...props,
          })}
        </>
      )}
      headerRight={options.headerRight}
      searchOptions={options.headerSearchBarOptions}
      headerBottom={headerBottom}
    />
  );
}
