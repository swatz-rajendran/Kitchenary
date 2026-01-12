import React from 'react'
import { View, StyleSheet } from 'react-native'
import { Card, Title, Paragraph, Chip } from 'react-native-paper'

interface RecipeData {
  id: string
  title: string
  description?: string
  prep_time?: number
  servings?: number
}

interface RecipeCardProps {
  recipe: RecipeData
  onPress: () => void
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onPress }) => {
  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content>
        <Title>{recipe.title}</Title>
        {recipe.description && <Paragraph>{recipe.description}</Paragraph>}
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
  )
}

const styles = StyleSheet.create({
  card: {
    margin: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#00CED1',
    shadowColor: '#00CED1',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  details: {
    flexDirection: 'row',
    marginTop: 10,
  },
  chip: {
    marginRight: 5,
    backgroundColor: '#F0FFFF',
    borderColor: '#00CED1',
    borderWidth: 1,
  },
})
