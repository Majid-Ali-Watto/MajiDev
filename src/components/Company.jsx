/** @format */

import { Badge, Box, Button, Card, CardBody, Flex, HStack, Heading, Icon, Image, SimpleGrid, Stack, Tag, Text } from "@chakra-ui/react";
import { Element } from "react-scroll";
import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa6";
import { Link as RouterLink } from "react-router-dom";
import SectionHeader from "../ui/SectionHeader";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";
import { FallbackSkillIcon, skillIcons } from "../data/skillIcons";
import useContent from "../hooks/useContent";
import useImageSrc from "../hooks/useImageSrc";

function Company() {
  const { name, link, imgURL, previewURL, tagline, status, description, services, stack } = useContent("company");
  const logo = useImageSrc(imgURL);
  const preview = useImageSrc(previewURL);
  return (
    <Element id="company" className="company">
      <SectionHeader heading="New Venture" />
      <Stack spacing={[3, 4, 6]}>
        <motion.div initial="hidden" whileInView="visible" variants={fadeInUp} viewport={{ once: true }}>
          <Card direction={{ base: "column", lg: "row" }} variant="filled" bg="card" borderRadius="2xl" overflow="hidden">
            <Stack flex={1} minW={0} justify="center" spacing={5} p={[5, 8, 10]}>
              <HStack spacing={4}>
                {logo && <Image src={logo} alt={`${name} logo`} boxSize={14} flexShrink={0} objectFit="contain" />}
                <Flex minW={0} align="center" wrap="wrap" columnGap={3} rowGap={1}>
                  <Text fontSize="xl" fontWeight="700">
                    {name}
                  </Text>
                  {status && (
                    <Badge colorScheme="teal" borderRadius="full" px={3} py={0.5}>
                      {status}
                    </Badge>
                  )}
                </Flex>
              </HStack>
              <Heading as="h5" fontSize={["2xl", "3xl", "4xl"]} lineHeight="1.2" textAlign="left" sx={{ textWrap: "balance" }}>
                {tagline}
              </Heading>
              <Text maxW="65ch" opacity={0.85}>
                {description}
              </Text>
              <Flex gap={3} wrap="wrap">
                {link && (
                  <Button as="a" href={link} target="_blank" rel="noopener noreferrer" colorScheme="teal" rightIcon={<FaArrowRight />}>
                    Visit website
                  </Button>
                )}
                <Button as={RouterLink} to="/contact" variant="soft">
                  Start a project
                </Button>
              </Flex>
              {stack?.length > 0 && (
                <Flex wrap="wrap" gap={1.5}>
                  {stack.map((item) => (
                    <Tag key={item} borderRadius="full">
                      {item}
                    </Tag>
                  ))}
                </Flex>
              )}
            </Stack>

            {/* The website in a browser window that runs off the panel's corner */}
            {preview && (
              <Box flex={{ lg: 1 }} minW={0} bg="teal.500" pt={[6, 8, 12]} pl={[6, 8, 12]}>
                <Flex direction="column" height="100%" borderTopLeftRadius="xl" overflow="hidden" boxShadow="2xl" bg="gray.900">
                  <HStack spacing={1.5} px={4} height={9} flexShrink={0} aria-hidden>
                    {[1, 2, 3].map((dot) => (
                      <Box key={dot} boxSize={2.5} borderRadius="full" bg="whiteAlpha.400" />
                    ))}
                  </HStack>
                  <Image src={preview} alt={`The ${name} website`} flex={1} minH={0} width="100%" aspectRatio="16 / 10" objectFit="cover" objectPosition="left top" />
                </Flex>
              </Box>
            )}
          </Card>
        </motion.div>

        {services?.length > 0 && (
          <SimpleGrid columns={{ base: 1, md: 2, xl: Math.min(services.length, 4) }} spacing={[3, 4, 6]}>
            {services.map(({ title, icon, description: details }, index) => (
              <Card key={index} variant="filled" bg="card" borderRadius="2xl">
                <CardBody p={[4, 6]}>
                  <HStack spacing={3}>
                    <Flex boxSize={10} flexShrink={0} align="center" justify="center" borderRadius="lg" bg="teal.500" color="white">
                      <Icon as={skillIcons[icon] ?? FallbackSkillIcon} boxSize={5} aria-hidden />
                    </Flex>
                    <Heading as="h6" size="sm" textAlign="left">
                      {title}
                    </Heading>
                  </HStack>
                  <Text mt={3} fontSize="sm" opacity={0.8}>
                    {details}
                  </Text>
                </CardBody>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Element>
  );
}

export default Company;
