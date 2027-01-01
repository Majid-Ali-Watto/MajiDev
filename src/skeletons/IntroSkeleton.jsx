import { Box, Flex, HStack, Skeleton, SkeletonText, Stack } from "@chakra-ui/react";
import StatsSkeleton from "./StatsSkeleton";

// Mirrors components/Intro: same height, photo size and text, over the figures
const IntroSkeleton = (
  <Flex direction="column" minH={{ md: "min(calc(100dvh - 11rem), 52rem)" }}>
    <Flex flex={1} direction={{ base: "column-reverse", md: "row" }} align="center" gap={{ base: 8, lg: 12 }} px={{ base: 2, xl: 8 }} pb={8}>
      <Stack spacing={5} flex={1.4} w="100%" minW={0}>
        <Skeleton height="clamp(2.5rem, 4.5vw, 4rem)" width="60%" />
        <Skeleton height="2rem" width="45%" />
        <Skeleton height="14px" width="9rem" />
        <SkeletonText maxW="44rem" noOfLines={6} spacing={3} skeletonHeight="14px" />
        <HStack spacing={3}>
          <Skeleton height="40px" width="9rem" borderRadius="md" />
          <Skeleton height="40px" width="7rem" borderRadius="md" />
        </HStack>
        <HStack spacing={2}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} boxSize="2.75rem" borderRadius="xl" />
          ))}
        </HStack>
      </Stack>
      <Flex flex={1} justify="center">
        <Skeleton w={{ base: "clamp(150px, 50vw, 200px)", md: "clamp(220px, 27vw, 440px)" }} aspectRatio={1} borderRadius="3xl" />
      </Flex>
    </Flex>
    <Box>{StatsSkeleton}</Box>
  </Flex>
);

export default IntroSkeleton;
