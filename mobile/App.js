import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import InventoryScreen from './src/screens/InventoryScreen';
import PostGeneratorScreen from './src/screens/PostGeneratorScreen';
import ChatHistoryScreen from './src/screens/ChatHistoryScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Inventory: { focused: 'cube', unfocused: 'cube-outline' },
  Posts: { focused: 'megaphone', unfocused: 'megaphone-outline' },
  Chat: { focused: 'chatbubble-ellipses', unfocused: 'chatbubble-ellipses-outline' },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: '#f9fafb', elevation: 0, shadowOpacity: 0 },
            headerTitleStyle: { fontWeight: '700', color: '#111827' },
            headerTitle: route.name === 'Posts' ? 'Post Generator' : route.name,
            tabBarIcon: ({ focused, color, size }) => {
              const icons = TAB_ICONS[route.name];
              const iconName = focused ? icons.focused : icons.unfocused;
              return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#f59e0b',
            tabBarInactiveTintColor: '#9ca3af',
            tabBarStyle: {
              backgroundColor: '#fff',
              borderTopColor: '#e5e7eb',
              paddingBottom: 4,
              height: 56,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '600',
            },
          })}
        >
          <Tab.Screen name="Inventory" component={InventoryScreen} />
          <Tab.Screen name="Posts" component={PostGeneratorScreen} />
          <Tab.Screen name="Chat" component={ChatHistoryScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
