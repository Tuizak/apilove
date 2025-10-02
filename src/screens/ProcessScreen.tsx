import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  SafeAreaView,
  Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { Tool, FileInfo, TaskInfo } from '../types';
import FileItem from '../components/FileItem';
import ilovepdfService from '../services/ilovepdf.service';

type RootStackParamList = {
  Home: undefined;
  Process: { tool: Tool };
};

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Process'>;
  route: RouteProp<RootStackParamList, 'Process'>;
};

export default function ProcessScreen({ navigation, route }: Props) {
  const { tool } = route.params;
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [taskInfo, setTaskInfo] = useState<TaskInfo | null>(null);
  const [progress, setProgress] = useState('');

  const pickDocuments = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: tool.acceptedTypes,
        multiple: tool.multipleFiles,
        copyToCacheDirectory: true,
      });

      if (result.canceled === false && result.assets) {
        const newFiles = result.assets.map((asset) => ({
          uri: asset.uri,
          name: asset.name,
          size: asset.size,
          mimeType: asset.mimeType,
        }));
        setFiles((prev) => [...prev, ...newFiles]);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar el archivo');
      console.error(error);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProcess = async () => {
    if (files.length === 0) {
      Alert.alert('Error', 'Por favor selecciona al menos un archivo');
      return;
    }

    setLoading(true);
    setProgress('Autenticando...');

    try {
      await ilovepdfService.authenticate();
      
      setProgress('Iniciando tarea...');
      const taskData = await ilovepdfService.startTask(tool.id);
      setTaskInfo(taskData);

      setProgress(`Subiendo archivos (0/${files.length})...`);
      const uploadedFiles = [];
      
      for (let i = 0; i < files.length; i++) {
        setProgress(`Subiendo archivos (${i + 1}/${files.length})...`);
        const uploaded = await ilovepdfService.uploadFile(
          files[i].uri,
          files[i].name,
          taskData.server,
          taskData.task
        );
        uploadedFiles.push({
          server_filename: uploaded.server_filename,
          filename: files[i].name,
        });
      }

      setProgress('Procesando archivos...');
      const params = ilovepdfService.getToolParams(tool.id);
      await ilovepdfService.processFiles(
        taskData.server,
        taskData.task,
        tool.id,
        uploadedFiles,
        params
      );

      setProgress('Descargando resultado...');
      const fileUri = await ilovepdfService.downloadFile(
        taskData.server,
        taskData.task
      );

      setProgress('');
      
      Alert.alert(
        '¡Éxito!',
        'Archivo procesado correctamente',
        [
          { text: 'OK', style: 'cancel' },
          {
            text: 'Compartir',
            onPress: async () => {
              if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(fileUri);
              }
            },
          },
        ]
      );

      setFiles([]);
    } catch (error: any) {
      console.error('Error completo:', error);
      Alert.alert(
        'Error',
        `No se pudo procesar: ${error.message || 'Error desconocido'}`
      );
    } finally {
      setLoading(false);
      setProgress('');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>
          {tool.icon} {tool.name}
        </Text>
        <Text style={styles.description}>{tool.description}</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Archivos seleccionados ({files.length})
          </Text>
          {files.map((file, index) => (
            <FileItem
              key={index}
              file={file}
              onRemove={() => removeFile(index)}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={pickDocuments}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {tool.multipleFiles ? '+ Agregar archivos' : '+ Seleccionar archivo'}
          </Text>
        </TouchableOpacity>

        {files.length > 0 && (
          <TouchableOpacity
            style={[styles.button, styles.processButton]}
            onPress={handleProcess}
            disabled={loading}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#fff" />
                <Text style={styles.progressText}>{progress}</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>🚀 Procesar archivos</Text>
            )}
          </TouchableOpacity>
        )}

        {taskInfo && (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>Servidor: {taskInfo.server}</Text>
            <Text style={styles.infoText}>
              Créditos restantes: {taskInfo.remaining_credits}
            </Text>
            <Text style={styles.infoText}>Task ID: {taskInfo.task}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#e63946',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
  },
  backButton: {
    marginBottom: 10,
  },
  backText: {
    color: '#fff',
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  description: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  button: {
    backgroundColor: '#457b9d',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  processButton: {
    backgroundColor: '#2a9d8f',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 10,
  },
  infoBox: {
    backgroundColor: '#e9ecef',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#495057',
    marginBottom: 4,
  },
});