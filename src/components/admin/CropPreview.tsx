"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import type { CropConfig } from "@/types/gallery";
import { cropGeometry } from "@/lib/image-crop";

export function PhotoCropCanvas({
  image,
  crop,
  width,
  height,
  ...canvasProps
}: ComponentPropsWithoutRef<"canvas"> & {
  image: HTMLImageElement | null;
  crop: CropConfig;
  width: number;
  height: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, width, height);
    if (!image) return;
    const rect = cropGeometry(image.naturalWidth, image.naturalHeight, width, height, crop);
    context.drawImage(image, rect.x, rect.y, rect.width, rect.height);
  }, [image, crop, width, height]);

  return <canvas {...canvasProps} ref={canvas} width={width} height={height} />;
}
