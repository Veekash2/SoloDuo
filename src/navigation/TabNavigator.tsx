import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../lib/theme';
import { SLText } from '../components/SLText';

import { HomeScreen } from '../screens/HomeScreen';
import { GatesScreen } from '../screens/GatesScreen';
import { TrainScreen } from '../screens/TrainScreen';
import { HunterScreen } from '../screens/HunterScreen';
import { ArmyScreen } from '../screens/ArmyScreen';

export type TabParamList = {
  Home: undefined;
  Gates: undefined;
  Train: undefined;
  Hunter: undefined;
  Army: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

type TabIconName = keyof typeof iconMap;

const iconMap = {
  Home: 'home',
  Gates: 'planet',
  Train: 'barbell',
  Hunter: 'person',
  Army: 'skull',
} as const;

const labelMap: Record<string, string> = {
  Home: 'BASE',
  Gates: 'GATES',
  Train: 'TRAIN',
  Hunter: 'HUNTER',
  Army: 'ARMY',
};

function TabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) + 25 }]}>
      {state.routes.map((route: any, index: number) => {
        const isFocused = state.index === index;
        const iconName = iconMap[route.name as TabIconName];
        const color = isFocused ? colors.blue400 : colors.textDim;

        return (
          <View
            key={route.key}
            style={styles.tabItem}
            onTouchEnd={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
            }}
          >
            {isFocused && <View style={styles.activeIndicator} />}
            <Ionicons name={iconName as any} size={22} color={color} />
            <SLText style={[styles.tabLabel, { color }]}>{labelMap[route.name]}</SLText>
          </View>
        );
      })}
    </View>
  );
}

export function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={props => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Gates" component={GatesScreen} />
      <Tab.Screen name="Train" component={TrainScreen} />
      <Tab.Screen name="Hunter" component={HunterScreen} />
      <Tab.Screen name="Army" component={ArmyScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59,130,246,0.2)',
    paddingTop: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: -8,
    width: 28,
    height: 2,
    backgroundColor: colors.blue400,
    borderRadius: 1,
    shadowColor: colors.blue400,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  tabLabel: {
    fontSize: 7,
    letterSpacing: 1.5,
    marginTop: 3,
    fontWeight: '700',
  },
});
