import { useState, useEffect } from 'react';

function useScrollEnd(offset = 0): boolean {
  const [isScrollEnd, setIsScrollEnd] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Check if the user has scrolled to the bottom of the page
      const isAtBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - offset;
      
      // Update state
      setIsScrollEnd(isAtBottom);
    };

    // Add event listener for scroll
    window.addEventListener('scroll', handleScroll);

    // Cleanup the event listener
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [offset]);

  return isScrollEnd;
}

export default useScrollEnd;
