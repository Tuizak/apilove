import { Tool } from '../types';

export const TOOLS: Tool[] = [
  {
    id: 'compress',
    name: 'Compress PDF',
    icon: '📦',
    description: 'Reduce PDF file size',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  },
  {
    id: 'merge',
    name: 'Merge PDFs',
    icon: '🔗',
    description: 'Combine multiple PDFs into one',
    acceptedTypes: ['application/pdf'],
    multipleFiles: true
  },
  {
    id: 'split',
    name: 'Split PDF',
    icon: '✂️',
    description: 'Split PDF into multiple files',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  },
  {
    id: 'pdfjpg',
    name: 'PDF to JPG',
    icon: '🖼️',
    description: 'Convert PDF pages to images',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  },
  {
    id: 'imagepdf',
    name: 'Image to PDF',
    icon: '📄',
    description: 'Convert images to PDF',
    acceptedTypes: ['image/*'],
    multipleFiles: true
  },
  {
    id: 'unlock',
    name: 'Unlock PDF',
    icon: '🔓',
    description: 'Remove PDF password protection',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  },
  {
    id: 'protect',
    name: 'Protect PDF',
    icon: '🔒',
    description: 'Add password to PDF',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  },
  {
    id: 'rotate',
    name: 'Rotate PDF',
    icon: '🔄',
    description: 'Rotate PDF pages',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  },
  {
    id: 'watermark',
    name: 'Watermark',
    icon: '💧',
    description: 'Add watermark to PDF',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  },
  {
    id: 'pagenumber',
    name: 'Page Numbers',
    icon: '🔢',
    description: 'Add page numbers to PDF',
    acceptedTypes: ['application/pdf'],
    multipleFiles: false
  }
];