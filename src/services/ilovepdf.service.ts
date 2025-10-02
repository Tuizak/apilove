import { API_CONFIG } from '../config/api.config';
import { TaskInfo, UploadResponse, ProcessResponse } from '../types';
import * as FileSystem from 'expo-file-system';

class ILovePDFService {
  private token: string | null = null;

  async authenticate(): Promise<string> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          public_key: API_CONFIG.PUBLIC_KEY,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Authentication failed: ${error}`);
      }

      const data = await response.json();
      this.token = data.token;
      console.log('✅ Authentication successful');
      return data.token;
    } catch (error) {
      console.error('❌ Authentication error:', error);
      throw error;
    }
  }

  async startTask(tool: string): Promise<TaskInfo> {
    if (!this.token) {
      await this.authenticate();
    }

    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}/start/${tool}/${API_CONFIG.REGION}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${this.token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to start task');
      }

      const data = await response.json();
      console.log('✅ Task started:', data.task);
      return data;
    } catch (error) {
      console.error('❌ Start task error:', error);
      throw error;
    }
  }

  async uploadFile(
    fileUri: string,
    fileName: string,
    server: string,
    task: string
  ): Promise<UploadResponse> {
    try {
      const formData = new FormData();
      formData.append('task', task);
      
      // @ts-ignore
      formData.append('file', {
        uri: fileUri,
        type: 'application/pdf',
        name: fileName,
      });

      const response = await fetch(`https://${server}/v1/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Upload failed: ${error}`);
      }

      const data = await response.json();
      console.log('✅ File uploaded:', data.server_filename);
      return data;
    } catch (error) {
      console.error('❌ Upload error:', error);
      throw error;
    }
  }

  async processFiles(
    server: string,
    task: string,
    tool: string,
    files: Array<{ server_filename: string; filename: string }>,
    params: any = {}
  ): Promise<ProcessResponse> {
    try {
      const processData = {
        task,
        tool,
        files: files.map((f) => ({
          server_filename: f.server_filename,
          filename: f.filename,
        })),
        ...params,
      };

      console.log('📤 Processing with params:', processData);

      const response = await fetch(`https://${server}/v1/process`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(processData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Processing failed: ${error}`);
      }

      const data = await response.json();
      console.log('✅ Processing complete:', data.status);
      return data;
    } catch (error) {
      console.error('❌ Process error:', error);
      throw error;
    }
  }

  async downloadFile(server: string, task: string): Promise<string> {
    try {
      const downloadUrl = `https://${server}/v1/download/${task}`;
      const fileName = `ilovepdf_${Date.now()}.pdf`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      console.log('⬇️ Downloading file...');

      const downloadResult = await FileSystem.downloadAsync(downloadUrl, fileUri, {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });

      if (downloadResult.status === 200) {
        console.log('✅ Download complete:', fileUri);
        return downloadResult.uri;
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      console.error('❌ Download error:', error);
      throw error;
    }
  }

  getToolParams(toolId: string, customParams: any = {}): any {
    const defaultParams: { [key: string]: any } = {
      compress: { compression_level: 'recommended' },
      split: { split_mode: 'ranges', ranges: '1-5' },
      protect: { password: 'secure123' },
      watermark: {
        mode: 'text',
        text: 'CONFIDENTIAL',
        pages: 'all',
        vertical_position: 'middle',
        horizontal_position: 'center',
        font_size: 40,
        transparency: 50,
      },
      pagenumber: {
        pages: 'all',
        starting_number: 1,
        vertical_position: 'bottom',
        horizontal_position: 'center',
        font_size: 12,
      },
      pdfjpg: { pdfjpg_mode: 'pages' },
      imagepdf: { orientation: 'portrait', merge_after: true },
      rotate: {},
      unlock: {},
      merge: {},
    };

    return { ...defaultParams[toolId], ...customParams };
  }
}

export default new ILovePDFService();