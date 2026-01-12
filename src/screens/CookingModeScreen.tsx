import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView } from 'react-native'
import { Text } from 'react-native-paper'
import { RouteProp, useRoute } from '@react-navigation/native'
import { StepByStepSwiper } from '../components/StepByStepSwiper'
import { database } from '../database/database'

interface RecipeData {
  id: string
  title: string
  description?: string
  prep_time?: number
  servings?: number
}

interface InstructionData {
  id: string
  recipe_id: string
  step_number: number
  text: string
  image_path?: string
}

type RootStackParamList = {
  RecipesList: undefined
  RecipeDetail: { recipe: RecipeData }
  CookingMode: { recipe: RecipeData }
  AddRecipe: undefined
}

type CookingModeScreenRouteProp = RouteProp<RootStackParamList, 'CookingMode'>

export const CookingModeScreen: React.FC = () => {
  const route = useRoute<CookingModeScreenRouteProp>()
  const { recipe } = route.params

  const [instructions, setInstructions] = useState<InstructionData[]>([])

  useEffect(() => {
    const loadInstructions = async () => {
      const instructionsCollection = database.collections.get('instructions')
      const allInstructions = await instructionsCollection.query().fetch()
      const recipeInstructions = allInstructions.filter((inst: any) => inst.recipe_id === recipe.id)
      setInstructions(recipeInstructions.sort((a: any, b: any) => a.step_number - b.step_number))
    }

    loadInstructions()
  }, [recipe.id])

  // For now, just display the instructions as text
  // TODO: Implement proper cooking mode with step-by-step navigation
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{recipe.title}</Text>
      {instructions.length > 0 && (
        <Text style={styles.instructions}>
          {instructions[0].text}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  instructions: {
    fontSize: 16,
    lineHeight: 24,
  },
})
