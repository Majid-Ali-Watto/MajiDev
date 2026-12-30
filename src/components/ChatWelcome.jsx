import { Suspense } from "react";
import PropTypes from "prop-types";
import { Box, Button, Icon, SimpleGrid, Skeleton, Stack, Text, useColorModeValue } from "@chakra-ui/react";
import { FaBriefcase, FaChevronRight, FaFileAlt } from "react-icons/fa";
import useStarters from "../hooks/useStarters";

function Action({ icon, title, children, onClick }) {
  const hoverBg = useColorModeValue("teal.50", "whiteAlpha.100");
  return (
    <Button
      variant="outline"
      h="auto"
      p={3}
      borderRadius="xl"
      display="block"
      textAlign="start"
      whiteSpace="normal"
      lineHeight="1.4"
      fontSize="xs"
      _hover={{ bg: hoverBg, borderColor: "teal.400" }}
      onClick={onClick}
    >
      <Icon as={icon} color="teal.400" mr={2} verticalAlign="-0.15em" />
      {title}
      <Box as="span" display="block" mt={1} fontWeight="400" opacity={0.7}>
        {children}
      </Box>
    </Button>
  );
}
Action.propTypes = { icon: PropTypes.elementType.isRequired, title: PropTypes.string.isRequired, children: PropTypes.node.isRequired, onClick: PropTypes.func.isRequired };

function Questions({ onPick }) {
  const hoverBg = useColorModeValue("gray.100", "whiteAlpha.100");
  return useStarters().map((starter) => (
    <Button
      key={starter.question}
      variant="ghost"
      h="auto"
      minH={8}
      px={2}
      py={1.5}
      borderRadius="lg"
      justifyContent="space-between"
      textAlign="start"
      whiteSpace="normal"
      lineHeight="1.4"
      fontSize="xs"
      fontWeight="500"
      rightIcon={<Icon as={FaChevronRight} boxSize={2} color="teal.400" />}
      _hover={{ bg: hoverBg }}
      onClick={() => onPick(starter)}
    >
      {starter.question}
    </Button>
  ));
}
Questions.propTypes = { onPick: PropTypes.func.isRequired };

// What an empty chat shows: what the assistant can do, and questions to start with
export default function ChatWelcome({ onMatchJob, onResume, onPick }) {
  return (
    <Box textAlign="left">
      <Text fontSize="sm" lineHeight="1.6" textAlign="left">
        <b>Hi!</b> Ask me about Majid&apos;s experience, skills or projects.
      </Text>
      <SimpleGrid columns={2} spacing={2} mt={3}>
        <Action icon={FaBriefcase} title="Match a job" onClick={onMatchJob}>
          See how it fits
        </Action>
        <Action icon={FaFileAlt} title="Get résumé" onClick={onResume}>
          Choose a version
        </Action>
      </SimpleGrid>
      <Text mt={4} mb={1} fontSize="xs" fontWeight="700" textAlign="left" opacity={0.7}>
        Common questions
      </Text>
      <Stack spacing={0} mx={-2}>
        <Suspense fallback={["45%", "75%", "80%", "85%", "60%"].map((w) => <Skeleton key={w} h={4} w={w} mx={2} my={2} borderRadius="md" />)}>
          <Questions onPick={onPick} />
        </Suspense>
      </Stack>
    </Box>
  );
}
ChatWelcome.propTypes = { onMatchJob: PropTypes.func.isRequired, onResume: PropTypes.func.isRequired, onPick: PropTypes.func.isRequired };
