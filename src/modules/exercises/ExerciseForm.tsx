import {useForm} from '@tanstack/react-form'
import React from 'react'
import {Switch, Text, View} from 'react-native'
import {z} from 'zod'
import {Button} from '../../components/Button'
import {ErrorText, Label} from '../../components/Text'
import {Input, Textarea} from '../../components/TextInput'

export type FormValues = {
  name: string
  description: string
  hasRepetitions: boolean
  hasWeight: boolean
  hasTime: boolean
  hasDistance: boolean
  muscle: string
  isCardio: boolean
  isMachine: boolean
  isDumbbell: boolean
  isBarbell: boolean
}

type Props = {
  initialValues?: FormValues
  onSubmit: (values: FormValues) => Promise<any>
}

export const ExerciseForm: React.FC<Props> = ({
  onSubmit,
  initialValues = {
    name: '',
    description: '',
    hasRepetitions: false,
    hasWeight: false,
    hasTime: false,
    hasDistance: false,
    muscle: '',
    isCardio: false,
    isMachine: false,
    isDumbbell: false,
    isBarbell: false,
  },
}) => {
  const form = useForm({
    defaultValues: initialValues,
    onSubmit: async ({value}) => {
      await onSubmit(value)
    },
  })

  return (
    <View className="gap-2">
      <form.Field
        name="name"
        validators={{
          onBlur: z.string().min(1),
        }}
      >
        {(field) => {
          return (
            <View>
              <Label text="Name" />
              <Input
                onChangeText={field.handleChange}
                onBlur={field.handleBlur}
                value={field.state.value}
                placeholder="Name"
              />
              {field.state.meta.errors.length ? (
                <ErrorText
                  text={field.state.meta.errors
                    .map((error) => error?.message)
                    .join(',')}
                />
              ) : null}
            </View>
          )
        }}
      </form.Field>

      <form.Field
        name="description"
        validators={{
          onBlur: z.string(),
        }}
      >
        {(field) => {
          return (
            <View>
              <Label text="Description" />
              <Textarea
                onChangeText={field.handleChange}
                onBlur={field.handleBlur}
                value={field.state.value}
                placeholder="Description"
                multiline
              />
              {field.state.meta.errors.length ? (
                <ErrorText
                  text={field.state.meta.errors
                    .map((error) => error?.message)
                    .join(',')}
                />
              ) : null}
            </View>
          )
        }}
      </form.Field>

      <form.Field
        name="muscle"
        validators={{
          onBlur: z.string(),
        }}
      >
        {(field) => {
          return (
            <View>
              <Label text="Muscle" />
              <Input
                onChangeText={field.handleChange}
                onBlur={field.handleBlur}
                value={field.state.value}
                placeholder="Muscle"
              />
              {field.state.meta.errors.length ? (
                <ErrorText
                  text={field.state.meta.errors
                    .map((error) => error?.message)
                    .join(',')}
                />
              ) : null}
            </View>
          )
        }}
      </form.Field>

      <form.Field name="hasRepetitions">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Repetitions</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <form.Field name="hasWeight">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Weight</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <form.Field name="hasTime">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Time</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <form.Field name="hasDistance">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Distance</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <form.Field name="isCardio">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Cardio</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <form.Field name="isMachine">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Machine</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <form.Field name="isDumbbell">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Dumbbell</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <form.Field name="isBarbell">
        {(field) => {
          return (
            <View className="flex-row justify-between items-center">
              <Text className="text-label">Barbell</Text>
              <Switch
                onValueChange={field.handleChange}
                value={field.state.value}
              />
            </View>
          )
        }}
      </form.Field>

      <Button
        onPress={() => {
          void form.handleSubmit()
        }}
      >
        Save
      </Button>
    </View>
  )
}
