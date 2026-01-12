import React, { useEffect, useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { Appbar } from 'react-native-paper'
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RecipeForm } from '../components/RecipeForm'
import { database } from '../database/database'
import { Alert } from 'react-native'

interface RecipeData {
  id: string
  title: string
  description?: string
  prep_time?: number
  servings?: number
}

interface IngredientData {
  id: string
  recipe_id: string
  name: string
  amount: number
  unit_type: string
}

interface InstructionData {
  id: string
  recipe_id: string
  step_number: number
  text: string
}

interface RecipeFormData {
  title: string
  prepTime: string
  servings: string
  ingredients: { name: string; quantity: string; unitType: string; isAsRequired: boolean }[]
  instructions: string
}

type RootStackParamList = {
  RecipesList: undefined
  RecipeDetail: { recipe: RecipeData }
  EditRecipe: { recipe: RecipeData }
  AddRecipe: undefined
}

type EditRecipeScreenRouteProp = RouteProp<RootStackParamList, 'EditRecipe'>
type EditRecipeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'EditRecipe'>

export const EditRecipeScreen: React.FC = () => {
  const route = useRoute<EditRecipeScreenRouteProp>()
  const navigation = useNavigation<EditRecipeScreenNavigationProp>()
  const { recipe } = route.params

  const [initialData, setInitialData] = useState<RecipeFormData | undefined>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadRecipeData = async () => {
      try {
        // Load ingredients
        const ingredientsCollection = database.collections.get('ingredients')
        const instructionsCollection = database.collections.get('instructions')

        const allIngredients = await ingredientsCollection.query().fetch()
        const allInstructions = await instructionsCollection.query().fetch()

        const recipeIngredients = allIngredients.filter((ing: any) => ing.recipe_id === recipe.id)
        const recipeInstructions = allInstructions.filter((inst: any) => inst.recipe_id === recipe.id)

        // Convert to form data format
        const formData: RecipeFormData = {
          title: recipe.title,
          prepTime: recipe.prep_time?.toString() || '',
          servings: recipe.servings?.toString() || '',
          ingredients: recipeIngredients.map((ing: any) => ({
            name: ing.name,
            quantity: ing.amount > 0 ? ing.amount.toString() : '',
            unitType: ing.unit_type || 'g',
            isAsRequired: ing.amount === 0 || ing.amount === null
          })),
          instructions: recipeInstructions.length > 0 ? recipeInstructions[0].text : ''
        }

        setInitialData(formData)
      } catch (error) {
        console.error('Error loading recipe for edit:', error)
        Alert.alert('Error', 'Failed to load recipe data')
        navigation.goBack()
      } finally {
        setLoading(false)
      }
    }

    loadRecipeData()
  }, [recipe.id])

  const handleSubmit = async (data: RecipeFormData) => {
    console.log('Starting recipe update...', data)
    try {
      // Get current data to verify the update
      const beforeData = await database.getAllData()
      console.log('Data before update:', beforeData)

      // Load fresh data
      await database.loadFromStorage()

      // Update recipe directly in the data array
      const recipeIndex = database.data.recipes.findIndex((r: any) => r.id === recipe.id)
      console.log('Recipe index found:', recipeIndex)
      if (recipeIndex !== -1) {
        database.data.recipes[recipeIndex] = {
          ...database.data.recipes[recipeIndex],
          title: data.title,
          prep_time: data.prepTime ? parseInt(data.prepTime) : null,
          servings: data.servings ? parseInt(data.servings) : null,
          updated_at: new Date().getTime()
        }
        console.log('Recipe updated:', database.data.recipes[recipeIndex])
      }

      // Replace ingredients for this recipe
      console.log('Replacing ingredients')
      database.data.ingredients = database.data.ingredients.filter((ing: any) => ing.recipe_id !== recipe.id)
      for (const ingredient of data.ingredients) {
        const newIngredient = {
          id: Date.now().toString() + Math.random(),
          recipe_id: recipe.id,
          name: ingredient.name,
          amount: ingredient.isAsRequired ? 0 : parseFloat(ingredient.quantity) || 0,
          unit_type: ingredient.unitType,
          created_at: new Date().getTime(),
          updated_at: new Date().getTime()
        }
        database.data.ingredients.push(newIngredient)
        console.log('Added ingredient:', newIngredient)
      }

      // Replace instructions for this recipe
      console.log('Replacing instructions')
      database.data.instructions = database.data.instructions.filter((inst: any) => inst.recipe_id !== recipe.id)
      const newInstruction = {
        id: Date.now().toString() + Math.random(),
        recipe_id: recipe.id,
        step_number: 1,
        text: data.instructions,
        created_at: new Date().getTime(),
        updated_at: new Date().getTime()
      }
      database.data.instructions.push(newInstruction)
      console.log('Added instruction:', newInstruction)

      // Save the updated data
      await database.saveToStorage()

      // Verify the update worked
      const afterData = await database.getAllData()
      console.log('Data after update:', afterData)

      Alert.alert('Success', 'Recipe updated successfully')
      navigation.goBack()
    } catch (error) {
      console.error('Error updating recipe:', error)
      Alert.alert('Error', 'Failed to update recipe')
    }
  }

  const handleCancel = () => {
    navigation.goBack()
  }

  if (loading) {
    return (
      <>
        <Appbar.Header style={{ backgroundColor: '#FFFFFF' }}>
          <Appbar.BackAction onPress={() => navigation.goBack()} />
          <Appbar.Content title="Edit Recipe" titleStyle={{ fontSize: 18 }} />
        </Appbar.Header>
        <View style={styles.loadingContainer}>
          {/* Loading state - data is being loaded */}
        </View>
      </>
    )
  }

  return (
    <>
      <Appbar.Header style={{ backgroundColor: '#FFFFFF' }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Edit Recipe" titleStyle={{ fontSize: 18 }} />
      </Appbar.Header>
      <View style={styles.container}>
        {initialData && (
          <RecipeForm
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        )}
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0FFFF',
  },
})
