import React from 'react';
import { ProcessedImage, PlateType } from '../types';

interface ResultCardProps {
  data: ProcessedImage;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ data, onRetry, onRemove }) => {
  const getBadgeColor = (type?: PlateType) => {
    switch (type) {
      case PlateType.STANDARD: return 'bg-green-100 text-green-800 border-green-200';
      case PlateType.TEMPORARY: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case PlateType.STATE: return 'bg-red-100 text-red-800 border-red-200';
      case PlateType.MILITARY: return 'bg-gray-800 text-gray-100 border-gray-600';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row hover:shadow-md transition-shadow">
      {/* Image Preview */}
      <div className="w-full md:w-48 h-48 md:h-auto flex-shrink-0 bg-gray-100 relative group">
        <img 
          src={data.previewUrl} 
          alt="Plate" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <button 
             onClick={() => window.open(data.previewUrl, '_blank')}
             className="text-white text-sm font-medium hover:underline"
           >
             View Full
           </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-sm font-medium text-gray-500 truncate max-w-[200px]" title={data.file.name}>
              {data.file.name}
            </h3>
            {data.status === 'success' && data.result && (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getBadgeColor(data.result.plateType)}`}>
                {data.result.plateType}
              </span>
            )}
          </div>

          {data.status === 'processing' && (
            <div className="space-y-3 animate-pulse mt-2">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          )}

          {data.status === 'error' && (
            <div className="mt-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-100">
              <span className="font-semibold block mb-1">Analysis Failed</span>
              {data.errorMsg || "Unknown error occurred"}
            </div>
          )}

          {data.status === 'success' && data.result && (
            <div className="mt-1">
              <div className="text-3xl font-bold text-gray-900 font-mono tracking-tight dir-rtl" dir="rtl">
                {data.result.formattedNumber}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-4 text-xs text-gray-500">
                <div>
                  <span className="block uppercase tracking-wider text-[10px] font-semibold text-gray-400">Raw Text</span>
                  <span className="font-mono">{data.result.rawText}</span>
                </div>
                <div>
                  <span className="block uppercase tracking-wider text-[10px] font-semibold text-gray-400">Confidence</span>
                  <span className={`font-bold ${data.result.confidence > 0.8 ? 'text-green-600' : 'text-yellow-600'}`}>
                    {(data.result.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              {data.result.correctionNote && (
                <div className="mt-3 text-xs bg-indigo-50 text-indigo-700 p-2 rounded border border-indigo-100">
                  <span className="font-bold">AI Note:</span> {data.result.correctionNote}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          {data.status === 'error' && (
            <button 
              onClick={() => onRetry(data.id)}
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium px-3 py-1.5 rounded-md hover:bg-indigo-50 transition-colors"
            >
              Retry
            </button>
          )}
          <button 
            onClick={() => onRemove(data.id)}
            className="text-gray-400 hover:text-red-500 text-sm px-3 py-1.5 rounded-md hover:bg-red-50 transition-colors"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;