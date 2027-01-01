import { useEffect, useRef, useState } from "react";
import { Box, Button, Text } from "@chakra-ui/react";
import PropTypes from "prop-types";

// A card's description: as many lines as the card has room for (at least one), and a button for the rest, if any.
// The box starts one line high and grows into the card's free space; the text is then cut at the last whole line.
function CardText({ children }) {
  const box = useRef(null);
  const text = useRef(null);
  const [open, setOpen] = useState(false);
  const [{ lines, fits }, setRoom] = useState({ lines: 1, fits: false });

  useEffect(() => {
    if (open) return undefined;
    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(text.current).lineHeight);
      const room = Math.max(1, Math.floor((box.current.clientHeight + 1) / lineHeight));
      setRoom({ lines: room, fits: text.current.scrollHeight <= room * lineHeight + 1 });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [open, children]);

  return (
    <>
      <Box ref={box} flex={open ? "none" : "1 0 1.5rem"} minH={0} height={open ? "auto" : "1.5rem"} overflow="hidden">
        <Text ref={text} lineHeight="1.5rem" noOfLines={open ? undefined : lines}>
          {children}
        </Text>
      </Box>
      {(open || !fits) && (
        <Button variant="link" colorScheme="teal" fontSize="sm" alignSelf="flex-start" flexShrink={0} aria-expanded={open} onClick={() => setOpen(!open)}>
          Show {open ? "Less" : "More"}
        </Button>
      )}
    </>
  );
}

CardText.propTypes = { children: PropTypes.node };

export default CardText;
