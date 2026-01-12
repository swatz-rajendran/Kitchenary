import React, { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { TextInput, Button } from 'react-native-paper'
import { Picker } from '@react-native-picker/picker'

interface IngredientData {
  name: string
  amount: string
  unitType: string
}

interface IngredientInputProps {
  onAdd: (ingredient: IngredientData) => void
}

const unitTypes = [
  'g', 'kg', 'lbs', 'oz', 'cup', 'tbsp', 'tsp', 'ml', 'l', 'count'
]

export const IngredientInput: React.FC<IngredientInputProps> = ({ onAdd }) => {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [unitType, setUnitType] = useState('g')

  const handleAdd = () => {
    if (name.trim() && amount.trim()) {
      onAdd({ name: name.trim(), amount: amount.trim(), unitType })
      setName('')
      setAmount('')
      setUnitType('g')
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        label="Ingredient Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <View style={styles.row}>
        <TextInput
          label="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          style={[styles.input, styles.amountInput]}
        />
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={unitType}
            onValueChange={setUnitType}
            style={styles.picker}
          >
            {unitTypes.map(unit => (
              <Picker.Item key={unit} label={unit} value={unit} />
            ))}
          </Picker>
        </View>
      </View>
      <Button mode="contained" onPress={handleAdd} style={styles.button}>
        Add Ingredient
      </Button>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  input: {
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountInput: {
    flex: 1,
    marginRight: 10,
  },
  pickerContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },
  picker: {
    height: 50,
  },
  button: {
    marginTop: 10,
  },
})
