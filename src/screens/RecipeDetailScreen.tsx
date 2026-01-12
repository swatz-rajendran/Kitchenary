import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native'
import { Text, Card, Title, Paragraph, Button, Chip, Appbar } from 'react-native-paper'
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { database } from '../database/database'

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

type RootStackParamList = {
  RecipesList: undefined
  RecipeDetail: { recipe: RecipeData }
  CookingMode: { recipe: RecipeData }
  AddRecipe: undefined
  EditRecipe: { recipe: RecipeData }
}

type RecipeDetailScreenRouteProp = RouteProp<RootStackParamList, 'RecipeDetail'>
type RecipeDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RecipeDetail'>

export const RecipeDetailScreen: React.FC = () => {
  const route = useRoute<RecipeDetailScreenRouteProp>()
  const navigation = useNavigation<RecipeDetailScreenNavigationProp>()
  const { recipe } = route.params

  const [ingredients, setIngredients] = useState<IngredientData[]>([])
  const [instructions, setInstructions] = useState<InstructionData[]>([])

  useEffect(() => {
    const loadData = async () => {
      const ingredientsCollection = database.collections.get('ingredients')
      const instructionsCollection = database.collections.get('instructions')

      const allIngredients = await ingredientsCollection.query().fetch()
      const allInstructions = await instructionsCollection.query().fetch()

      const recipeIngredients = allIngredients.filter((ing: any) => ing.recipe_id === recipe.id)
      const recipeInstructions = allInstructions.filter((inst: any) => inst.recipe_id === recipe.id)

      setIngredients(recipeIngredients)
      setInstructions(recipeInstructions.sort((a: any, b: any) => a.step_number - b.step_number))
    }

    loadData()
  }, [recipe.id])

  const handleStartCooking = () => {
    navigation.navigate('CookingMode', { recipe })
  }

  const handleEdit = () => {
    navigation.navigate('EditRecipe', { recipe })
  }

  const handleDelete = () => {
    console.log('handleDelete called for recipe:', recipe.id)

    if (Platform.OS === 'web') {
      // Use browser's native confirm dialog for web
      const confirmed = window.confirm(`Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`)
      console.log('User confirmation result:', confirmed)

      if (confirmed) {
        performDelete()
      } else {
        console.log('Delete cancelled by user')
      }
    } else {
      // Use React Native Alert for mobile
      Alert.alert(
        'Delete Recipe',
        `Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => console.log('Delete cancelled')
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: performDelete
          }
        ]
      )
    }
  }

  const performDelete = async () => {
    console.log('Starting delete operation for recipe:', recipe.id)
    try {
      // Get data before deletion
      const beforeData = await database.getAllData()
      console.log('Data before deletion:', JSON.stringify(beforeData, null, 2))

      // Delete the recipe and all related data
      await database.deleteRecord('recipes', recipe.id)
      await database.deleteWhere('ingredients', (ing: any) => ing.recipe_id === recipe.id)
      await database.deleteWhere('instructions', (inst: any) => inst.recipe_id === recipe.id)

      // Get data after deletion
      const afterData = await database.getAllData()
      console.log('Data after deletion:', JSON.stringify(afterData, null, 2))

      if (Platform.OS === 'web') {
        alert('Recipe deleted successfully!')
        navigation.goBack()
      } else {
        Alert.alert('Success', 'Recipe deleted successfully', [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ])
      }
    } catch (error) {
      console.error('Error deleting recipe:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'

      if (Platform.OS === 'web') {
        alert(`Failed to delete recipe: ${errorMessage}`)
      } else {
        Alert.alert('Error', `Failed to delete recipe: ${errorMessage}`)
      }
    }
  }

  const handleDownload = () => {
    console.log('Download button pressed for recipe:', recipe.title)
    if (Platform.OS === 'web') {
      console.log('Platform is web, attempting PDF generation...')

      // Try jsPDF first
      import('jspdf').then(({ jsPDF }) => {
        console.log('jsPDF loaded successfully, creating PDF...')
        try {
          const doc = new jsPDF();
          console.log('jsPDF document created')

          // Set up PDF styling
          const pageWidth = doc.internal.pageSize.getWidth();
          const pageHeight = doc.internal.pageSize.getHeight();
          let yPosition = 20;

          // Title
          doc.setFontSize(20);
          doc.setFont('helvetica', 'bold');
          const titleLines = doc.splitTextToSize(recipe.title, pageWidth - 40);
          doc.text(titleLines, pageWidth / 2, yPosition, { align: 'center' });
          yPosition += titleLines.length * 7 + 10;

          // Ingredients section
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          doc.text('Ingredients', 20, yPosition);
          yPosition += 10;

          doc.setFontSize(12);
          doc.setFont('helvetica', 'normal');
          ingredients.forEach((ingredient) => {
            const ingredientText = `• ${ingredient.amount > 0 ? `${ingredient.amount} ${ingredient.unit_type} ` : ''}${ingredient.name}`;
            const lines = doc.splitTextToSize(ingredientText, pageWidth - 40);
            if (yPosition + lines.length * 5 > pageHeight - 20) {
              doc.addPage();
              yPosition = 20;
            }
            doc.text(lines, 30, yPosition);
            yPosition += lines.length * 5 + 2;
          });

          yPosition += 10;

          // Instructions section
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          const instructionsTitle = 'Instructions';
          if (yPosition + 10 > pageHeight - 20) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(instructionsTitle, 20, yPosition);
          yPosition += 10;

          doc.setFontSize(12);
          doc.setFont('helvetica', 'normal');
          if (instructions.length > 0) {
            const instructionLines = doc.splitTextToSize(instructions[0].text, pageWidth - 40);
            instructionLines.forEach((line: string) => {
              if (yPosition + 5 > pageHeight - 20) {
                doc.addPage();
                yPosition = 20;
              }
              doc.text(line, 20, yPosition);
              yPosition += 5;
            });
          }

          // Download the PDF
          const fileName = `${recipe.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_recipe.pdf`;
          console.log('Saving PDF with filename:', fileName)
          doc.save(fileName);
          console.log('PDF download completed successfully')
        } catch (pdfError) {
          console.error('Error creating PDF:', pdfError)
          Alert.alert('Error', 'Failed to create PDF. Please try again.')
        }
      }).catch(importError => {
        console.error('Error importing jsPDF:', importError)
        // Fallback: Create HTML file for printing
        console.log('Falling back to HTML download...')
        try {
          const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
              <title>${recipe.title} - Recipe</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { text-align: center; }
                .section { margin: 20px 0; }
                .ingredients { margin-left: 20px; }
              </style>
            </head>
            <body>
              <h1>${recipe.title}</h1>
              <div class="section">
                <h2>Ingredients</h2>
                <ul class="ingredients">
                  ${ingredients.map(ing => `<li>${ing.amount > 0 ? `${ing.amount} ${ing.unit_type} ` : ''}${ing.name}</li>`).join('')}
                </ul>
              </div>
              <div class="section">
                <h2>Instructions</h2>
                <p>${instructions.length > 0 ? instructions[0].text.replace(/\n/g, '<br>') : ''}</p>
              </div>
            </body>
            </html>
          `

          const blob = new Blob([htmlContent], { type: 'text/html' })
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = `${recipe.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_recipe.html`
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          URL.revokeObjectURL(url)
          console.log('HTML fallback download completed')
          Alert.alert('Download', 'Recipe downloaded as HTML file. You can print it as PDF from your browser.')
        } catch (fallbackError) {
          console.error('Fallback download also failed:', fallbackError)
          Alert.alert('Error', 'Download failed. Please try again.')
        }
      });
    } else {
      Alert.alert('Download', 'Recipe download is available on web version')
    }
  }

  return (
    <>
      <Appbar.Header style={{ backgroundColor: '#FFFFFF' }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Recipe Details" titleStyle={{ fontSize: 18 }} />
        <Appbar.Action icon="download" onPress={handleDownload} />
        <Appbar.Action icon="pencil" onPress={handleEdit} />
        <Appbar.Action
          icon="delete"
          onPress={() => {
            console.log('Delete button pressed for recipe:', recipe.id)
            handleDelete()
          }}
          accessibilityLabel="Delete recipe"
        />
      </Appbar.Header>

      <ScrollView style={styles.container}>
        <Card style={styles.card}>
        <Card.Content>
          <Title>{recipe.title}</Title>
          <View style={styles.details}>
            {recipe.prep_time && (
              <Chip icon="clock-outline" style={styles.chip}>
                {recipe.prep_time} min
              </Chip>
            )}
            {recipe.servings && (
              <Chip icon="account-group" style={styles.chip}>
                {recipe.servings} servings
              </Chip>
            )}
          </View>
        </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Title title="Ingredients" />
          <Card.Content>
            {ingredients.map((ingredient) => (
              <Text key={ingredient.id} style={styles.ingredient}>
                • {ingredient.amount > 0 ? `${ingredient.amount} ${ingredient.unit_type}` : ''} {ingredient.name}
              </Text>
            ))}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Title title="Instructions" />
          <Card.Content>
            {instructions.length > 0 && (
              <Text style={styles.instructionsText}>
                {instructions[0].text}
              </Text>
            )}
          </Card.Content>
        </Card>


      </ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F0FFFF',
  },
  card: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#00CED1',
  },
  details: {
    flexDirection: 'row',
    marginTop: 8,
  },
  chip: {
    marginRight: 8,
    backgroundColor: '#F0FFFF',
    borderColor: '#00CED1',
    borderWidth: 1,
  },
  ingredient: {
    fontSize: 16,
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 16,
    lineHeight: 24,
  },
  button: {
    marginTop: 16,
    marginBottom: 32,
  },
})
