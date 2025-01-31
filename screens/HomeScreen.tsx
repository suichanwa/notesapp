import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Appbar, FAB } from 'react-native-paper';

const HomeScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Notes" />
      </Appbar.Header>

      <View style={styles.content}>
        <Text>No notes yet. Add a new one!</Text>
      </View>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => console.log('Pressed')} // Replace with navigation logic later
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default HomeScreen;