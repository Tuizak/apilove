import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FileInfo } from '../types';

interface Props {
  file: FileInfo;
  onRemove: () => void;
}

export default function FileItem({ file, onRemove }: Props) {
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return mb > 1 ? `${mb.toFixed(2)} MB` : `${(bytes / 1024).toFixed(2)} KB`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.icon}>📄</Text>
        <View style={styles.textContainer}>
          <Text style={styles.name} numberOfLines={1}>
            {file.name}
          </Text>
          {file.size && (
            <Text style={styles.size}>{formatFileSize(file.size)}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity onPress={onRemove} style={styles.removeButton}>
        <Text style={styles.removeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
  },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  size: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  removeButton: {
    padding: 8,
  },
  removeText: {
    fontSize: 20,
    color: '#e63946',
  },
});