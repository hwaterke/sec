import {Form, Host, LabeledContent, Section, Text} from '@expo/ui/swift-ui'
import * as Application from 'expo-application'
import Constants from 'expo-constants'
import * as Updates from 'expo-updates'
import React from 'react'
import {Platform} from 'react-native'

function InfoRow({label, value}: {label: string; value: string | null}) {
  const displayValue = value !== null && value !== '' ? value : '—'
  return (
    <LabeledContent label={label}>
      <Text>{displayValue}</Text>
    </LabeledContent>
  )
}

export default function VersionSettings() {
  const {reactNativeVersion} = Platform.constants
  const reactNative = `${reactNativeVersion.major}.${reactNativeVersion.minor}.${reactNativeVersion.patch}`

  return (
    <Host style={{flex: 1}}>
      <Form>
        <Section title="App">
          <InfoRow
            label="Version"
            value={Application.nativeApplicationVersion}
          />
          <InfoRow label="Build" value={Application.nativeBuildVersion} />
          <InfoRow label="Bundle ID" value={Application.applicationId} />
        </Section>
        <Section title="Runtime">
          <InfoRow
            label="Expo SDK"
            value={Constants.expoConfig?.sdkVersion ?? null}
          />
          <InfoRow label="React Native" value={reactNative} />
        </Section>
        <Section title="Updates">
          <InfoRow label="Runtime version" value={Updates.runtimeVersion} />
          <InfoRow label="Channel" value={Updates.channel} />
          {Updates.isEmbeddedLaunch || Updates.updateId === null ? (
            <InfoRow label="Update" value="Embedded" />
          ) : (
            <>
              <InfoRow label="Update ID" value={Updates.updateId.slice(0, 8)} />
              <InfoRow
                label="Published"
                value={Updates.createdAt?.toLocaleDateString() ?? null}
              />
            </>
          )}
        </Section>
      </Form>
    </Host>
  )
}
