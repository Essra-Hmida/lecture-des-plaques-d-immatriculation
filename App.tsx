import React, { useState, useCallback } from 'react';
import ImageUploader from './components/ImageUploader';
import ResultCard from './components/ResultCard';
import { ProcessedImage } from './types';
import { analyzeLicensePlate } from './services/geminiService';

const App: React.FC = () => {
  const [images, setImages] = useState<ProcessedImage[]>([]);

  const processImage = async (imageItem: ProcessedImage) => {
    try {
      const result = await analyzeLicensePlate(imageItem.file);
      setImages(prev => prev.map(img => 
        img.id === imageItem.id 
          ? { ...img, status: 'success', result } 
          : img
      ));
    } catch (error) {
      setImages(prev => prev.map(img => 
        img.id === imageItem.id 
          ? { ...img, status: 'error', errorMsg: error instanceof Error ? error.message : "AI processing failed" } 
          : img
      ));
    }
  };

  const handleFilesSelected = useCallback((files: File[]) => {
    const newImages: ProcessedImage[] = files.map(file => ({
      id: Math.random().toString(36).substring(7),
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'idle'
    }));

    setImages(prev => [...newImages, ...prev]);

    // Auto-start processing for new images
    newImages.forEach(img => {
        setImages(prev => prev.map(i => i.id === img.id ? { ...i, status: 'processing' } : i));
        processImage(img);
    });
  }, []);

  const handleRetry = (id: string) => {
    const imageToRetry = images.find(img => img.id === id);
    if (imageToRetry) {
      setImages(prev => prev.map(img => 
        img.id === id ? { ...img, status: 'processing', errorMsg: undefined } : img
      ));
      processImage(imageToRetry);
    }
  };

  const handleRemove = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const stats = {
    total: images.length,
    success: images.filter(i => i.status === 'success').length,
    avgConfidence: images.filter(i => i.result).reduce((acc, curr) => acc + (curr.result?.confidence || 0), 0) / (images.filter(i => i.result).length || 1)
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              TN
            </div>
            <h1 className="text-xl font-bold text-gray-900">PlateReader AI</h1>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-gray-500">Engine</span>
              <span className="font-semibold text-indigo-600">Gemini 2.5 Flash</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro / Context */}
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-8 text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-4">Advanced Tunisian Plate Recognition</h2>
          <p className="text-indigo-100 max-w-2xl text-lg leading-relaxed">
            Unlike traditional OCR (OpenCV/EasyOCR) which struggles with noise, tilt, and perspective distortion, 
            this tool uses <strong>GenAI Vision</strong> to "see" and interpret plates like a human. 
            Upload your noisy or tilted dataset images below.
          </p>
        </div>

        {/* Upload Area */}
        <section>
          <ImageUploader onFilesSelected={handleFilesSelected} />
        </section>

        {/* Stats Bar */}
        {images.length > 0 && (
          <div className="flex gap-6 border-b border-gray-200 pb-4">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Processed</span>
              <p className="text-2xl font-bold text-gray-900">{stats.success} <span className="text-gray-400 text-lg">/ {stats.total}</span></p>
            </div>
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Avg Confidence</span>
              <p className="text-2xl font-bold text-gray-900">{(stats.avgConfidence * 100).toFixed(1)}%</p>
            </div>
          </div>
        )}

        {/* Results Grid */}
        <section className="space-y-4">
          {images.map((image) => (
            <ResultCard 
              key={image.id} 
              data={image} 
              onRetry={handleRetry} 
              onRemove={handleRemove} 
            />
          ))}
          
          {images.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              No images uploaded yet.
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;