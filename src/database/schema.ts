import { appSchema, tableSchema } from '@nozbe/watermelondb'

const recipeSchema = tableSchema({
  name: 'recipes',
  columns: [
    { name: 'title', type: 'string' },
    { name: 'description', type: 'string', isOptional: true },
    { name: 'prep_time', type: 'number', isOptional: true },
    { name: 'servings', type: 'number', isOptional: true },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' },
  ],
})

const ingredientSchema = tableSchema({
  name: 'ingredients',
  columns: [
    { name: 'recipe_id', type: 'string' },
    { name: 'name', type: 'string' },
    { name: 'amount', type: 'number' },
    { name: 'unit_type', type: 'string' },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' },
  ],
})

const instructionSchema = tableSchema({
  name: 'instructions',
  columns: [
    { name: 'recipe_id', type: 'string' },
    { name: 'step_number', type: 'number' },
    { name: 'text', type: 'string' },
    { name: 'image_path', type: 'string', isOptional: true },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' },
  ],
})

export const schema = appSchema({
  version: 1,
  tables: [recipeSchema, ingredientSchema, instructionSchema],
})
