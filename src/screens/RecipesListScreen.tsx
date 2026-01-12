import React, { useState, useCallback } from 'react'
import { View, StyleSheet, FlatList, Alert, Platform } from 'react-native'
import { FAB, Text, Button, Checkbox, IconButton, Appbar } from 'react-native-paper'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RecipeCard } from '../components/RecipeCard'
import { CulinageLogo } from '../components/CulinageLogo'
import { database } from '../database/database'

interface RecipeData {
  id: string
  title: string
  description?: string
  prep_time?: number
  servings?: number
}

type RootStackParamList = {
  RecipesList: undefined
  RecipeDetail: { recipe: RecipeData }
  CookingMode: { recipe: RecipeData }
  AddRecipe: undefined
}

type RecipesListScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RecipesList'>

export const RecipesListScreen: React.FC = () => {
  console.log('RecipesListScreen rendering...')
  const navigation = useNavigation<RecipesListScreenNavigationProp>()
  const [recipes, setRecipes] = useState<RecipeData[]>([])
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectedRecipes, setSelectedRecipes] = useState<Set<string>>(new Set())

  const loadRecipes = useCallback(async () => {
    console.log('Loading recipes...')
    try {
      const recipesCollection = database.collections.get('recipes')
      const allRecipes = await recipesCollection.query().fetch()
      console.log('Recipes loaded:', allRecipes)
      setRecipes(allRecipes)
    } catch (error) {
      console.error('Error loading recipes:', error)
    }
  }, [])

  useFocusEffect(
    useCallback(() => {
      console.log('RecipesListScreen focused, reloading recipes')
      loadRecipes()
    }, [loadRecipes])
  )

  const handleRecipePress = (recipe: RecipeData) => {
    navigation.navigate('RecipeDetail', { recipe })
  }

  const handleAddRecipe = () => {
    navigation.navigate('AddRecipe')
  }

  const handleToggleSelectionMode = () => {
    setIsSelecting(!isSelecting)
    setSelectedRecipes(new Set())
  }

  const handleRecipeSelect = (recipeId: string) => {
    const newSelected = new Set(selectedRecipes)
    if (newSelected.has(recipeId)) {
      newSelected.delete(recipeId)
    } else {
      newSelected.add(recipeId)
    }
    setSelectedRecipes(newSelected)
  }

  const handleBulkDownload = async () => {
    if (selectedRecipes.size === 0) {
      Alert.alert('No Selection', 'Please select at least one recipe to download.')
      return
    }

    if (Platform.OS !== 'web') {
      Alert.alert('Download', 'Bulk download is available on web version')
      return
    }

    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF()
      let yPosition = 20

      // Get selected recipes data
      const selectedRecipeData = recipes.filter(recipe => selectedRecipes.has(recipe.id))

      for (let i = 0; i < selectedRecipeData.length; i++) {
        const recipe = selectedRecipeData[i]

        // Add page break for recipes after the first
        if (i > 0) {
          doc.addPage()
          yPosition = 20
        }

        // Title
        doc.setFontSize(20)
        doc.setFont('helvetica', 'bold')
        const titleLines = doc.splitTextToSize(recipe.title, 180)
        doc.text(titleLines, 20, yPosition)
        yPosition += titleLines.length * 7 + 10

        // Prep time and servings
        doc.setFontSize(12)
        doc.setFont('helvetica', 'normal')
        let infoText = ''
        if (recipe.prep_time) infoText += `Prep Time: ${recipe.prep_time} min`
        if (recipe.servings) infoText += `${infoText ? ' | ' : ''}Servings: ${recipe.servings}`
        if (infoText) {
          doc.text(infoText, 20, yPosition)
          yPosition += 10
        }

        // Get ingredients
        const ingredientsCollection = database.collections.get('ingredients')
        const allIngredients = await ingredientsCollection.query().fetch()
        const recipeIngredients = allIngredients.filter((ing: any) => ing.recipe_id === recipe.id)

        // Ingredients section
        if (recipeIngredients.length > 0) {
          doc.setFontSize(16)
          doc.setFont('helvetica', 'bold')
          doc.text('Ingredients', 20, yPosition)
          yPosition += 10

          doc.setFontSize(12)
          doc.setFont('helvetica', 'normal')
          recipeIngredients.forEach((ingredient: any) => {
            const ingredientText = `• ${ingredient.amount > 0 ? `${ingredient.amount} ${ingredient.unit_type} ` : ''}${ingredient.name}`
            const lines = doc.splitTextToSize(ingredientText, 170)
            if (yPosition + lines.length * 5 > 280) {
              doc.addPage()
              yPosition = 20
            }
            doc.text(lines, 30, yPosition)
            yPosition += lines.length * 5 + 2
          })
          yPosition += 10
        }

        // Get instructions
        const instructionsCollection = database.collections.get('instructions')
        const allInstructions = await instructionsCollection.query().fetch()
        const recipeInstructions = allInstructions.filter((inst: any) => inst.recipe_id === recipe.id)

        // Instructions section
        if (recipeInstructions.length > 0) {
          doc.setFontSize(16)
          doc.setFont('helvetica', 'bold')
          const instructionsTitle = 'Instructions'
          if (yPosition + 10 > 280) {
            doc.addPage()
            yPosition = 20
          }
          doc.text(instructionsTitle, 20, yPosition)
          yPosition += 10

          doc.setFontSize(12)
          doc.setFont('helvetica', 'normal')
          const instructionLines = doc.splitTextToSize(recipeInstructions[0].text, 170)
          instructionLines.forEach((line: string) => {
            if (yPosition + 5 > 280) {
              doc.addPage()
              yPosition = 20
            }
            doc.text(line, 20, yPosition)
            yPosition += 5
          })
        }
      }

      // Download the PDF
      const fileName = `kitchenary_recipes_${new Date().toISOString().split('T')[0]}.pdf`
      doc.save(fileName)
      Alert.alert('Download Complete', `Downloaded ${selectedRecipes.size} recipe(s) as PDF.`)

      // Exit selection mode
      setIsSelecting(false)
      setSelectedRecipes(new Set())

    } catch (error) {
      console.error('Error creating bulk PDF:', error)
      Alert.alert('Error', 'Failed to create PDF. Please try again.')
    }
  }

  const handleBulkDelete = () => {
    if (selectedRecipes.size === 0) {
      Alert.alert('No Selection', 'Please select at least one recipe to delete.')
      return
    }

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Are you sure you want to delete ${selectedRecipes.size} recipe(s)? This action cannot be undone.`)
      if (confirmed) {
        performBulkDelete()
      }
    } else {
      Alert.alert(
        'Delete Recipes',
        `Are you sure you want to delete ${selectedRecipes.size} recipe(s)? This action cannot be undone.`,
        [
          {
            text: 'Cancel',
            style: 'cancel'
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: performBulkDelete
          }
        ]
      )
    }
  }

  const performBulkDelete = async () => {
    try {
      console.log('Starting bulk delete operation for recipes:', Array.from(selectedRecipes))

      // Delete all selected recipes and their related data
      for (const recipeId of selectedRecipes) {
        await database.deleteRecord('recipes', recipeId)
        await database.deleteWhere('ingredients', (ing: any) => ing.recipe_id === recipeId)
        await database.deleteWhere('instructions', (inst: any) => inst.recipe_id === recipeId)
      }

      // Reload recipes to reflect changes
      await loadRecipes()

      if (Platform.OS === 'web') {
        alert(`Successfully deleted ${selectedRecipes.size} recipe(s).`)
      } else {
        Alert.alert('Success', `Deleted ${selectedRecipes.size} recipe(s).`)
      }

      // Exit selection mode
      setIsSelecting(false)
      setSelectedRecipes(new Set())

    } catch (error) {
      console.error('Error bulk deleting recipes:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'

      if (Platform.OS === 'web') {
        alert(`Failed to delete recipes: ${errorMessage}`)
      } else {
        Alert.alert('Error', `Failed to delete recipes: ${errorMessage}`)
      }
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <CulinageLogo size={48} variant="inline" style={styles.inlineLogo} />
        <Text style={styles.appName}>Kitchenary</Text>
        {!isSelecting && (
          <Button
            mode="outlined"
            onPress={handleToggleSelectionMode}
            style={styles.selectButton}
            labelStyle={styles.selectButtonText}
          >
            Select
          </Button>
        )}
      </View>

      {isSelecting && (
        <View style={styles.selectionHeader}>
          <Text style={styles.selectionText}>
            {selectedRecipes.size} of {recipes.length} selected
          </Text>
          <View style={styles.selectionButtons}>
            <IconButton
              icon="download"
              size={24}
              onPress={handleBulkDownload}
              disabled={selectedRecipes.size === 0}
              style={styles.iconButton}
            />
            <IconButton
              icon="delete"
              size={24}
              onPress={handleBulkDelete}
              disabled={selectedRecipes.size === 0}
              style={styles.iconButton}
            />
            <IconButton
              icon="close"
              size={24}
              onPress={handleToggleSelectionMode}
              style={styles.iconButton}
            />
          </View>
        </View>
      )}
      <FlatList
        data={recipes}
        renderItem={({ item }) => (
          <View style={styles.recipeItem}>
            {isSelecting && (
              <Checkbox
                status={selectedRecipes.has(item.id) ? 'checked' : 'unchecked'}
                onPress={() => handleRecipeSelect(item.id)}
                color="#00CED1"
              />
            )}
            <View style={isSelecting ? styles.recipeCardSelecting : styles.recipeCardNormal}>
              <RecipeCard
                recipe={item}
                onPress={isSelecting ? () => handleRecipeSelect(item.id) : () => handleRecipePress(item)}
              />
            </View>
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <Text style={styles.footerText}>Recipes: {recipes.length} items</Text>
        }
      />
      <FAB
        icon="plus"
        onPress={handleAddRecipe}
        style={styles.fab}
        color="#FFFFFF"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F0FFFF',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  inlineLogo: {
    marginRight: 8,
  },
  logo: {
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00CED1',
    marginBottom: 0,
    marginTop: 4,
  },
  header: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subheader: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    color: '#666',
  },
  list: {
    paddingBottom: 80,
  },
  footerText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 32,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#00CED1',
  },
  selectButton: {
    position: 'absolute',
    right: 0,
    borderColor: '#00CED1',
  },
  selectButtonText: {
    color: '#00CED1',
  },
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#00CED1',
  },
  selectionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  selectionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelButton: {
    borderColor: '#666',
  },
  downloadButton: {
    backgroundColor: '#00CED1',
  },
  recipeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recipeCardSelecting: {
    flex: 1,
    marginLeft: 8,
  },
  recipeCardNormal: {
    width: '100%',
  },
  iconButton: {
    margin: 0,
  },
})
