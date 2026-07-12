import {Button, Form, Host, Section} from '@expo/ui/swift-ui'
import {useRouter} from 'expo-router'
import React from 'react'

export default function SettingsHome() {
  const router = useRouter()
  return (
    <Host style={{flex: 1}}>
      <Form>
        <Section>
          <Button
            label="Database"
            systemImage="cylinder.split.1x2"
            onPress={() => {
              router.navigate('/settings/database')
            }}
          />
          <Button
            label="Version"
            systemImage="info.circle"
            onPress={() => {
              router.navigate('/settings/version')
            }}
          />
        </Section>
      </Form>
    </Host>
  )
}
