import {Button, Form, Host, Section, Text} from '@expo/ui/swift-ui'
import React from 'react'
import {Alert} from 'react-native'
import {DatabaseService} from '../../../database/database-service'

export default function DatabaseSettings() {
  return (
    <Host style={{flex: 1}}>
      <Form>
        <Section title="Data">
          <Button
            label="Export database"
            systemImage="square.and.arrow.up"
            onPress={() => {
              void DatabaseService.exportDatabase()
            }}
          />
          <Button
            label="Import database"
            systemImage="square.and.arrow.down"
            onPress={() => {
              async function importDb() {
                try {
                  const imported = await DatabaseService.importDatabase()
                  if (imported) {
                    Alert.alert('Success', 'Database has been imported')
                  }
                } catch (error) {
                  Alert.alert(
                    'Error',
                    `Failed to import database: ${error instanceof Error ? error.message : String(error)}`
                  )
                }
              }
              void importDb()
            }}
          />
        </Section>
        <Section footer={<Text>This permanently deletes all data.</Text>}>
          <Button
            label="Reset database"
            systemImage="trash"
            role="destructive"
            onPress={() => {
              Alert.alert(
                'Reset Database',
                'Are you sure you want to reset the database? This action cannot be undone.',
                [
                  {
                    text: 'Cancel',
                    style: 'cancel',
                  },
                  {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: () => {
                      DatabaseService.resetDatabase()
                      Alert.alert('Success', 'Database has been reset')
                    },
                  },
                ]
              )
            }}
          />
        </Section>
      </Form>
    </Host>
  )
}
