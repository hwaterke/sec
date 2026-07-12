import * as DocumentPicker from 'expo-document-picker'
import {File, Directory, Paths} from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import {DATABASE_NAME} from './constants'
import {isNullish} from 'remeda'

const databaseFolder = () => {
  return new Directory(Paths.document, 'SQLite')
}

const databaseFile = () => {
  return new File(databaseFolder(), DATABASE_NAME)
}

export const DatabaseService = {
  /**
   * Returns true if a database was imported, false if the user cancelled.
   */
  importDatabase: async (): Promise<boolean> => {
    const file = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
    })

    if (isNullish(file.assets) || file.assets.length === 0) {
      return false
    }

    if (!databaseFolder().exists) {
      databaseFolder().create()
    }
    const sourceFile = new File(file.assets[0].uri)
    const destFile = databaseFile()
    if (destFile.exists) {
      destFile.delete()
    }
    await sourceFile.copy(destFile)
    return true
  },

  exportDatabase: (): Promise<void> => {
    return Sharing.shareAsync(databaseFile().uri)
  },

  resetDatabase: () => {
    databaseFile().delete()
  },
}
