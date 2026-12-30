import { Suspense, useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Flex, Progress, Skeleton, Text } from "@chakra-ui/react";
import { FaFileAlt } from "react-icons/fa";
import useContent from "../hooks/useContent";
import useResumePicker from "../hooks/useResumePicker";
import { matchScore, pickResume } from "../utils/jobMatch";
import printResume from "../utils/printResume";

function BestResume({ job }) {
  const resumes = useContent("resumes");
  const skills = useContent("skills").flatMap(({ items }) => items.map(({ label }) => label));
  const openPicker = useResumePicker();
  const [isBusy, setIsBusy] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const resume = pickResume(job, resumes, skills);

  const print = async () => {
    setIsBusy(true);
    setHasFailed(false);
    try {
      await printResume(resume);
    } catch (err) {
      console.error("Résumé print failed:", err);
      setHasFailed(true);
    } finally {
      setIsBusy(false);
    }
  };
  const open = resume?.print === false ? { as: "a", href: resume.url, target: "_blank", rel: "noreferrer" } : { onClick: print, isLoading: isBusy, loadingText: "Preparing" };

  return (
    <Flex mt={3} gap={2} wrap="wrap">
      {resume && (
        <Button size="xs" h="auto" minH={7} py={1} whiteSpace="normal" textAlign="left" colorScheme="teal" leftIcon={<FaFileAlt />} {...open}>
          Best résumé: {resume.title}
        </Button>
      )}
      <Button size="xs" h={7} variant="ghost" onClick={openPicker}>
        {resume ? "Other versions" : "Get résumé"}
      </Button>
      {hasFailed && (
        <Text role="alert" fontSize="xs" color="red.400">
          Couldn&apos;t prepare that résumé. Please try again.
        </Text>
      )}
    </Flex>
  );
}
BestResume.propTypes = { job: PropTypes.string.isRequired };

// Under an answer that compares a job with the portfolio: the score, and the résumé version that suits the job
export default function JobMatch({ answer, job }) {
  const score = matchScore(answer);
  if (!score) return null;
  return (
    <Box w="95%" p={3} borderWidth="1px" borderRadius="xl" textAlign="left">
      <Flex justify="space-between" align="baseline" wrap="wrap" columnGap={2} mb={2}>
        <Text fontSize="sm" fontWeight="700">
          {score.percent}% match
        </Text>
        <Text fontSize="xs" textAlign="left" opacity={0.7}>
          {score.summary}
        </Text>
      </Flex>
      <Progress value={score.percent} size="sm" colorScheme="teal" borderRadius="full" aria-label="Match" />
      <Suspense fallback={<Skeleton mt={3} h={8} borderRadius="md" />}>
        <BestResume job={job} />
      </Suspense>
    </Box>
  );
}
JobMatch.propTypes = { answer: PropTypes.string.isRequired, job: PropTypes.string.isRequired };
