import { useState } from "react";
import { Box, Flex, IconButton } from "@chakra-ui/react";
import PropTypes from "prop-types";
import { FaCheck, FaCopy } from "react-icons/fa";

// A terminal command with a copy button
export default function CommandLine({ children }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(children).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => {}, // the text can still be selected
    );
  return (
    <Flex align="center" gap={2} pl={3} pr={1} py={1} borderRadius="lg" bg="tile">
      <Box as="code" flex={1} minW={0} fontSize="sm" textAlign="left" overflowWrap="anywhere">
        {children}
      </Box>
      <IconButton size="sm" variant="ghost" aria-label={copied ? "Copied" : `Copy ${children}`} icon={copied ? <FaCheck /> : <FaCopy />} onClick={copy} />
    </Flex>
  );
}
CommandLine.propTypes = { children: PropTypes.string.isRequired };
