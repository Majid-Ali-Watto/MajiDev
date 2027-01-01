import { Box, Card, CardBody, Flex, Heading, HStack, Icon, Text } from "@chakra-ui/react";
import { FaCalendarAlt, FaGraduationCap, FaUniversity } from "react-icons/fa";
import useContent from "../hooks/useContent";
import useScrollToHash from "../hooks/useScrollToHash";
import CardGrid from "../ui/CardGrid";
import CardImage from "../ui/CardImage";
import SectionHeader from "../ui/SectionHeader";

// Under the jobs on the Experience page
const Education = () => {
  const ref = useScrollToHash("education");
  const educationData = useContent("education");

  return (
    <Box as="section" id="education" ref={ref} mt={[8, 12]} scrollMarginTop="6rem">
      <SectionHeader as="h2" heading="Education" />

      <CardGrid>
        {educationData.map(({ degree, institution, duration, imgURL, imgCaption }, index) => (
          <Card
            key={index}
            height="100%"
            variant="filled"
            bg="card"
            borderRadius="2xl"
            overflow="hidden"
            role="group"
            transition="transform 0.3s ease, box-shadow 0.3s ease"
            _hover={{ transform: "translateY(-4px)", boxShadow: "xl" }}
          >
            {imgURL && <CardImage src={imgURL} alt={`Campus of ${institution}`} title={imgCaption} aspectRatio="3 / 2" />}

            <CardBody p={[4, 6]}>
              <Flex gap={4} align="flex-start">
                <Flex boxSize={12} flexShrink={0} align="center" justify="center" borderRadius="xl" bg="teal.500" color="white">
                  <Icon as={FaGraduationCap} boxSize={6} aria-hidden />
                </Flex>

                <Box minW={0}>
                  <Heading as="h3" size="md" lineHeight="1.3">
                    {degree}
                  </Heading>
                  <HStack mt={2} color="teal.500" _dark={{ color: "teal.300" }} fontWeight="600">
                    <Icon as={FaUniversity} flexShrink={0} aria-hidden />
                    <Text>{institution}</Text>
                  </HStack>
                  {duration && (
                    <HStack mt={2} fontSize="sm" opacity={0.75}>
                      <Icon as={FaCalendarAlt} flexShrink={0} aria-hidden />
                      <Text>{duration}</Text>
                    </HStack>
                  )}
                </Box>
              </Flex>
            </CardBody>
          </Card>
        ))}
      </CardGrid>
    </Box>
  );
};

export default Education;
