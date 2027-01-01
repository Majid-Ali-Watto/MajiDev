/** @format */
import { Suspense } from "react";
import PropTypes from "prop-types";
import { Element } from "react-scroll";
import StatsSkeleton from "../skeletons/StatsSkeleton";
import Recommendations from "./Recommendations";
import lazyWithReload from "../utils/lazyWithReload";

const Stats = lazyWithReload(() => import("./Stats"));
const FeaturedProjects = lazyWithReload(() => import("./FeaturedProjects"));
import {
  Box,
  Heading,
  Text,
  HStack,
  Icon,
  Highlight,
  Flex,
  Skeleton,
  usePrefersReducedMotion,
} from "@chakra-ui/react";
import AnimatedText from "./Animate";
import { devLocation } from "../data/generic-data";
import { motion } from "framer-motion";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";
import { getTotalExperince } from "../utils/getExpYears";
import useContent from "../hooks/useContent";
import { FaMapMarkerAlt, FaCode } from "react-icons/fa";

const FALLBACK_IMAGE = "/majid2.webp";
const DEFAULT_ABOUT =
  "I'm a full stack software engineer with Y-M-D of experience, building web platforms with Vue, Nuxt, React, Python and FastAPI. I also make AI developer tools: ShadowDev turns Jira tickets into tested pull requests, and SQLiteMCP Studio and mssql-mcp give AI assistants controlled access to databases.";

// "4Y 1M" → "4 years and 1 month"
const inWords = (total) =>
  total
    .match(/\d+/g)
    .map((n, i) => Number(n) && `${n} ${i ? "month" : "year"}${n === "1" ? "" : "s"}`)
    .filter(Boolean)
    .join(" and ");

// The floating, tilted frame around the profile photo; holds the photo or, while it loads, a placeholder of the same size
function PhotoFrame({ children }) {
  const reduceMotion = usePrefersReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={
        reduceMotion
          ? { opacity: 1, scale: 1 }
          : { opacity: 1, scale: 1, y: [0, -8, 0] }
      }
      transition={{
        opacity: { duration: 1 },
        scale: { duration: 1 },
        y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      <Box
        role="group"
        position="relative"
        w={{ base: "clamp(150px, 50vw, 200px)", md: "clamp(220px, 27vw, 440px)" }}
        aspectRatio={1}
      >
        <Box
          aria-hidden
          position="absolute"
          inset={0}
          borderRadius="3xl"
          bg="teal.500"
          transform="rotate(6deg)"
          boxShadow="lg"
          transition="transform 0.5s ease"
          _groupHover={{ transform: "rotate(0deg) scale(1.04)" }}
        />
        {children}
        <Flex
          aria-hidden
          position="absolute"
          right="-0.5rem"
          bottom="1rem"
          boxSize={{ base: 9, md: 12 }}
          align="center"
          justify="center"
          borderRadius="xl"
          bg="card"
          color="teal.500"
          _dark={{ color: "teal.300" }}
          boxShadow="lg"
        >
          <Icon as={FaCode} />
        </Flex>
      </Box>
    </motion.div>
  );
}

PhotoFrame.propTypes = {
  children: PropTypes.node.isRequired,
};

const photoProps = {
  position: "relative",
  w: "100%",
  h: "100%",
  borderRadius: "3xl",
  borderWidth: "4px",
  borderColor: "panel",
};

// The admin's photo (useContent "photo": fetched apart from the intro text), else the built-in one
function ProfilePhoto({ alt }) {
  const { imageBase64 } = useContent("photo");
  return (
    <Box
      as="img"
      src={imageBase64 || FALLBACK_IMAGE}
      alt={alt}
      decoding="async"
      onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)}
      objectFit="cover"
      transition="transform 0.5s ease"
      _groupHover={{ transform: "translate(-4px, -4px)" }}
      {...photoProps}
    />
  );
}

ProfilePhoto.propTypes = {
  alt: PropTypes.string.isRequired,
};

MyIntro.propTypes = {
  Contact: PropTypes.elementType.isRequired,
};

export default function MyIntro({
  Contact,
}) {
  const { devName } = useContent("settings");
  const { experience } = useContent("stats"); // job dates only, for the total
  const { paragraph: about } = useContent("about");
  const aboutText = (about || DEFAULT_ABOUT).replace("Y-M-D", inWords(getTotalExperince(experience)));

  return (
    <>
      {/* The intro and the figures fill the first screen down to the chat button, up to a limit on tall ones */}
      <Flex direction="column" minH={{ md: "min(calc(100dvh - 11rem), 52rem)" }}>
        <Box as={Element} id="home" flex={1} display="flex" flexDirection={{ base: "column-reverse", md: "row" }} alignItems="center" gap={{ base: 8, lg: 12 }} px={{ base: 2, xl: 8 }} pt={{ base: 4, md: 0 }} pb={8}>
          <Box flex={1.4} minW={0}>
            <motion.div initial="hidden" whileInView="visible" variants={fadeInUp} viewport={{ once: true }}>
              <Heading as="h1" fontSize="clamp(2.5rem, 4.5vw, 4rem)" lineHeight="1.1" letterSpacing="tight" textAlign="left">
                {devName}
              </Heading>
              <AnimatedText />
              <HStack spacing={1.5} mt={2} opacity={0.7} fontSize="sm">
                <Icon as={FaMapMarkerAlt} aria-hidden />
                <Text>{devLocation}</Text>
              </HStack>

              <Text mt={5} mb={7} maxW="44rem" fontSize={{ base: "md", "2xl": "lg" }} lineHeight="1.7">
                <Highlight
                  query={[
                    "full stack software engineer",
                    "Vue.js",
                    "Nuxt.js",
                    "React",
                    "TypeScript",
                    "Python",
                    "FastAPI",
                    "gRPC",
                    "Kafka",
                    "LocalhostOnly.tech",
                    "Vue",
                    "Nuxt",
                    "ShadowDev",
                    "SQLiteMCP Studio",
                    "mssql-mcp",
                  ]}
                  styles={{ color: "inherit", fontWeight: "600" }}
                >
                  {aboutText}
                </Highlight>
              </Text>

              <Contact />
            </motion.div>
          </Box>

          <Flex flex={1} justify="center">
            <PhotoFrame>
              {/* The text never waits for the photo: until it arrives, a placeholder holds its place */}
              <Suspense fallback={<Skeleton {...photoProps} startColor="whiteAlpha.300" endColor="whiteAlpha.500" />}>
                <ProfilePhoto alt={devName ? `${devName}'s profile` : "Developer's profile image"} />
              </Suspense>
            </PhotoFrame>
          </Flex>
        </Box>

        <Suspense fallback={StatsSkeleton}>
          <Stats />
        </Suspense>
      </Flex>

      <Suspense fallback={null}>
        <FeaturedProjects />
      </Suspense>

      <Recommendations />
    </>
  );
}
