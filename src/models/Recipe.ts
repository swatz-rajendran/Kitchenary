import { Model } from '@nozbe/watermelondb'
import { field, date, children } from '@nozbe/watermelondb/decorators'
import { Ingredient } from './Ingredient'
import { Instruction } from './Instruction'

export class Recipe extends Model {
  static table = 'recipes'

  static associations = {
    ingredients: { type: 'has_many' as const, foreignKey: 'recipe_id' },
    instructions: { type: 'has_many' as const, foreignKey: 'recipe_id' },
  }

  @field('title') title!: string
  @field('description') description?: string
  @field('prep_time') prepTime?: number
  @field('servings') servings?: number
  @date('created_at') createdAt!: Date
  @date('updated_at') updatedAt!: Date

  @children('ingredients') ingredients!: Ingredient[]
  @children('instructions') instructions!: Instruction[]
}
