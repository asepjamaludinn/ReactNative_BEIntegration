import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BlurView } from "expo-blur";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../../constants/Colors";

const TabItem = ({
  route,
  isFocused,
  onPress,
}: {
  route: any;
  isFocused: boolean;
  onPress: () => void;
}) => {
  const iconName =
    route.name === "home"
      ? "home"
      : route.name === "history"
        ? "filter"
        : route.name === "teams"
          ? "people"
          : "settings";

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-1 justify-center items-center"
    >
      <Ionicons
        name={isFocused ? iconName : (`${iconName}-outline` as any)}
        size={26}
        color={isFocused ? Colors.primary : Colors.textLight}
      />
      <Text
        className="font-poppins-semibold text-[11px] text-primary mt-0.5"
        style={{ opacity: isFocused ? 1 : 0 }}
      >
        {/* Mengambil huruf pertama dan membuatnya kapital */}
        {route.name.charAt(0).toUpperCase() + route.name.slice(1)}
      </Text>
    </TouchableOpacity>
  );
};

const CustomTabBar = ({ state, navigation }: BottomTabBarProps) => {
  return (
    <View
      // Konversi dari styles.tabBarContainer
      className="absolute bottom-8 left-5 right-5 h-[67px] rounded-[25px] shadow-lg shadow-black/10"
    >
      <BlurView
        intensity={95}
        tint="light"
        // Konversi dari styles.blurView
        className="flex-1 rounded-[25px] overflow-hidden flex-row"
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const onPress = () => {
            if (!isFocused) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabItem
              key={route.key}
              route={route}
              isFocused={isFocused}
              onPress={onPress}
            />
          );
        })}
      </BlurView>
    </View>
  );
};

export default CustomTabBar;
