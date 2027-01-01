import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Alert, AlertIcon, Badge, Box, Button, ButtonGroup, Flex, Heading, IconButton, Skeleton, Stack, Text } from "@chakra-ui/react";
import { FaCheck, FaCopy, FaMagic, FaTrash } from "react-icons/fa";
import { Answer } from "../components/ChatAnswer";
import { API_URL } from "../config/apiUrl";
import { deleteQuestion, loadQuestions } from "./adminStore";
import { callBackend } from "./backend";

const FILTERS = {
  All: () => true,
  "Not in portfolio": ({ answered }) => !answered,
  "Not helpful": ({ good }) => good === false,
};

// A line for majidev-backend's evals/cases.json, to complete with what a good answer says
const testCase = (question) =>
  JSON.stringify({
    name: question.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.slice(0, 5).join("-") ?? "question",
    ask: [question],
    says: [],
  });

function ErrorAlert({ children }) {
  return (
    <Alert status="error" borderRadius="lg" fontSize="sm">
      <AlertIcon />
      {children}
    </Alert>
  );
}
ErrorAlert.propTypes = { children: PropTypes.node.isRequired };

// What the last week's questions without a good answer have in common, written by the AI on request
function Report() {
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setIsLoading(true);
    setError("");
    try {
      setReport(await callBackend("/writing/report"));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box p={4} layerStyle="card">
      <Flex gap={3} align="center" justify="space-between" wrap="wrap">
        <Box flex="1" minW="12rem">
          <Text fontSize="sm" fontWeight="700" textAlign="left">What to add to the portfolio</Text>
          <Text fontSize="xs" textAlign="left" opacity={0.7}>
            From the last 7 days&apos; questions that got no answer or a thumbs down.
          </Text>
        </Box>
        <Button size="xs" colorScheme="teal" leftIcon={<FaMagic />} onClick={load} isLoading={isLoading} loadingText="Reading">
          {report ? "Update" : "Write report"}
        </Button>
      </Flex>
      {error && (
        <Box mt={3}>
          <ErrorAlert>{error}</ErrorAlert>
        </Box>
      )}
      {report && (
        <Box mt={3} fontSize="xs" lineHeight="1.6">
          {report.questions ? <Answer text={report.text} plainLinks /> : "Nothing is missing: every question got an answer, and none a thumbs down."}
        </Box>
      )}
    </Box>
  );
}

function Question({ question, answer, answered, good, askedAt, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  return (
    <Flex gap={3} p={4} layerStyle="card" align="flex-start">
      <Box flex="1" minW={0}>
        <Text fontSize="sm" textAlign="left" whiteSpace="pre-wrap" overflowWrap="anywhere">
          {question}
        </Text>
        <Flex mt={2} gap={2} align="center" wrap="wrap" fontSize="xs">
          <Text fontSize="xs" opacity={0.7}>{askedAt.toDate().toLocaleString()}</Text>
          {!answered && <Badge fontSize="0.625rem" colorScheme="orange">Not in portfolio</Badge>}
          {good !== undefined && <Badge fontSize="0.625rem" colorScheme={good ? "green" : "red"}>{good ? "Helpful" : "Not helpful"}</Badge>}
          {answer && (
            <Button size="xs" variant="link" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>
              {isOpen ? "Hide answer" : "Show answer"}
            </Button>
          )}
          {good === false && (
            <Button
              size="xs"
              variant="link"
              leftIcon={isCopied ? <FaCheck /> : <FaCopy />}
              title="Paste it into evals/cases.json in majidev-backend and fill in what a good answer says"
              onClick={() => navigator.clipboard.writeText(testCase(question)).then(() => setIsCopied(true))}
            >
              {isCopied ? "Copied" : "Copy as test case"}
            </Button>
          )}
        </Flex>
        {isOpen && (
          <Box mt={3} p={3} borderRadius="lg" bg="tile" fontSize="xs" lineHeight="1.6" overflowWrap="anywhere">
            <Answer text={answer} plainLinks />
          </Box>
        )}
      </Box>
      <IconButton icon={<FaTrash />} aria-label="Delete question" size="xs" variant="ghost" onClick={onDelete} />
    </Flex>
  );
}
Question.propTypes = {
  question: PropTypes.string.isRequired,
  answer: PropTypes.string, // not saved before answers were
  answered: PropTypes.bool.isRequired,
  good: PropTypes.bool, // the visitor's thumbs up or down, if any
  askedAt: PropTypes.object.isRequired,
  onDelete: PropTypes.func.isRequired,
};

// Questions visitors asked the chat bot (saved and, after 30 days, deleted by majidev-backend), newest first
export default function Questions() {
  const [questions, setQuestions] = useState(null);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuestions().then(setQuestions, (err) => setError(err.message));
  }, []);

  const remove = async (id) => {
    setError("");
    try {
      await deleteQuestion(id);
      setQuestions((all) => all.filter((question) => question.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const shown = questions?.filter(FILTERS[filter]);

  return (
    <Stack spacing={5}>
      <Box>
        <Heading size="md">Questions</Heading>
        <Text fontSize="sm" textAlign="left" opacity={0.7} mt={1}>
          What visitors asked the chat bot, without anything about who asked. &quot;Not in portfolio&quot; marks questions your content doesn&apos;t answer yet. Deleted after 30 days.
        </Text>
      </Box>
      {API_URL && <Report />}
      <ButtonGroup size="xs" spacing={1}>
        {Object.keys(FILTERS).map((name) => (
          <Button key={name} borderRadius="full" px={3} colorScheme={filter === name ? "teal" : "gray"} aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {name}
          </Button>
        ))}
      </ButtonGroup>
      {error && <ErrorAlert>{error}</ErrorAlert>}
      {!shown && !error && <Skeleton h="4rem" borderRadius="lg" />}
      {shown?.length === 0 && <Text fontSize="sm" opacity={0.7}>No questions yet.</Text>}
      {shown?.map(({ id, ...question }) => (
        <Question key={id} {...question} onDelete={() => remove(id)} />
      ))}
    </Stack>
  );
}
