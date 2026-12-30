import { useEffect } from "react";
import PropTypes from "prop-types";
import { Box, Flex, IconButton, Tag, TagCloseButton, TagLabel, Text, Textarea, useColorModeValue } from "@chakra-ui/react";
import { FaPaperPlane, FaStop } from "react-icons/fa";
import { RichText } from "./ChatAnswer";

// The box to write in, with what the visitor needs to know around it
export default function ChatComposer({ inputRef, draft, onDraft, maxLength, isJob, onLeaveJob, isWaiting, onSend, onStop, error, isUsedUp, isNew, isWide, onNavigate }) {
  const inputBg = useColorModeValue("gray.50", "whiteAlpha.50");
  const errorBg = useColorModeValue("red.50", "rgba(254, 178, 178, 0.12)");
  const errorColor = useColorModeValue("red.700", "red.200");

  // The box grows with its text up to its maxH, and scrolls only beyond that
  useEffect(() => {
    const { style } = inputRef.current;
    style.height = "auto";
    style.height = `${inputRef.current.scrollHeight}px`;
    style.overflowY = inputRef.current.scrollHeight > inputRef.current.clientHeight + 1 ? "auto" : "hidden";
  }, [inputRef, draft, isJob, isWide]);

  return (
    <Box
      as="form"
      px={3}
      pt={3}
      pb={2.5}
      borderTopWidth="1px"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      {error && (
        <Box role="alert" mb={2} px={3} py={2} borderRadius="lg" bg={errorBg} color={errorColor} fontSize="xs" lineHeight="1.5" textAlign="left">
          <RichText text={error.replace("Contact page", "[$&](/contact)")} onNavigate={onNavigate} />
        </Box>
      )}
      {isUsedUp && !error && (
        <Box role="status" mb={2} px={1} fontSize="xs" lineHeight="1.5" textAlign="left">
          <RichText text="No messages left today. The suggested questions still work, or use the [Contact page](/contact)." onNavigate={onNavigate} />
        </Box>
      )}
      <Box
        p={1.5}
        pl={3.5}
        bg={inputBg}
        borderWidth="1px"
        borderRadius="2xl"
        transition="border-color 0.2s ease, box-shadow 0.2s ease"
        _focusWithin={{ borderColor: "teal.400", boxShadow: "0 0 0 1px var(--chakra-colors-teal-400)" }}
      >
        {isJob && (
          <Tag mt={1} mb={1} ml={-1} size="sm" colorScheme="teal" borderRadius="full">
            <TagLabel>Job match</TagLabel>
            <TagCloseButton aria-label="Leave job match" onClick={onLeaveJob} />
          </Tag>
        )}
        <Flex align="flex-end" gap={2}>
          <Textarea
            ref={inputRef}
            aria-label={isJob ? "Job description" : "Your question"}
            dir="auto"
            placeholder={isJob ? "Paste the job description…" : "Ask a question…"}
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends, Shift+Enter adds a line; Enter that confirms an IME suggestion does neither
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              onSend();
            }}
            maxLength={maxLength}
            rows={isJob ? 3 : 1}
            variant="unstyled"
            minH={0}
            maxH="8rem"
            py={1.5}
            resize="none"
            lineHeight="1.4"
            fontSize={{ base: "md", md: "sm" }}
            _placeholder={{ color: "inherit", opacity: 0.6 }}
          />
          <IconButton
            key={isWaiting ? "stop" : "send"} // never the same button, so a click on Stop can't end as a submit
            type={isWaiting ? "button" : "submit"}
            icon={isWaiting ? <FaStop /> : <FaPaperPlane />}
            aria-label={isWaiting ? "Stop answering" : "Send"}
            title={isWaiting ? "Stop answering" : "Send"}
            size="sm"
            isRound
            flexShrink={0}
            color="white"
            bg="teal.600"
            _hover={{ bg: "teal.500", _disabled: { bg: "teal.600" } }}
            isDisabled={!isWaiting && !draft.trim()}
            onClick={(e) => isWaiting && e.detail < 2 && onStop()} // not the second half of a double click on Send
          />
        </Flex>
      </Box>
      {draft.length > maxLength * 0.9 && (
        <Text role="status" mt={1.5} px={1} fontSize="xs" textAlign="right" color={draft.length >= maxLength ? errorColor : undefined}>
          {draft.length.toLocaleString()} of {maxLength.toLocaleString()} characters
        </Text>
      )}
      <Text mt={2} px={1} fontSize="xs" lineHeight="1.4" opacity={0.7} textAlign="left">
        {isNew
          ? "AI answers can be wrong. Questions and answers are saved for 30 days to improve this site, so please don't share personal details."
          : "AI can be wrong. Avoid personal details."}
      </Text>
    </Box>
  );
}
ChatComposer.propTypes = {
  inputRef: PropTypes.object.isRequired,
  draft: PropTypes.string.isRequired,
  onDraft: PropTypes.func.isRequired,
  maxLength: PropTypes.number.isRequired,
  isJob: PropTypes.bool.isRequired,
  onLeaveJob: PropTypes.func.isRequired,
  isWaiting: PropTypes.bool.isRequired,
  onSend: PropTypes.func.isRequired,
  onStop: PropTypes.func.isRequired,
  error: PropTypes.string.isRequired,
  isUsedUp: PropTypes.bool.isRequired,
  isNew: PropTypes.bool.isRequired,
  isWide: PropTypes.bool.isRequired,
  onNavigate: PropTypes.func.isRequired,
};
