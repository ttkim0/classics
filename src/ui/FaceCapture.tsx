import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../state/gameStore';

export function FaceCaptureGate() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamReady, setStreamReady] = useState(false);
  const setPlayerFace = useGameStore((s) => s.setPlayerFace);
  const setPhase = useGameStore((s) => s.setPhase);

  useEffect(() => {
    let stream: MediaStream | null = null;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setStreamReady(true);
        }
      } catch (e) {
        // Camera may be momentarily busy (StrictMode double-mount in dev) or
        // truly unavailable — either way the player can just Skip. No scary
        // message, since it's often a false alarm and the camera works fine.
        console.warn('camera init failed (you can Skip):', e);
      }
    })();
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, []);

  const capture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.85);
    setPlayerFace(dataUrl);
    setPhase('city-select');
  };

  const skip = () => setPhase('city-select');

  return (
    <div style={{
      position: 'fixed', inset: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at center, #2a1a08 0%, #000 100%)',
      color: '#f5e9c8', fontFamily: 'Georgia, serif',
    }}>
      <h1 style={{ fontSize: 36, margin: 0, letterSpacing: 2 }}>The Call of Diogenes</h1>
      <p style={{ opacity: 0.8, maxWidth: 520, textAlign: 'center', lineHeight: 1.6 }}>
        Before you walk among the philosophers of antiquity, look into the mirror.
        Your likeness will be carried into the ancient world.
      </p>
      <video
        ref={videoRef}
        muted
        playsInline
        style={{
          width: 480, height: 360,
          borderRadius: 8,
          border: '1px solid #8a6f3f',
          background: '#000',
          transform: 'scaleX(-1)',
        }}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
        <button
          onClick={capture}
          disabled={!streamReady}
          style={{
            padding: '10px 20px',
            background: '#8a6f3f',
            border: 'none',
            borderRadius: 4,
            color: '#1a1208',
            cursor: streamReady ? 'pointer' : 'not-allowed',
            fontFamily: 'Georgia, serif',
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          Capture & enter
        </button>
        <button
          onClick={skip}
          style={{
            padding: '10px 20px',
            background: 'transparent',
            border: '1px solid #8a6f3f',
            borderRadius: 4,
            color: '#f5e9c8',
            cursor: 'pointer',
            fontFamily: 'Georgia, serif',
            fontSize: 15,
          }}
        >
          Skip
        </button>
      </div>
    </div>
  );
}
