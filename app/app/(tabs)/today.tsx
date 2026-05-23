import React from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useTodayItems } from '../../src/hooks/useTodos';
import { useTodoStore } from '../../src/store/todoStore';
import TaskItem from '../../src/components/TaskItem';
import FAB from '../../src/components/FAB';
import AddTaskSheet from '../../src/components/AddTaskSheet';

export default function TodayScreen() {
  const items = useTodayItems();
  const completeTask = useTodoStore((s) => s.completeTask);
  const deleteTask = useTodoStore((s) => s.deleteTask);

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.container}>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskItem
              item={item}
              onComplete={completeTask}
              onDelete={deleteTask}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>Nothing due today</Text>
          }
          contentContainerStyle={items.length === 0 && styles.emptyContainer}
        />
        <FAB />
        <AddTaskSheet />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  empty: { textAlign: 'center', color: '#8E8E93', fontSize: 16, marginTop: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
});
