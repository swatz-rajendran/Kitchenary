import React from 'react'
import { View, StyleSheet } from 'react-native'
import { Appbar } from 'react-native-paper'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RecipeForm } from '../components/RecipeForm'
import { database } from '../database/database'
import { Recipe } from '../models/Recipe'

type RootStackParamList = {
  RecipesList: undefined
  RecipeDetail: { recipe: Recipe }
  CookingMode: { recipe: Recipe }
  AddRecipe: undefined
}

type AddRecipeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddRecipe'>

interface RecipeFormData {
  title: string
  prepTime: string
  servings: string
  ingredients: { name: string; quantity: string; unitType: string; isAsRequired: boolean }[]
  instructions: string
}

export const AddRecipeScreen: React.FC = () => {
  const navigation = useNavigation<AddRecipeScreenNavigationProp>()

  const handleSubmit = async (data: RecipeFormData) => {
    try {
      const recipeId = Date.now().toString()

      await database.write(async () => {
        // Create recipe
        const recipe = await database.collections.get('recipes').create((recipeRecord: any) => {
          recipeRecord.title = data.title
          recipeRecord.prep_time = data.prepTime ? parseInt(data.prepTime) : null
          recipeRecord.servings = data.servings ? parseInt(data.servings) : null
          recipeRecord.created_at = new Date().getTime()
          recipeRecord.updated_at = new Date().getTime()
        })

        // Add ingredients
        for (const ingredient of data.ingredients) {
          await database.collections.get('ingredients').create((ingredientRecord: any) => {
            ingredientRecord.recipe_id = recipe.id || recipeId
            ingredientRecord.name = ingredient.name
            ingredientRecord.amount = ingredient.isAsRequired ? 0 : parseFloat(ingredient.quantity) || 0
            ingredientRecord.unit_type = ingredient.unitType
            ingredientRecord.created_at = new Date().getTime()
            ingredientRecord.updated_at = new Date().getTime()
          })
        }

        // Store instructions as a single instruction record
        await database.collections.get('instructions').create((instructionRecord: any) => {
          instructionRecord.recipe_id = recipe.id || recipeId
          instructionRecord.step_number = 1
          instructionRecord.text = data.instructions
          instructionRecord.created_at = new Date().getTime()
          instructionRecord.updated_at = new Date().getTime()
        })
      })

      navigation.goBack()
    } catch (error) {
      console.error('Error saving recipe:', error)
      // TODO: Show error message to user
    }
  }

  const handleCancel = () => {
    navigation.goBack()
  }

  return (
    <>
      <Appbar.Header style={{ backgroundColor: '#FFFFFF' }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Add Recipe" titleStyle={{ fontSize: 18 }} />
      </Appbar.Header>
      <View style={styles.container}>
        <RecipeForm onSubmit={handleSubmit} onCancel={handleCancel} />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FFFF',
  },
})
