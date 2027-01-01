import { Badge, Box, Flex, Grid, Heading, Highlight, HStack, Icon, ListItem, Tag, Text, UnorderedList } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { FaLinkedin, FaLocationDot, FaUpRightFromSquare } from "react-icons/fa6";
import { Element } from "react-scroll";
import PropTypes from "prop-types";
import useContent from "../hooks/useContent";
import SectionHeader from "../ui/SectionHeader";
import MyAccordion from "../ui/Accordion";
import TimelineCard from "../ui/TimelineCard";
import Education from "./Education";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";
import { getExperienceYear } from "../utils/getExpYears";
import { mentionedSkills } from "../utils/jobMatch";
import { monthYear } from "../utils/parseDate";

const isCurrent = ({ endDate }) => endDate === "Present";

function duration({ startDate, endDate }) {
  const { years, months } = getExperienceYear(startDate, endDate, true);
  const parts = [years && `${years} yr${years > 1 ? "s" : ""}`, months && `${months} mo${months > 1 ? "s" : ""}`].filter(Boolean);
  return parts.join(" ") || "Under a month";
}

// The technologies a job's text names
const skillsIn = (job, skills) => mentionedSkills(JSON.stringify(job.projects.map(({ about, description }) => [about, description.map((item) => item.description)])), skills);

const Dates = ({ job, ...props }) => (
  <Box {...props}>
    <Text fontWeight="600">
      {monthYear(job.startDate)} – {monthYear(job.endDate)}
    </Text>
    <Text fontSize="sm" opacity={0.7}>
      {duration(job)}
    </Text>
  </Box>
);
Dates.propTypes = { job: PropTypes.object.isRequired };

export default function Experience() {
  const jobs = useContent("experience");
  const skills = useContent("skills");

  return (
    <Element id="experience">
      <SectionHeader heading="Experience" />

      {jobs.map((job, index) => (
        // The dates, the line with a dot per job, and the card. On small screens the dates move into the card.
        <Grid key={index} templateColumns={{ base: "0.75rem minmax(0, 1fr)", lg: "10rem 0.75rem minmax(0, 1fr)" }} columnGap={[3, 5, 6]}>
          <Dates job={job} display={{ base: "none", lg: "block" }} position="sticky" top="6rem" alignSelf="start" pt={6} textAlign="right" sx={{ p: { textAlign: "right" } }} />

          <Flex direction="column" align="center" aria-hidden>
            <Box width="2px" height={[5, 7]} flexShrink={0} bg={index ? "chakra-border-color" : "transparent"} />
            <Box boxSize={3} flexShrink={0} borderRadius="full" borderWidth="2px" borderColor="teal.400" bg={isCurrent(job) ? "teal.400" : "transparent"} />
            <Box width="2px" flex={1} bg={index < jobs.length - 1 ? "chakra-border-color" : "transparent"} />
          </Flex>

          <Box minW={0} pb={index < jobs.length - 1 ? [4, 6] : 0}>
            <motion.div initial="hidden" whileInView="visible" variants={fadeInUp} viewport={{ once: true }}>
              <TimelineCard>
                <Flex align="center" wrap="wrap" columnGap={3} rowGap={1}>
                  <Heading as="h5" size="md" textAlign="left">
                    {job.role}
                  </Heading>
                  {isCurrent(job) && (
                    <Badge colorScheme="teal" borderRadius="full" px={3} py={0.5}>
                      Current
                    </Badge>
                  )}
                </Flex>
                <Flex mt={1} align="center" wrap="wrap" columnGap={4} rowGap={1}>
                  <HStack
                    {...(job.link && { as: "a", href: job.link, target: "_blank", rel: "noopener noreferrer", _hover: { textDecoration: "underline" } })}
                    spacing={2}
                    fontWeight="600"
                    color="teal.500"
                    _dark={{ color: "teal.300" }}
                  >
                    {job.link && <Icon as={/linkedin\.com/.test(job.link) ? FaLinkedin : FaUpRightFromSquare} aria-hidden />}
                    <span>{job.company}</span>
                  </HStack>
                  {job.location && (
                    <HStack spacing={1.5} fontSize="sm" opacity={0.75}>
                      <Icon as={FaLocationDot} aria-hidden />
                      <Text>{job.location}</Text>
                    </HStack>
                  )}
                </Flex>
                <Dates job={job} display={{ base: "flex", lg: "none" }} mt={2} fontSize="sm" flexWrap="wrap" columnGap={3} />

                <Flex wrap="wrap" gap={1.5} mt={4} mb={5}>
                  {skillsIn(job, skills).map((label) => (
                    <Tag key={label} size="sm" borderRadius="full">
                      {label}
                    </Tag>
                  ))}
                </Flex>

                {/* The first project of each role starts open */}
                {job.projects.map((project, pIndex) => (
                  <MyAccordion key={pIndex} defaultOpen={pIndex === 0} title={project.name || "Project Details"} about={project.about}>
                    <UnorderedList display="block" ml={5} sx={{ columnGap: 12, columns: { xl: project.description.length > 3 ? 2 : 1 } }}>
                      {project.description.map(({ description, highlightQuery }, i) => (
                        <ListItem key={i} listStyleType="disc" pb={2} lineHeight="1.6" sx={{ breakInside: "avoid", "::marker": { color: "teal.400" } }}>
                          <Highlight query={highlightQuery} styles={{ color: "inherit", fontWeight: "600" }}>
                            {description}
                          </Highlight>
                        </ListItem>
                      ))}
                    </UnorderedList>
                  </MyAccordion>
                ))}
              </TimelineCard>
            </motion.div>
          </Box>
        </Grid>
      ))}
      <Education />
    </Element>
  );
}
