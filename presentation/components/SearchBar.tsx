import { Ionicons } from '@expo/vector-icons'; // Viene con Expo
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export const SearchBar = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (t: string) => void;
}) => {
  return (
    <View style={styles.container}>
      <Ionicons
        name='search'
        size={20}
        color='#888'
        style={styles.icon}
      />
      <TextInput
        style={styles.input}
        placeholder='Buscar canciones...'
        placeholderTextColor='#888'
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
      />

      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => onChange('')}
          activeOpacity={0.6}
        >
          <Ionicons
            name='close-circle'
            size={20}
            color='#888'
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12, // Un poco más redondeado para un look moderno
    marginHorizontal: 15,
    marginVertical: 10,
    paddingHorizontal: 12,
    height: 45,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1, // Esto empuja el ícono de cerrar hacia la derecha
    color: '#fff',
    fontSize: 15,
    height: '100%',
  },
});
