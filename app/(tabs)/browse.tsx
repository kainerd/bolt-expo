import { View, Text, StyleSheet } from 'react-native';

export default function Browse() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Browse Products - Coming Soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  text: {
    fontSize: 18,
    color: '#6b7280',
  },
});
