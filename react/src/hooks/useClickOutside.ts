import { useEffect, useRef } from 'react';

export const useClickOutside = callback => {

  const ref = useRef();

  useEffect(() => {
    const handleClick = ({ target }) => {
      if (ref.current && !ref.current.contains(target)) {
        callback();
      }
    }

    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
    }
  }, [callback])

  return ref;
}
