import React, { useState } from 'react'
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Text } from 'react-native'
import { TextInput, Button, Card, Title, Paragraph, IconButton, Checkbox, Menu, Divider } from 'react-native-paper'

interface IngredientData {
  name: string
  quantity: string
  unitType: string
  isAsRequired: boolean
}

interface RecipeFormData {
  title: string
  prepTime: string
  servings: string
  ingredients: IngredientData[]
  instructions: string
}

interface RecipeFormProps {
  initialData?: Partial<RecipeFormData>
  onSubmit: (data: RecipeFormData) => void
  onCancel: () => void
}

export const RecipeForm: React.FC<RecipeFormProps> = ({
  initialData = {},
  onSubmit,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialData.title || '')
  const [prepTime, setPrepTime] = useState(initialData.prepTime || '')
  const [servings, setServings] = useState(initialData.servings || '')
  const [ingredients, setIngredients] = useState<IngredientData[]>(initialData.ingredients || [])
  const [instructions, setInstructions] = useState(initialData.instructions || '')

  // Validation states
  const [titleError, setTitleError] = useState('')
  const [ingredientsError, setIngredientsError] = useState('')
  const [instructionsError, setInstructionsError] = useState('')
  const [ingNameError, setIngNameError] = useState('')
  const [ingUnitError, setIngUnitError] = useState('')

  // Ingredient form state
  const [ingName, setIngName] = useState('')
  const [ingQuantity, setIngQuantity] = useState('')
  const [ingUnitType, setIngUnitType] = useState('unit')
  const [ingIsAsRequired, setIngIsAsRequired] = useState(false)
  const [menuVisible, setMenuVisible] = useState(false)

  const handleAddIngredient = () => {
    // Clear previous errors
    setIngNameError('')

    if (!ingName.trim() || (!ingIsAsRequired && (!ingUnitType || ingUnitType === 'unit'))) {
      setIngNameError('Please enter ingredient name with measurement')
      return
    }

    const ingredient: IngredientData = {
      name: ingName.trim(),
      quantity: ingIsAsRequired ? '' : ingQuantity.trim(),
      unitType: ingIsAsRequired ? '' : ingUnitType,
      isAsRequired: ingIsAsRequired
    }

    setIngredients([...ingredients, ingredient])
    setIngName('')
    setIngQuantity('')
    setIngUnitType('unit')
    setIngIsAsRequired(false)
  }

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index))
  }

  const validateForm = () => {
    let isValid = true

    // Clear previous errors
    setTitleError('')
    setIngredientsError('')
    setInstructionsError('')

    // Validate title
    if (!title.trim()) {
      setTitleError('Please enter a recipe title')
      isValid = false
    }

    // Validate ingredients
    if (ingredients.length === 0) {
      setIngredientsError('Please add at least one ingredient')
      isValid = false
    }

    // Validate instructions
    if (!instructions.trim()) {
      setInstructionsError('Please enter cooking instructions')
      isValid = false
    }

    return isValid
  }

  const handleSubmit = () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors and try again')
      return
    }

    onSubmit({
      title: title.trim(),
      prepTime,
      servings,
      ingredients,
      instructions: instructions.trim(),
    })
  }

  const unitTypes = ['g', 'kg', 'lbs', 'oz', 'cup', 'tbsp', 'tsp', 'ml', 'l', 'count']

  return (
    <View style={styles.mainContainer}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <TextInput
          label="Recipe Title"
          value={title}
          onChangeText={(text) => {
            setTitle(text)
            if (titleError) setTitleError('')
          }}
          error={!!titleError}
          style={[styles.input, styles.field]}
                      theme={{
                        colors: {
                          primary: '#00CED1',
                          accent: '#00CED1',
                          surface: '#FFFFFF',
                          background: '#FFFFFF',
                          onSurface: '#000000',
                        }
                      }}
        />
        {titleError ? <Paragraph style={styles.errorText}>{titleError}</Paragraph> : null}

        <View style={styles.row}>
          <TextInput
            label="Prep Time (min)"
            value={prepTime}
            onChangeText={setPrepTime}
            keyboardType="numeric"
            style={[styles.input, styles.halfInput, styles.field]}
            theme={{
              colors: {
                primary: '#00CED1',
                accent: '#00CED1',
                surface: '#FFFFFF',
                background: '#FFFFFF'
              }
            }}
          />
          <TextInput
            label="Servings"
            value={servings}
            onChangeText={setServings}
            keyboardType="numeric"
            style={[styles.input, styles.halfInput, styles.field]}
            theme={{
              colors: {
                primary: '#00CED1',
                accent: '#00CED1',
              surface: '#FFFFFF',
                background: '#FFFFFF'
              }
            }}
          />
        </View>

        <Title style={styles.sectionTitle}>Ingredients</Title>
        {ingredientsError ? <Paragraph style={styles.errorText}>{ingredientsError}</Paragraph> : null}

        <Card style={styles.addIngredientCard}>
          <Card.Content>
            <TextInput
              label="Ingredient Name"
              value={ingName}
              onChangeText={(text) => {
                setIngName(text)
                if (ingNameError) setIngNameError('')
              }}
              error={!!ingNameError}
              style={[styles.input, styles.field]}
            theme={{
              colors: {
                primary: '#00CED1',
                accent: '#00CED1',
                surface: '#FFFFFF',
                background: '#FFFFFF'
              }
            }}
            />
            {ingNameError ? <Paragraph style={styles.errorText}>{ingNameError}</Paragraph> : null}

            <View style={styles.quantityRow}>
              <Checkbox
                status={ingIsAsRequired ? 'checked' : 'unchecked'}
                onPress={() => setIngIsAsRequired(!ingIsAsRequired)}
                color="#00CED1"
              />
              <Paragraph style={styles.checkboxLabel}>As Required</Paragraph>
            </View>

            {!ingIsAsRequired && (
              <View style={styles.row}>
                <TextInput
                  label="Quantity"
                  value={ingQuantity}
                  onChangeText={setIngQuantity}
                  keyboardType="numeric"
                  style={[styles.input, styles.quantityInput, styles.field]}
                  theme={{
                    colors: {
                      primary: '#00CED1',
                      accent: '#00CED1',
                      surface: '#FFFFFF',
                      background: '#FFFFFF'
                    }
                  }}
                />
                <View style={styles.pickerContainer}>
                  <View style={styles.unitFieldContainer}>
                    <TextInput
                      label="Unit"
                      value={ingUnitType && ingUnitType !== 'unit' ? ingUnitType : ''}
                      editable={false}
                      pointerEvents="none"
                      style={[styles.input, styles.unitField, styles.field]}
                      theme={{
                        colors: {
                          primary: '#00CED1',
                          accent: '#00CED1',
                          surface: '#FFFFFF',
                          background: '#FFFFFF'
                        }
                      }}
                    />
                    <TouchableOpacity
                      style={styles.dropdownOverlay}
                      onPress={() => setMenuVisible(true)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.dropdownArrow}>
                        <Paragraph style={styles.arrowText}>▼</Paragraph>
                      </View>
                    </TouchableOpacity>
                  </View>
                  <Menu
                    visible={menuVisible}
                    onDismiss={() => setMenuVisible(false)}
                    anchor={
                      <View style={[styles.unitInput, styles.field]} />
                    }
                    contentStyle={styles.dropdownMenu}
                  >
                    {unitTypes.map((unit) => (
                      <Menu.Item
                        key={unit}
                        onPress={() => {
                          setIngUnitType(unit)
                          setMenuVisible(false)
                        }}
                        title={unit}
                        style={styles.dropdownMenuItem}
                      />
                    ))}
                  </Menu>
                </View>
              </View>
            )}

            <Button
              mode="outlined"
              onPress={handleAddIngredient}
              style={styles.addButton}
              textColor="#000000"
            >
              Add Ingredient
            </Button>
          </Card.Content>
        </Card>

        {ingredients.map((ing, index) => (
          <Card key={index} style={styles.itemCard}>
            <Card.Content style={styles.itemContent}>
              <Paragraph>
                {ing.isAsRequired
                  ? `${ing.name} (as required)`
                  : `${ing.quantity} ${ing.unitType} ${ing.name}`
                }
              </Paragraph>
              <IconButton icon="delete" onPress={() => handleRemoveIngredient(index)} />
            </Card.Content>
          </Card>
        ))}

        <Title style={styles.sectionTitle}>Instructions</Title>
        {instructionsError ? <Paragraph style={styles.errorText}>{instructionsError}</Paragraph> : null}
        <TextInput
          label="Recipe Instructions"
          value={instructions}
          onChangeText={setInstructions}
          multiline
          numberOfLines={6}
          style={[styles.input, styles.instructionsInput, styles.field]}
          placeholder="Enter all cooking instructions here. You can number the steps like:&#10;1. Chop onions&#10;2. Add spices&#10;3. Cook for 20 minutes..."
          theme={{
            colors: {
              primary: '#00CED1',
              accent: '#00CED1',
              surface: '#FFFFFF',
              background: '#FFFFFF'
            }
          }}
        />

        {/* Add some bottom padding to ensure content doesn't get cut off */}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Fixed button container at bottom */}
      <View style={styles.fixedButtonContainer}>
        <View style={styles.buttonRow}>
          <Button
            mode="outlined"
            onPress={onCancel}
            style={styles.button}
            color="#00CED1"
          >
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.button}
            buttonColor="#00CED1"
            textColor="#FFFFFF"
          >
            Save Recipe
          </Button>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100, // Extra padding for fixed buttons
  },
  container: {
    flex: 1,
    padding: 16,
  },
  input: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  field: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#00CED1',
  },
  addIngredientCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#00CED1',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkboxLabel: {
    marginLeft: 8,
    fontSize: 16,
  },
  quantityInput: {
    flex: 1,
    marginRight: 8,
  },
  pickerContainer: {
    flex: 1,
  },
  unitInput: {
    marginBottom: 0,
  },
  addButton: {
    marginTop: 0,
  },
  itemCard: {
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#00CED1',
  },
  itemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  instructionsInput: {
    minHeight: 120,
  },
  bottomPadding: {
    height: 20,
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#F0FFFF',
    borderTopWidth: 1,
    borderTopColor: '#00CED1',
    padding: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
  errorText: {
    color: '#B00020',
    fontSize: 12,
    marginTop: -12,
    marginBottom: 8,
    marginLeft: 16,
  },
  dropdownButton: {
    marginBottom: 0,
    borderColor: '#00CED1',
  },
  dropdownButtonContent: {
    justifyContent: 'flex-start',
  },
  dropdownButtonLabel: {
    color: '#00CED1',
  },
  dropdownInput: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
    height: 56,
  },
  dropdownButtonInner: {
    flex: 1,
    alignItems: 'flex-start',
  },
  dropdownArrow: {
    marginLeft: 8,
  },
  arrowText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  unitErrorText: {
    marginTop: -12,
    marginBottom: 8,
    marginLeft: 0,
  },
  unitErrorTextTop: {
    marginTop: 0,
    marginBottom: 4,
    marginLeft: 0,
  },
  dropdownValue: {
    fontSize: 16,
    color: '#000000',
    flex: 1,
  },
  dropdownMenu: {
    backgroundColor: '#F0FFFF',
    borderRadius: 4,
  },
  dropdownMenuItem: {
    backgroundColor: '#F0FFFF',
  },
  fieldLabel: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
    fontWeight: '500',
  },
  unitInputText: {
    fontSize: 16,
    color: '#000000',
    flex: 1,
  },
  unitFieldContainer: {
    position: 'relative',
    marginBottom: 0,
  },
  unitField: {
    marginBottom: 0,
  },
  dropdownOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 12,
  },
})
