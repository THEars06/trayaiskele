"use client";

import { useState, useCallback, useEffect } from "react";
import Cropper, { Area } from "react-easy-crop";
import { ZoomIn, ZoomOut, RotateCw, RotateCcw, RefreshCw, X, Scissors } from "lucide-react";

interface CropModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCrop: (file: File, dataUrl: string) => void;
  image: string;
  aspectRatio?: number;
  targetWidth?: number;
  targetHeight?: number;
  title?: string;
}

const CropModal = ({
  isOpen,
  onClose,
  onCrop,
  image,
  aspectRatio = 1,
  targetWidth = 1200,
  targetHeight = 1200,
  title,
}: CropModalProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [loading, setLoading] = useState(false);

  const modalTitle = title || "Fotoğrafı Kırp";

  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setRotation(0);
      setCrop({ x: 0, y: 0 });
    }
  }, [isOpen]);

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.addEventListener("load", () => resolve(img));
      img.addEventListener("error", (e) => reject(e));
      img.setAttribute("crossOrigin", "anonymous");
      img.src = url;
    });

  const getRadianAngle = (deg: number) => (deg * Math.PI) / 180;

  const rotateSize = (w: number, h: number, rot: number) => {
    const r = getRadianAngle(rot);
    return {
      width: Math.abs(Math.cos(r) * w) + Math.abs(Math.sin(r) * h),
      height: Math.abs(Math.sin(r) * w) + Math.abs(Math.cos(r) * h),
    };
  };

  const getCroppedImg = async (
    src: string,
    pixelCrop: Area,
    rot = 0,
  ): Promise<{ file: File; url: string } | null> => {
    const img = await createImage(src);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const rotRad = getRadianAngle(rot);
    const { width: bw, height: bh } = rotateSize(img.width, img.height, rot);

    canvas.width = bw;
    canvas.height = bh;
    ctx.translate(bw / 2, bh / 2);
    ctx.rotate(rotRad);
    ctx.translate(-img.width / 2, -img.height / 2);
    ctx.drawImage(img, 0, 0);

    const data = ctx.getImageData(pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height);
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    ctx.putImageData(data, 0, 0);

    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = targetWidth;
    finalCanvas.height = targetHeight;
    const fctx = finalCanvas.getContext("2d");
    if (!fctx) return null;
    fctx.drawImage(canvas, 0, 0, targetWidth, targetHeight);

    return new Promise((resolve) => {
      const mime = "image/jpeg";
      finalCanvas.toBlob((blob) => {
        if (!blob) { resolve(null); return; }
        const file = new File([blob], "cropped.jpg", { type: mime });
        resolve({ file, url: URL.createObjectURL(blob) });
      }, mime, 0.92);
    });
  };

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;
    try {
      setLoading(true);
      const result = await getCroppedImg(image, croppedAreaPixels, rotation);
      if (result) {
        onCrop(result.file, result.url);
        onClose();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#f68a1f]/10 flex items-center justify-center">
              <Scissors className="w-4 h-4 text-[#f68a1f]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0f1c2d]">{modalTitle}</h2>
              <p className="text-xs text-gray-400">{targetWidth} × {targetHeight} px</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-0">
          <div className="relative flex-1 bg-gray-900 min-h-[320px]">
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspectRatio}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              restrictPosition
              showGrid
            />
          </div>

          <div className="w-full md:w-64 flex flex-col gap-4 p-5 border-t md:border-t-0 md:border-l border-gray-100 overflow-y-auto">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Yakınlaştır</span>
                <span className="text-xs font-bold text-[#f68a1f]">{Math.round(zoom * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoom((z) => Math.max(1, parseFloat((z - 0.1).toFixed(1))))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-[#f68a1f] hover:border-[#f68a1f] transition-colors"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min={1} max={3} step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="flex-1 accent-[#f68a1f] cursor-pointer"
                />
                <button
                  onClick={() => setZoom((z) => Math.min(3, parseFloat((z + 0.1).toFixed(1))))}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-[#f68a1f] hover:border-[#f68a1f] transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Döndür</span>
                <span className="text-xs font-bold text-[#f68a1f]">{rotation}°</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRotation((r) => r - 90)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-[#f68a1f] hover:border-[#f68a1f] transition-colors"
                  title="-90°"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min={0} max={360} step={1}
                  value={rotation}
                  onChange={(e) => setRotation(parseInt(e.target.value))}
                  className="flex-1 accent-[#f68a1f] cursor-pointer"
                />
                <button
                  onClick={() => setRotation((r) => r + 90)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-[#f68a1f] hover:border-[#f68a1f] transition-colors"
                  title="+90°"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              onClick={() => { setZoom(1); setRotation(0); setCrop({ x: 0, y: 0 }); }}
              className="flex items-center justify-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors py-1"
            >
              <RefreshCw className="w-3 h-3" />
              Sıfırla
            </button>

            <div className="flex-1" />

            <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="w-full py-2.5 bg-[#f68a1f] hover:bg-[#e57a0f] text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    İşleniyor...
                  </>
                ) : (
                  <>
                    <Scissors className="w-4 h-4" />
                    Kırp ve Kullan
                  </>
                )}
              </button>
              <button
                onClick={onClose}
                disabled={loading}
                className="w-full py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-sm font-medium rounded-xl transition-colors"
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CropModal;
