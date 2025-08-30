import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Camera, Video, VideoOff } from "lucide-react";
import * as faceDetection from '@tensorflow-models/face-detection';
import '@tensorflow/tfjs-backend-webgl';

export function LiveDetection() {
  const [cameraActive, setCameraActive] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<faceDetection.FaceDetector | null>(null);
  const animationFrameId = useRef<number | null>(null);

  // Start camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraActive(true);
        };
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setIsDetecting(false);
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
    setTimeout(() => {}, 1000); // Give browser time to release camera
  };

  // Face detection loop
  const detectFaces = async () => {
    if (!detectorRef.current || !videoRef.current || videoRef.current.readyState !== 4) {
      animationFrameId.current = requestAnimationFrame(detectFaces);
      return;
    }
    const faces = await detectorRef.current.estimateFaces(videoRef.current);
    drawDetections(faces);
    animationFrameId.current = requestAnimationFrame(detectFaces);
  };

  // Draw detections
  const drawDetections = (faces: any[]) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#00FF00';
    ctx.lineWidth = 2;
    faces.forEach(face => {
      const box = face.box;
      ctx.strokeRect(box.xMin, box.yMin, box.xMax - box.xMin, box.yMax - box.yMin);
    });
  };

  // Toggle detection
  const toggleDetection = async () => {
    if (!isDetecting) {
      if (!detectorRef.current) {
        detectorRef.current = await faceDetection.createDetector(faceDetection.SupportedModels.MediaPipeFaceDetector, {
          runtime: 'tfjs',
          maxFaces: 5,
          modelType: 'short'
        });
      }
      detectFaces();
      setIsDetecting(true);
    } else {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
      setIsDetecting(false);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (detectorRef.current) {
        detectorRef.current.dispose();
        detectorRef.current = null;
      }
    };
  }, []);

  // Adjust canvas size to video size
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const onLoadedMetadata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      };
      video.addEventListener('loadedmetadata', onLoadedMetadata);
      return () => {
        video.removeEventListener('loadedmetadata', onLoadedMetadata);
      };
    }
  }, [cameraActive]);

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Live Face Detection</span>
          <div className="flex items-center space-x-4">
            <Switch
              id="detection-mode"
              checked={isDetecting}
              onCheckedChange={toggleDetection}
              disabled={!cameraActive}
            />
            <Label htmlFor="detection-mode">AI Detection</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={startCamera}
              disabled={cameraActive}
              aria-label="Start Camera"
              title="Start Camera"
            >
              <Video className="mr-2 h-4 w-4" />
              Start Camera
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={stopCamera}
              disabled={!cameraActive}
              aria-label="Stop Camera"
              title="Stop Camera"
            >
              <VideoOff className="mr-2 h-4 w-4" />
              Stop Camera
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
          {cameraActive ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-contain bg-black"
              />
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />
              {isDetecting && (
                <div className="absolute top-4 right-4 bg-primary/90 text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                  AI Detection Active
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted">
              <Camera className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Camera is off</p>
              <p className="text-sm text-muted-foreground mt-1">
                Click "Start Camera" to begin face detection
              </p>
            </div>
          )}
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-muted/50 p-4 rounded-lg">
            <h3 className="font-medium mb-2">Detection Status</h3>
            <p className="text-sm text-muted-foreground">
              {isDetecting
                ? "AI face detection is actively scanning for faces"
                : "AI detection is paused. Enable to start scanning"}
            </p>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <h3 className="font-medium mb-2">Camera Status</h3>
            <p className="text-sm text-muted-foreground">
              {cameraActive
                ? "Camera is active and streaming"
                : "Camera is currently disabled"}
            </p>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <h3 className="font-medium mb-2">System Info</h3>
            <p className="text-sm text-muted-foreground">
              TensorFlow.js v4.22.0 | WebGL Accelerated
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}