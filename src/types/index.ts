export interface Tool {
  id: string;
  name: string;
  icon: string;
  description: string;
  acceptedTypes: string[];
  multipleFiles: boolean;
}

export interface FileInfo {
  uri: string;
  name: string;
  size?: number;
  mimeType?: string;
}

export interface TaskInfo {
  server: string;
  task: string;
  remaining_credits: number;
}

export interface UploadResponse {
  server_filename: string;
}

export interface ProcessResponse {
  download_filename: string;
  filesize: number;
  output_filesize: number;
  output_filenumber: number;
  output_extensions: string[];
  timer: string;
  status: string;
}