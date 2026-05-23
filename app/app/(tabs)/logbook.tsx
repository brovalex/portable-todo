import React, { useEffect } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { useLogbookItems } from '../../src/hooks/useTodos';
import { useTodoStore } from '../../src/store/todoStore';
import TaskItem from '../../src/components/TaskItem';

export default function LogbookScreen() {
  const items = useLogbookItems();
  const loadDoneFile = useTodoStore((s) => s.loadDoneFile);

  useEffect(() => {
    loadDoneFile();
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem
            item={item}
            onComplete={() => {}}
            onDelete={() => {}}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No completed tasks</Text>
        }
        contentContainerStyle={items.length === 0 && styles.emptyContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  empty: { textAlign: 'center', color: '#8E8E93', fontSize: 16, marginTop: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
});
