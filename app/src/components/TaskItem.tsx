import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TodoItem } from '../types/todo';
import { format, isToday, isPast, parseISO } from 'date-fns';

interface Props {
  item: TodoItem;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  A: '#FF3B30',
  B: '#FF9500',
  C: '#FFCC00',
  D: '#34C759',
};

export default function TaskItem({ item, onComplete, onDelete }: Props) {
  const priorityColor = item.priority ? PRIORITY_COLORS[item.priority] ?? '#888' : 'transparent';
  const isOverdue = item.due && !item.completed && parseISO(item.due) < new Date() && !isToday(parseISO(item.due));

  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={[styles.checkbox, item.completed && styles.checkboxDone]}
        onPress={() => !item.completed && onComplete(item.id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {item.completed && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      {item.priority && (
        <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
      )}

      <View style={styles.content}>
        <Text style={[styles.text, item.completed && styles.textDone]} numberOfLines={2}>
          {item.text}
          {item.projects.map((p) => (
            <Text key={p} style={styles.project}> +{p}</Text>
          ))}
          {item.contexts.map((c) => (
            <Text key={c} style={styles.context}> @{c}</Text>
          ))}
        </Text>
        {item.due && (
          <Text style={[styles.due, isOverdue && styles.overdue]}>
            due {format(parseISO(item.due), 'MMM d')}
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => onDelete(item.id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.deleteIcon}>×</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
    backgroundColor: '#fff',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#C7C7CC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxDone: {
    borderColor: '#34C759',
    backgroundColor: '#34C759',
  },
  checkmark: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  content: {
    flex: 1,
  },
  text: {
    fontSize: 16,
    color: '#1C1C1E',
    lineHeight: 21,
  },
  textDone: {
    color: '#AEAEB2',
    textDecorationLine: 'line-through',
  },
  project: {
    color: '#007AFF',
    fontSize: 14,
  },
  context: {
    color: '#34C759',
    fontSize: 14,
  },
  due: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  overdue: {
    color: '#FF3B30',
  },
  deleteBtn: {
    paddingLeft: 12,
  },
  deleteIcon: {
    fontSize: 22,
    color: '#C7C7CC',
    lineHeight: 24,
  },
});
