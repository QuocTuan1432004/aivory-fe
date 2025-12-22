/**
 * Audio Test Utility - Debug và verify audio recording
 * Thêm vào pronunciation page để test
 */

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Play, Info } from "lucide-react";

interface AudioTestProps {
  audioBlob: Blob | null;
  word?: string;
}

export function AudioTest({ audioBlob, word }: AudioTestProps) {
  if (!audioBlob) return null;

  const downloadAudio = () => {
    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement("a");
    a.href = url;

    // Get extension from MIME type
    let extension = "webm";
    if (audioBlob.type.includes("wav")) extension = "wav";
    else if (audioBlob.type.includes("ogg")) extension = "ogg";
    else if (audioBlob.type.includes("mp4")) extension = "mp4";

    a.download = `test-recording-${word || "audio"}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const playAudio = () => {
    const url = URL.createObjectURL(audioBlob);
    const audio = new Audio(url);
    audio.play();
    audio.onended = () => URL.revokeObjectURL(url);
  };

  const getAudioInfo = () => {
    const sizeKB = (audioBlob.size / 1024).toFixed(2);
    return {
      type: audioBlob.type,
      size: `${sizeKB} KB`,
      sizeBytes: audioBlob.size,
    };
  };

  const info = getAudioInfo();
  const isValidSize = audioBlob.size > 1000; // At least 1KB

  return (
    <Card className="p-4 bg-blue-50 border-blue-200">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-blue-900 mb-2">
            🔍 Audio Debug Info
          </p>
          <div className="text-xs space-y-1 text-blue-700">
            <div className="flex justify-between">
              <span>MIME Type:</span>
              <code className="bg-blue-100 px-2 py-0.5 rounded">
                {info.type}
              </code>
            </div>
            <div className="flex justify-between">
              <span>File Size:</span>
              <span
                className={
                  isValidSize
                    ? "text-green-700 font-semibold"
                    : "text-red-700 font-semibold"
                }
              >
                {info.size} {!isValidSize && "⚠️ Too small!"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Bytes:</span>
              <span>{info.sizeBytes}</span>
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <Button
              size="sm"
              variant="outline"
              onClick={playAudio}
              className="text-xs"
            >
              <Play className="w-3 h-3 mr-1" />
              Play
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={downloadAudio}
              className="text-xs"
            >
              <Download className="w-3 h-3 mr-1" />
              Download & Verify
            </Button>
          </div>

          <p className="text-xs text-blue-600 mt-2">
            💡 Download file và mở bằng VLC/media player để verify audio có đúng
            không
          </p>
        </div>
      </div>
    </Card>
  );
}
