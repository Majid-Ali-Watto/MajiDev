import { useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, HStack, Text } from "@chakra-ui/react";
import { FaMagic } from "react-icons/fa";
import { callBackend } from "./backend";

// Has the AI write a project's description from its fields and GitHub README. The form changes only on "Use this".
export default function DraftButton({ project, onUse }) {
  const [draft, setDraft] = useState("");
  const [isWriting, setIsWriting] = useState(false);
  const [error, setError] = useState("");

  const write = async () => {
    setIsWriting(true);
    setError("");
    try {
      const { title, gLink, stack, description } = project;
      setDraft((await callBackend("/writing/project", { title, gLink: gLink || null, stack: stack ?? [], description: description ?? "" })).text);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsWriting(false);
    }
  };

  return (
    <Box mt={2}>
      <Button size="xs" variant="outline" colorScheme="teal" leftIcon={<FaMagic />} onClick={write} isLoading={isWriting} loadingText="Writing" isDisabled={!project.title}>
        {draft ? "Try again" : project.description ? "Improve with AI" : "Write with AI"}
      </Button>
      {error && (
        <Text mt={2} fontSize="xs" color="red.400" role="alert">
          {error}
        </Text>
      )}
      {draft && (
        <Box mt={2} p={3} borderWidth="1px" borderRadius="lg">
          <Text fontSize="xs" lineHeight="1.6" textAlign="left">
            {draft}
          </Text>
          <HStack mt={2}>
            <Button
              size="xs"
              colorScheme="teal"
              onClick={() => {
                onUse(draft);
                setDraft("");
              }}
            >
              Use this
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setDraft("")}>
              Discard
            </Button>
          </HStack>
        </Box>
      )}
    </Box>
  );
}
DraftButton.propTypes = { project: PropTypes.object.isRequired, onUse: PropTypes.func.isRequired };
