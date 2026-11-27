import { useRef, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (file: File, dataUrl: string) => void;
  accept?: string;
  label?: string;
}

const VALID_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export default function ImageUploader({
  onImageSelected,
  accept = 'image/png,image/jpeg,image/webp',
  label = 'Upload your own image (PNG, JPG, WEBP)',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    setError(null);
    if (!file) return;

    if (!VALID_TYPES.includes(file.type)) {
      setError(`Unsupported file type "${file.type || file.name}". Please upload a PNG, JPG, or WEBP image.`);
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('File is too large (max 15 MB). Please choose a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImageSelected(file, reader.result);
      } else {
        setError('Could not read the selected file.');
      }
    };
    reader.onerror = () => setError('Error reading file from disk.');
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`cursor-pointer rounded-xl border border-dashed p-4 transition-all flex items-center gap-3.5 ${
          dragging
            ? 'border-blue-400 bg-blue-500/10'
            : 'border-slate-700 bg-graphite-900/60 hover:border-blue-500/50 hover:bg-graphite-700/40'
        }`}
      >
        <div className="w-10 h-10 rounded-lg bg-graphite-700 border border-slate-700 flex items-center justify-center flex-shrink-0">
          <Upload size={18} className="text-blue-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-200 truncate">{label}</p>
          <p className="text-xs text-slate-500">Click to browse or drag &amp; drop an image file</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          <AlertCircle size={14} className="mt-0.5 flex-shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
