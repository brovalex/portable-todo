import React, { useCallback, useRef, useEffect, useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useTodoStore } from '../store/todoStore';
import { useAutocomplete } from '../hooks/useAutocomplete';
import { resolveNaturalLanguageInput } from '../lib/chrono';

export default function AddTaskSheet() {
  const sheetRef = useRef<BottomSheet>(null);
  const inputRef = useRef<TextInput>(null);
  const isOpen = useTodoStore((s) => s.captureSheetOpen);
  const close = useTodoStore((s) => s.closeCaptureSheet);
  const addTask = useTodoStore((s) => s.addTask);

  const [text, setText] = useState('');
  const autocomplete = useAutocomplete(text);

  const { resolvedText, detectedDate } = resolveNaturalLanguageInput(text);

  useEffect(() => {
    if (isOpen) {
      sheetRef.current?.expand();
      setTimeout(() => inputRef.current?.focus(), 150);
    } else {
      sheetRef.current?.close();
    }
  }, [isOpen]);

  const handleSubmit = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    await addTask({ text: trimmed });
    setText('');
    close();
  }, [text, addTask, close]);

  const handleClose = useCallback(() => {
    setText('');
    close();
  }, [close]);

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={['40%']}
      enablePanDownToClose
      onClose={handleClose}
      backgroundStyle={styles.background}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={styles.container}>
        <View style={styles.inputRow}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="What needs to be done?"
            placeholderTextColor="#AEAEB2"
            value={text}
            onChangeText={setText}
            onSubmitEditing={handleSubmit}
            returnKeyType="done"
            autoCapitalize="sentences"
            multiline={false}
          />
          <TouchableOpacity
            style={[styles.addBtn, !text.trim() && styles.addBtnDisabled]}
            onPress={handleSubmit}
            disabled={!text.trim()}
          >
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {detectedDate && text.trim() && (
          <Text style={styles.dateHint}>
            Due: {detectedDate.toLocaleDateString()}
          </Text>
        )}

        {autocomplete.suggestions.length > 0 && (
          <FlatList
            horizontal
            data={autocomplete.suggestions}
            keyExtractor={(item) => item}
            style={styles.suggestions}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.chip}
                onPress={() => setText(autocomplete.onSelect(item, text))}
              >
                <Text style={styles.chipText}>
                  {autocomplete.prefix}{item}
                </Text>
              </TouchableOpacity>
            )}
          />
        )}
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  background: {
    backgroundColor: '#F2F2F7',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  handle: {
    backgroundColor: '#C7C7CC',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    fontSize: 17,
    color: '#1C1C1E',
    paddingVertical: 10,
  },
  addBtn: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginLeft: 8,
  },
  addBtnDisabled: {
    backgroundColor: '#C7C7CC',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  dateHint: {
    fontSize: 13,
    color: '#FF9500',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  suggestions: {
    maxHeight: 40,
  },
  chip: {
    backgroundColor: '#E5E5EA',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: {
    fontSize: 14,
    color: '#1C1C1E',
  },
});
