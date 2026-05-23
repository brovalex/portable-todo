import React from 'react';
import { View, SectionList, Text, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useProjectItems } from '../../src/hooks/useTodos';
import { useTodoStore } from '../../src/store/todoStore';
import TaskItem from '../../src/components/TaskItem';
import FAB from '../../src/components/FAB';
import AddTaskSheet from '../../src/components/AddTaskSheet';

export default function ProjectsScreen() {
  const projectMap = useProjectItems();
  const completeTask = useTodoStore((s) => s.completeTask);
  const deleteTask = useTodoStore((s) => s.deleteTask);

  const sections = Array.from(projectMap.entries()).map(([project, items]) => ({
    title: project,
    data: items,
  }));

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.container}>
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskItem
              item={item}
              onComplete={completeTask}
              onDelete={deleteTask}
            />
          )}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>+{section.title}</Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>No projects yet</Text>
          }
          contentContainerStyle={sections.length === 0 && styles.emptyContainer}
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
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F2F2F7',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  empty: { textAlign: 'center', color: '#8E8E93', fontSize: 16, marginTop: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center' },
});
