import AsyncStorage from '@react-native-async-storage/async-storage'

// Simple database using AsyncStorage (works on both web and mobile)
class SimpleDatabase {
  private storageKey = 'recipe_vault_data'
  public data: {
    recipes: any[]
    ingredients: any[]
    instructions: any[]
  } = {
    recipes: [],
    ingredients: [],
    instructions: []
  }

  constructor() {
    this.loadFromStorage()
  }

  public async loadFromStorage() {
    try {
      const stored = await AsyncStorage.getItem(this.storageKey)
      if (stored) {
        this.data = JSON.parse(stored)
      }
    } catch (error) {
      console.warn('Failed to load data from storage:', error)
    }
  }

  public async saveToStorage() {
    try {
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(this.data))
    } catch (error) {
      console.warn('Failed to save data to storage:', error)
    }
  }

  async write(callback: () => Promise<void>) {
    await callback()
    await this.saveToStorage()
  }

  collections = {
    get: (name: string) => ({
      query: () => ({
        fetch: async () => {
          await this.loadFromStorage()
          return this.data[name as keyof typeof this.data] || []
        }
      }),
      create: async (callback: (record: any) => void) => {
        const record = { id: Date.now().toString() }
        callback(record)
        const collection = this.data[name as keyof typeof this.data]
        if (collection) {
          collection.push(record)
          await this.saveToStorage()
        }
        return record
      }
    })
  }

  // Method to delete records by ID
  async deleteRecord(collectionName: keyof typeof this.data, recordId: string) {
    console.log(`Deleting record ${recordId} from ${collectionName}`)
    await this.loadFromStorage()
    const collection = this.data[collectionName]
    if (collection) {
      const beforeCount = collection.length
      this.data[collectionName] = collection.filter((record: any) => record.id !== recordId)
      const afterCount = this.data[collectionName].length
      console.log(`Deleted ${beforeCount - afterCount} records from ${collectionName}`)
      await this.saveToStorage()
      console.log('Data saved after deletion')
    }
  }

  // Method to delete records by filter function
  async deleteWhere(collectionName: keyof typeof this.data, filterFn: (record: any) => boolean) {
    console.log(`Deleting records from ${collectionName} with filter`)
    await this.loadFromStorage()
    const collection = this.data[collectionName]
    if (collection) {
      const beforeCount = collection.length
      this.data[collectionName] = collection.filter((record: any) => !filterFn(record))
      const afterCount = this.data[collectionName].length
      console.log(`Deleted ${beforeCount - afterCount} records from ${collectionName}`)
      await this.saveToStorage()
      console.log('Data saved after filtered deletion')
    }
  }

  // Method to get all data (for debugging)
  async getAllData() {
    await this.loadFromStorage()
    return this.data
  }
}

export const database = new SimpleDatabase()
