import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as faceDetection from '@tensorflow-models/face-detection';
import '@tensorflow/tfjs-backend-webgl';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, CameraOff, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WebcamFeedProps {
  onFaceDetected: (detected: boolean) => void;
  isActive: boolean;
  onToggle: () => void;
}

const WebcamFeed: React.FC<WebcamFeedProps> = ({ onFaceDetected, isActive, onToggle }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<faceDetection.FaceDetector | null>(null);
  const animationRef = useRef<number>();
  
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { toast } = useToast();

  const initializeModel = useCallback(async () => {
    if (detectorRef.current) return;
    
    setIsModelLoading(true);
    setError(null);
    
    try {
      await tf.ready();
      
      const model = faceDetection.SupportedModels.MediaPipeFaceDetector;
      const detectorConfig = {
        runtime: 'tfjs' as const,
        modelType: 'short' as const,
        maxFaces: 1,
      };
      
      detectorRef.current = await faceDetection.createDetector(model, detectorConfig);
      setIsModelReady(true);
      
      toast({
        title: "AI Model Ready",
        description: "Face detection model loaded successfully",
      });
    } catch (err) {
      console.error('Error loading face detection model:', err);
      setError('Failed to load AI model. Please refresh and try again.');
      toast({
        title: "Model Error",
        description: "Could not load face detection model",
        variant: "destructive",
      });
    } finally {
      setIsModelLoading(false);
    }
  }, [toast]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        }
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      toast({
        title: "Camera Active",
        description: "Webcam connected successfully",
      });
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Camera access denied. Please allow camera permissions.');
      toast({
        title: "Camera Error",
        description: "Could not access camera. Check permissions.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    setFaceDetected(false);
    onFaceDetected(false);
  }, [onFaceDetected]);

  const detectFaces = useCallback(async () => {
    if (!detectorRef.current || !videoRef.current || !canvasRef.current) return;
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (!ctx || video.videoWidth === 0) return;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Detect faces
      const faces = await detectorRef.current.estimateFaces(video);
      
      const hasFace = faces.length > 0;
      
      if (hasFace !== faceDetected) {
        setFaceDetected(hasFace);
        onFaceDetected(hasFace);
      }
      
      // Draw bounding boxes
      faces.forEach((face) => {
        const { xMin, yMin, width, height } = face.box;
        
        ctx.strokeStyle = hasFace ? '#10B981' : '#3B82F6';
        ctx.lineWidth = 3;
        ctx.strokeRect(xMin, yMin, width, height);
        
        // Add glow effect
        ctx.shadowColor = hasFace ? '#10B981' : '#3B82F6';
        ctx.shadowBlur = 10;
        ctx.strokeRect(xMin, yMin, width, height);
        ctx.shadowBlur = 0;
      });
      
    } catch (err) {
      console.error('Face detection error:', err);
    }
    
    if (isActive && streamRef.current) {
      animationRef.current = requestAnimationFrame(detectFaces);
    }
  }, [faceDetected, onFaceDetected, isActive]);

  useEffect(() => {
    if (isActive && isModelReady && streamRef.current) {
      detectFaces();
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, isModelReady, detectFaces]);

  useEffect(() => {
    if (isActive) {
      initializeModel();
      startCamera();
    } else {
      stopCamera();
    }
    
    return () => {
      stopCamera();
    };
  }, [isActive, initializeModel, startCamera, stopCamera]);

  return (
    <Card className="glass-card p-6 animate-slide-up">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {faceDetected ? (
              <Eye className="h-5 w-5 text-success animate-success-pulse" />
            ) : (
              <EyeOff className="h-5 w-5 text-muted-foreground" />
            )}
            <h3 className="text-lg font-semibold">
              Face Detection {faceDetected && <span className="text-success">Active</span>}
            </h3>
          </div>
          
          <Button
            onClick={onToggle}
            variant={isActive ? "destructive" : "default"}
            size="sm"
            className={isActive ? "bg-danger hover:bg-danger/90" : "bg-gradient-primary hover:opacity-90"}
            disabled={isModelLoading}
          >
            {isActive ? (
              <>
                <CameraOff className="h-4 w-4 mr-2" />
                Stop Camera
              </>
            ) : (
              <>
                <Camera className="h-4 w-4 mr-2" />
                Start Camera
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-danger/20 border border-danger/30 rounded-lg text-danger text-sm">
            {error}
          </div>
        )}

        {isModelLoading && (
          <div className="p-4 text-center text-muted-foreground">
            <div className="animate-spin inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full mb-2"></div>
            <p>Loading AI model...</p>
          </div>
        )}

        <div className="relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full rounded-lg transition-all duration-300 ${
              faceDetected 
                ? 'shadow-glow-success animate-success-pulse' 
                : 'shadow-glow-primary'
            }`}
            style={{ maxHeight: '400px' }}
          />
          <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full pointer-events-none rounded-lg"
          />
          
          {isActive && (
            <div className="absolute top-3 right-3">
              <div className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md ${
                faceDetected 
                  ? 'bg-success/20 text-success border border-success/30' 
                  : 'bg-warning/20 text-warning border border-warning/30'
              }`}>
                {faceDetected ? 'Present' : 'Away'}
              </div>
            </div>
          )}
        </div>

        <div className="text-xs text-muted-foreground text-center">
          {isActive ? (
            faceDetected ? (
              <span className="text-success">✓ Face detected - Work session active</span>
            ) : (
              <span className="text-warning">⚠ No face detected - Session paused</span>
            )
          ) : (
            "Click 'Start Camera' to begin face detection"
          )}
        </div>
      </div>
    </Card>
  );
};

export default WebcamFeed;