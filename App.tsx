import React from 'react'
import { StatusBar } from 'expo-status-bar'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper'
import { RecipesListScreen } from './src/screens/RecipesListScreen'
import { RecipeDetailScreen } from './src/screens/RecipeDetailScreen'
import { AddRecipeScreen } from './src/screens/AddRecipeScreen'
import { EditRecipeScreen } from './src/screens/EditRecipeScreen'
import { CulinageLogo } from './src/components/CulinageLogo'
import { Platform } from 'react-native'

// Add visible scrollbars for web
if (Platform.OS === 'web') {
  const style = document.createElement('style')
  style.textContent = `
    /* Webkit scrollbars - make them always visible */
    ::-webkit-scrollbar {
      width: 16px !important;
      height: 16px !important;
    }
    ::-webkit-scrollbar-track {
      background: #f1f1f1 !important;
      border-radius: 8px !important;
    }
    ::-webkit-scrollbar-thumb {
      background: #888 !important;
      border-radius: 8px !important;
      border: 2px solid #f1f1f1 !important;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #555 !important;
    }
    ::-webkit-scrollbar-corner {
      background: #f1f1f1 !important;
    }

    /* Firefox scrollbars */
    * {
      scrollbar-width: auto !important;
      scrollbar-color: #888 #f1f1f1 !important;
    }

    /* Ensure scrollbars are always visible */
    html, body {
      overflow: auto !important;
    }

    /* Make sure buttons are always clickable */
    button, [role="button"] {
      cursor: pointer !important;
    }
  `
  document.head.appendChild(style)
}

const Stack = createStackNavigator()

// Custom theme for consistent branding
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#00CED1',        // Logo turquoise color
    primaryContainer: '#F0FFFF', // Light turquoise background
    secondary: '#00CED1',      // Consistent with primary
    tertiary: '#00CED1',       // Consistent with primary
    surface: '#FFFFFF',        // White cards
    surfaceVariant: '#F0FFFF', // Light turquoise for variants
    background: '#F0FFFF',     // Main background
    onPrimary: '#FFFFFF',      // White text on primary
    onSurface: '#000000',      // Black text on surfaces
    onBackground: '#000000',   // Black text on background
    outline: '#00CED1',        // Turquoise borders
    outlineVariant: '#B3E5E5', // Lighter turquoise for variants
  },
  roundness: 8, // Consistent border radius
}

export default function App() {
  console.log('App component rendering...')

  try {
    return (
      <PaperProvider theme={theme}>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="RecipesList">
            <Stack.Screen
              name="RecipesList"
              component={RecipesListScreen}
              options={{
                headerShown: false
              }}
            />
            <Stack.Screen
              name="RecipeDetail"
              component={RecipeDetailScreen}
              options={{
                headerShown: false
              }}
            />
            <Stack.Screen
              name="AddRecipe"
              component={AddRecipeScreen}
              options={{
                headerShown: false
              }}
            />
            <Stack.Screen
              name="EditRecipe"
              component={EditRecipeScreen}
              options={{
                headerShown: false
              }}
            />
          </Stack.Navigator>
          <StatusBar style="auto" />
        </NavigationContainer>
      </PaperProvider>
    )
  } catch (error) {
    console.error('Error in App component:', error)
    return null
  }
}
