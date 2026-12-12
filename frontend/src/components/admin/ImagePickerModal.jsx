import React, { useState, useEffect } from 'react';
import { Upload, X, Check, Image as ImageIcon } from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../SafeImage';
import { useToast } from '../../context/ToastContext';

export default function ImagePickerModal({
  open,
  onClose,
  onSelect,
  multiple = false,
  folder = 'general',
}) {
  const { showToast } = useToast();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedUrls, setSelectedUrls] = useState([]);
  const [customUrl, setCustomUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    setSelectedUrls([]);
    setLoading(true);
    api
      .get('/upload/library')
      .then((res) => setAssets(res.data.assets || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      if (multiple && files.length > 1) {
        files.forEach((f) => formData.append('images', f));
        const { data } = await api.post(`/upload/multiple?folder=${folder}`, formData);
        setAssets((prev) => [...data.assets, ...prev]);
        showToast(data.message);
      } else {
        formData.append('image', files[0]);
        const { data } = await api.post(`/upload/single?folder=${folder}`, formData);
        setAssets((prev) => [data.asset, ...prev]);
        showToast('Image uploaded to media library.');
        if (!multiple) {
          onSelect(data.url);
          onClose();
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const toggleUrl = (url) => {
    if (!multiple) {
      onSelect(url);
      onClose();
      return;
    }
    setSelectedUrls((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
  };

  const handleUseCustomUrl = () => {
    const trimmed = customUrl.trim();
    if (!trimmed) return;
    if (multiple) {
      onSelect([...selectedUrls, trimmed]);
    } else {
      onSelect(trimmed);
    }
    setCustomUrl('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider">
              Centralized Media Library
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-neutral-500 hover:text-neutral-950">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer rounded-md">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload Image(s)'}
            <input
              type="file"
              accept="image/*"
              multiple={multiple}
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <div className="flex-1 flex gap-2 min-w-[240px]">
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Or paste external image URL (https://...)"
              className="flex-1 border border-neutral-300 bg-white px-3 py-2 text-xs rounded-md outline-none focus:border-neutral-950"
            />
            <button
              type="button"
              onClick={handleUseCustomUrl}
              className="px-3.5 py-2 border border-neutral-950 text-xs font-bold uppercase rounded-md hover:bg-neutral-950 hover:text-white"
            >
              Use URL
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="text-xs text-neutral-500">Loading media library...</p>
          ) : assets.length === 0 ? (
            <p className="text-xs text-neutral-500">No images uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {assets.map((asset) => {
                const isSelected = selectedUrls.includes(asset.url);
                return (
                  <button
                    key={asset._id}
                    type="button"
                    onClick={() => toggleUrl(asset.url)}
                    className={`group relative aspect-[3/4] rounded-lg overflow-hidden border-2 text-left transition-all ${
                      isSelected ? 'border-red-700 ring-2 ring-red-700/30' : 'border-neutral-200 hover:border-neutral-950'
                    }`}
                  >
                    <SafeImage
                      src={asset.url}
                      alt={asset.title}
                      className="w-full h-full object-cover"
                    />
                    {isSelected && (
                      <span className="absolute top-2 right-2 w-6 h-6 bg-red-700 text-white rounded-full flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-black/70 px-2 py-1 text-[10px] text-white truncate opacity-0 group-hover:opacity-100 transition-opacity">
                      {asset.title}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {multiple && (
          <div className="p-4 border-t border-neutral-200 flex items-center justify-between bg-neutral-50">
            <span className="text-xs text-neutral-600 font-semibold">
              {selectedUrls.length} image(s) selected
            </span>
            <button
              type="button"
              disabled={selectedUrls.length === 0}
              onClick={() => {
                onSelect(selectedUrls);
                onClose();
              }}
              className="px-5 py-2 bg-neutral-950 disabled:bg-neutral-300 text-white text-xs font-bold uppercase tracking-wider rounded-md"
            >
              Add Selected
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
