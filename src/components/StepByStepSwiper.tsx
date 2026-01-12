import React from 'react'
import { View, StyleSheet, FlatList, Dimensions } from 'react-native'
import { Text, Card, Title, Paragraph } from 'react-native-paper'

interface InstructionData {
  id: string
  recipe_id: string
  step_number: number
  text: string
  image_path?: string
}

interface StepByStepSwiperProps {
  instructions: InstructionData[]
}

const { width } = Dimensions.get('window')

export const StepByStepSwiper: React.FC<StepByStepSwiperProps> = ({ instructions }) => {
  const renderStep = ({ item, index }: { item: InstructionData; index: number }) => (
    <View style={styles.stepContainer}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>Step {item.step_number}</Title>
          <Paragraph style={styles.text}>{item.text}</Paragraph>
          {item.image_path && (
            <Text style={styles.imagePlaceholder}>Image: {item.image_path}</Text>
          )}
        </Card.Content>
      </Card>
      <Text style={styles.counter}>
        {index + 1} of {instructions.length}
      </Text>
    </View>
  )

  return (
    <FlatList
      data={instructions.sort((a, b) => a.step_number - b.step_number)}
      renderItem={renderStep}
      keyExtractor={(item) => item.id}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      style={styles.container}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stepContainer: {
    width,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '90%',
    height: '70%',
  },
  text: {
    fontSize: 18,
    lineHeight: 24,
  },
  imagePlaceholder: {
    marginTop: 10,
    fontStyle: 'italic',
    color: '#666',
  },
  counter: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
})
