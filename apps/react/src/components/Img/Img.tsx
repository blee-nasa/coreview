import React, { useState, useEffect } from 'react';

import { getImage, IMAGES } from '@api';

import { ReactComponent } from '../ReactComponent';

const DEFAULT_ALT_TEXT = "No Image Description Provided";
const ACCESSIBILITY_WARNING = "Warning: <Img /> requires alt text for accessibility. Please provide a descriptive alt prop."

const IMG_DEFAULT = {
  WIDTH: 64,
  HEIGHT: 64,
}

interface ImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt: string;
}

export const Img = ({
  src = '',
  alt = DEFAULT_ALT_TEXT,
  ...props
}: ImgProps) => {
  const [valid, setValid] = useState(false);

  const [loading, setLoading] = useState(true);

  const handleSetValid = (isValid: boolean) => {
    setValid(isValid);
    setLoading(false);
  }

  useEffect(() => {
    if (alt === DEFAULT_ALT_TEXT) {
      console.warn(ACCESSIBILITY_WARNING);
    }
  }, [])

  useEffect(() => {
    if (!src) return;
    const image = new Image();
    image.onload = () => handleSetValid(true);
    image.onerror = () => handleSetValid(false);
    image.src = getImage(src);
  }, [src]);

  return (
    <ReactComponent tag="span">
      {loading ? (
        <div
          className={props.className}
          style={{
            width: props.width || IMG_DEFAULT.WIDTH,
            height: props.height || IMG_DEFAULT.HEIGHT,
          }}
        />
      ) : valid ? (
        <img
          src={getImage(src)}
          alt={alt}
          {...props}
        />
      ) : (
        <img
          src={getImage(IMAGES.FALLBACK)}
          alt="Image not available"
          width={props.width ? props.width : IMG_DEFAULT.WIDTH}
          height={props.height ? props.height : IMG_DEFAULT.HEIGHT}
          {...props}
        />
      )}
    </ReactComponent>
  );
}
