import { Model } from '@nozbe/watermelondb'
import { field, date, relation } from '@nozbe/watermelondb/decorators'
import { Recipe } from './Recipe'

export class Instruction extends Model {
  static table = 'instructions'

  static associations = {
    recipes: { type: 'belongs_to' as const, key: 'recipe_id' },
  }

  @field('recipe_id') recipeId!: string
  @field('step_number') stepNumber!: number
  @field('text') text!: string
  @field('image_path') imagePath?: string
  @date('created_at') createdAt!: Date
  @date('updated_at') updatedAt!: Date

  @relation('recipes', 'recipe_id') recipe!: Recipe
}
