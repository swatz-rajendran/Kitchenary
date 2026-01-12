import { Model } from '@nozbe/watermelondb'
import { field, date, relation } from '@nozbe/watermelondb/decorators'
import { Recipe } from './Recipe'

export class Ingredient extends Model {
  static table = 'ingredients'

  static associations = {
    recipes: { type: 'belongs_to' as const, key: 'recipe_id' },
  }

  @field('recipe_id') recipeId!: string
  @field('name') name!: string
  @field('amount') amount!: number
  @field('unit_type') unitType!: string
  @date('created_at') createdAt!: Date
  @date('updated_at') updatedAt!: Date

  @relation('recipes', 'recipe_id') recipe!: Recipe
}
