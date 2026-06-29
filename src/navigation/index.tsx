import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../lib/theme';
import { WorkoutMode } from '../types';

import { TabNavigator } from './TabNavigator';
import { QuestsScreen } from '../screens/QuestsScreen';
import { WorkoutActiveScreen } from '../screens/WorkoutActiveScreen';
import { DungeonScreen } from '../screens/DungeonScreen';
import { BossFightScreen } from '../screens/BossFightScreen';
import { StoryScreen } from '../screens/StoryScreen';
import { EventsScreen } from '../screens/EventsScreen';

export type RootStackParamList = {
  Tabs: undefined;
  Quests: undefined;
  WorkoutActive: { mode: WorkoutMode };
  DungeonDetail: { dungeonId: string };
  BossFight: { dungeonId: string };
  Story: undefined;
  Events: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AriseTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.blue500,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={AriseTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs"          component={TabNavigator}        options={{ animation: 'none' }} />
        <Stack.Screen name="Quests"        component={QuestsScreen}        options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="WorkoutActive" component={WorkoutActiveScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="DungeonDetail" component={DungeonScreen}       options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="BossFight"     component={BossFightScreen}     options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Story"         component={StoryScreen}         options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="Events"        component={EventsScreen}        options={{ animation: 'slide_from_bottom' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
