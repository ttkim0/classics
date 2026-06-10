import { useEffect, useRef } from 'react';

const SENSITIVITY = 0.0025;

export function useMouseLook() {
  const yaw = useRef(0);

  useEffect(() => {
    const onClick = () => {
      if (document.pointerLockElement !== document.body) {
        document.body.requestPointerLock();
      }
    };
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement === document.body) {
        yaw.current -= e.movementX * SENSITIVITY;
      }
    };
    window.addEventListener('click', onClick);
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('click', onClick);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return yaw;
}
