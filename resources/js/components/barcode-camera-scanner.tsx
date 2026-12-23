import {
    BarcodeFormat,
    BinaryBitmap,
    DecodeHintType,
    HybridBinarizer,
    MultiFormatReader,
    NotFoundException,
    RGBLuminanceSource,
} from '@zxing/library';
import {
    Camera,
    CameraOff,
    FlipHorizontal2,
    RefreshCw,
    ScanLine,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type CameraDevice = {
    deviceId: string;
    label: string;
};

type BarcodeCameraScannerProps = {
    disabled?: boolean;
    onDetected: (code: string) => void;
};

function playScanBeep(): void {
    try {
        const AudioCtx =
            window.AudioContext ||
            (
                window as unknown as {
                    webkitAudioContext?: typeof AudioContext;
                }
            ).webkitAudioContext;

        if (!AudioCtx) {
            return;
        }

        const ctx = new AudioCtx();
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, ctx.currentTime);
        oscillator.frequency.setValueAtTime(1175, ctx.currentTime + 0.06);

        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.17);
        oscillator.onended = () => {
            void ctx.close();
        };
    } catch {
        // Ignore audio playback errors if browser autoplay policy blocks sound.
    }
}

export function BarcodeCameraScanner({
    disabled = false,
    onDetected,
}: BarcodeCameraScannerProps) {
    const [active, setActive] = useState(false);
    const [starting, setStarting] = useState(false);
    const [mirrored, setMirrored] = useState(false);
    const [devices, setDevices] = useState<CameraDevice[]>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('default');
    const [cameraError, setCameraError] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const lastScanRef = useRef<{ code: string; at: number }>({
        code: '',
        at: 0,
    });
    const onDetectedRef = useRef(onDetected);

    useEffect(() => {
        onDetectedRef.current = onDetected;
    }, [onDetected]);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            for (const track of streamRef.current.getTracks()) {
                track.stop();
            }
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setActive(false);
    }, []);

    const startCamera = useCallback(
        async (deviceIdToUse?: string) => {
            if (!navigator.mediaDevices?.getUserMedia) {
                setCameraError(
                    'Browser tidak mendukung akses kamera atau halaman belum dibuka melalui HTTPS / localhost.',
                );
                return;
            }

            setStarting(true);
            setCameraError(null);

            try {
                if (streamRef.current) {
                    for (const track of streamRef.current.getTracks()) {
                        track.stop();
                    }
                }

                const chosenId = deviceIdToUse ?? selectedDeviceId;
                const videoConstraints: MediaTrackConstraints =
                    chosenId && chosenId !== 'default'
                        ? {
                              deviceId: { exact: chosenId },
                              width: { ideal: 1280 },
                              height: { ideal: 720 },
                          }
                        : {
                              facingMode: { ideal: 'environment' },
                              width: { ideal: 1280 },
                              height: { ideal: 720 },
                          };

                const stream = await navigator.mediaDevices.getUserMedia({
                    video: videoConstraints,
                    audio: false,
                });

                streamRef.current = stream;

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }

                const mediaDevices =
                    await navigator.mediaDevices.enumerateDevices();
                const videoInputs = mediaDevices
                    .filter((d) => d.kind === 'videoinput')
                    .map((d, idx) => ({
                        deviceId: d.deviceId,
                        label: d.label || `Kamera ${idx + 1}`,
                    }));
                setDevices(videoInputs);

                const activeTrack = stream.getVideoTracks()[0];
                const activeDeviceId = activeTrack?.getSettings().deviceId;
                if (activeDeviceId) {
                    setSelectedDeviceId(activeDeviceId);
                }

                setActive(true);
            } catch {
                setCameraError(
                    'Gagal mengakses kamera. Pastikan izin kamera diizinkan di browser dan tidak sedang dipakai aplikasi lain.',
                );
                stopCamera();
            } finally {
                setStarting(false);
            }
        },
        [selectedDeviceId, stopCamera],
    );

    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, [stopCamera]);

    useEffect(() => {
        if (!active || disabled) {
            return;
        }

        const hints = new Map();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.EAN_13,
            BarcodeFormat.QR_CODE,
        ]);
        hints.set(DecodeHintType.TRY_HARDER, true);

        const reader = new MultiFormatReader();
        reader.setHints(hints);

        if (!canvasRef.current) {
            canvasRef.current = document.createElement('canvas');
        }
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        const intervalId = window.setInterval(() => {
            const video = videoRef.current;
            if (
                !video ||
                !ctx ||
                video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
                video.videoWidth === 0 ||
                video.videoHeight === 0
            ) {
                return;
            }

            const targetWidth = Math.min(video.videoWidth, 960);
            const scale = targetWidth / video.videoWidth;
            const targetHeight = Math.max(
                1,
                Math.round(video.videoHeight * scale),
            );

            canvas.width = targetWidth;
            canvas.height = targetHeight;
            ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

            try {
                const imageData = ctx.getImageData(
                    0,
                    0,
                    targetWidth,
                    targetHeight,
                );
                const data = imageData.data;
                const len = targetWidth * targetHeight;
                const luminances = new Uint8ClampedArray(len);

                for (let i = 0, j = 0; i < len; i += 1, j += 4) {
                    luminances[i] =
                        (data[j] + data[j + 1] * 2 + data[j + 2]) >> 2;
                }

                const source = new RGBLuminanceSource(
                    luminances,
                    targetWidth,
                    targetHeight,
                );
                const bitmap = new BinaryBitmap(new HybridBinarizer(source));
                const result = reader.decodeWithState(bitmap);
                const text = result.getText().trim();

                if (text !== '') {
                    const now = Date.now();
                    const last = lastScanRef.current;
                    if (text === last.code && now - last.at < 2500) {
                        return;
                    }
                    lastScanRef.current = { code: text, at: now };
                    playScanBeep();
                    onDetectedRef.current(text);
                }
            } catch (err) {
                if (!(err instanceof NotFoundException)) {
                    reader.reset();
                }
            }
        }, 160);

        return () => {
            window.clearInterval(intervalId);
            reader.reset();
        };
    }, [active, disabled]);

    const handleDeviceChange = (newDeviceId: string) => {
        setSelectedDeviceId(newDeviceId);
        if (active) {
            void startCamera(newDeviceId);
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    {!active ? (
                        <Button
                            type="button"
                            onClick={() => void startCamera()}
                            disabled={disabled || starting}
                            className="bg-[#1e40af] text-white hover:bg-[#1e3a8a]"
                        >
                            {starting ? (
                                <RefreshCw className="mr-2 size-4 animate-spin" />
                            ) : (
                                <Camera className="mr-2 size-4" />
                            )}
                            Nyalakan Kamera Scanner
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={stopCamera}
                        >
                            <CameraOff className="mr-2 size-4" />
                            Matikan Kamera
                        </Button>
                    )}

                    {active && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setMirrored((prev) => !prev)}
                            title="Cerminkan tampilan pratinjau kamera"
                        >
                            <FlipHorizontal2 className="mr-1.5 size-4" />
                            Mirror Kamera
                        </Button>
                    )}
                </div>

                {active && devices.length > 1 && (
                    <div className="w-full sm:w-64">
                        <Select
                            value={selectedDeviceId}
                            onValueChange={handleDeviceChange}
                        >
                            <SelectTrigger className="h-9 text-xs">
                                <SelectValue placeholder="Pilih perangkat kamera" />
                            </SelectTrigger>
                            <SelectContent>
                                {devices.map((device) => (
                                    <SelectItem
                                        key={device.deviceId}
                                        value={device.deviceId}
                                    >
                                        {device.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {cameraError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                    {cameraError}
                </div>
            )}

            <div
                className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 ${
                    active ? 'block' : 'hidden'
                }`}
            >
                <video
                    ref={videoRef}
                    playsInline
                    muted
                    className={`aspect-video max-h-80 w-full object-cover ${
                        mirrored ? '-scale-x-100' : ''
                    }`}
                />

                {/* Viewfinder targeting box */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-4">
                    <div className="relative h-32 w-full max-w-sm rounded-2xl border-2 border-emerald-400/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.38)]">
                        <div className="absolute top-1/2 right-3 left-3 h-0.5 -translate-y-1/2 bg-rose-500/90 shadow-[0_0_8px_rgba(244,63,94,0.9)]" />
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-[11px] font-medium text-white">
                        <ScanLine className="size-3.5 text-emerald-400" />
                        Arahkan barcode NIS siswa ke dalam kotak hijau
                    </div>
                </div>
            </div>
        </div>
    );
}
