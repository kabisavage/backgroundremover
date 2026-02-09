
import React, { useRef } from 'react';
import { Upload, Focus } from 'lucide-react';

interface UploaderProps {
  onUpload: (base64: string) => void;
}

export const Uploader: React.FC<UploaderProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpload(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      onClick={() => fileInputRef.current?.click()}
      className="w-full max-w-4xl mx-auto h-[450px] glass-card flex flex-col items-center justify-center gap-10 cursor-pointer group relative hover:border-white/20 transition-all duration-500 glow-orange overflow-hidden"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />
      
      {/* Decorative inner glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>

      <div className="relative w-56 h-56 flex items-center justify-center">
        <div className="absolute inset-0 border border-white/5 rounded-full group-hover:scale-110 transition-transform duration-700"></div>
        <div className="absolute inset-4 border border-white/5 rounded-full group-hover:scale-105 transition-transform duration-700 delay-75"></div>
        
        <div className="relative p-10 rounded-full bg-white/[0.03] border border-white/10 group-hover:bg-white/[0.05] transition-colors duration-500">
          <Focus className="w-20 h-20 text-slate-300 group-hover:text-white transition-colors duration-500" />
          {/* Scanning corners */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-slate-500 group-hover:border-white transition-colors"></div>
          <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-slate-500 group-hover:border-white transition-colors"></div>
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-slate-500 group-hover:border-white transition-colors"></div>
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-slate-500 group-hover:border-white transition-colors"></div>
        </div>
      </div>

      <div className="text-center px-10 relative z-10">
        <h3 className="text-2xl font-bold mb-3 tracking-tight">Upload an Image</h3>
        <p className="text-slate-400 max-w-sm mx-auto font-medium">
          Drag and drop or click to browse
        </p>
      </div>

      <div className="absolute bottom-8 flex gap-4 opacity-40 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full border border-white/10 bg-white/5">Neural Isolation Active</span>
      </div>
    </div>
  );
};
