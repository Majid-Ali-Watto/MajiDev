import PropTypes from "prop-types";
import { Box, Flex, Link, useColorModeValue } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { isSafeLink } from "../data/siteContent";
import { matchLine } from "../utils/jobMatch";

// The assistant's **bold** and [label](url), as React elements (never HTML); anything else stays text.
// With `plainLinks` a link is shown as its label and address, not to click: for /admin, where a visitor's question may have
// made the AI write a link that only looks trustworthy.
export function RichText({ text, onNavigate, plainLinks }) {
  const linkColor = useColorModeValue("teal.600", "teal.200");
  return text.split(/(\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\))/).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <b key={i}>
          <RichText text={part.slice(2, -2)} onNavigate={onNavigate} plainLinks={plainLinks} />
        </b>
      );
    }
    const [, label, url] = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) ?? [];
    if (!url || !isSafeLink(url)) return label ?? part;
    if (plainLinks) return `${label} (${url})`;
    const target = /^\/(?!\/)/.test(url) ? { as: RouterLink, to: url, onClick: onNavigate } : { href: url, isExternal: true };
    return (
      <Link key={i} {...target} color={linkColor} textDecoration="underline" textUnderlineOffset="3px">
        {label}
      </Link>
    );
  });
}
RichText.propTypes = { text: PropTypes.string.isRequired, onNavigate: PropTypes.func, plainLinks: PropTypes.bool };

// An answer line by line, with "- " lines as bullets and a job match's lines under their mark
export function Answer({ text, onNavigate, plainLinks }) {
  const bulletColor = useColorModeValue("teal.500", "teal.300");
  return text.split("\n").map((line, i, lines) => {
    const [mark, requirement] = matchLine(line) ?? [];
    const point = requirement ?? line.match(/^\s*[-*•]\s+(.*)/)?.[1];
    if (point === undefined) {
      return (
        <Box key={i} minH="0.7em">
          <RichText text={line} onNavigate={onNavigate} plainLinks={plainLinks} />
        </Box>
      );
    }
    return (
      <Flex key={i} gap={2} mt={lines[i - 1]?.trim() ? 1.5 : 0}>
        {mark ? <Box flexShrink={0}>{mark}</Box> : <Box boxSize="5px" mt="0.55em" borderRadius="full" bg={bulletColor} flexShrink={0} />}
        <Box minW={0}>
          <RichText text={point} onNavigate={onNavigate} plainLinks={plainLinks} />
        </Box>
      </Flex>
    );
  });
}
Answer.propTypes = RichText.propTypes;
