import { Box, Flex, HStack, SimpleGrid, Skeleton, SkeletonText, Stack } from "@chakra-ui/react";
import SectionHeadingSkeleton from "./SectionHeadingSkeleton";

// Mirrors components/Company: the introduction beside the website's screenshot, then the service cards
const CompanySkeleton = (
  <Box>
    {SectionHeadingSkeleton}
    <Stack spacing={[3, 4, 6]}>
      <Flex direction={{ base: "column", lg: "row" }} bg="card" borderRadius="2xl" overflow="hidden">
        <Stack flex={1} justify="center" spacing={5} p={[5, 8, 10]}>
          <HStack spacing={4}>
            <Skeleton boxSize={14} borderRadius="xl" />
            <Skeleton height="1.5rem" width="12rem" />
          </HStack>
          <Skeleton height="2.5rem" width="85%" />
          <SkeletonText noOfLines={4} spacing={3} skeletonHeight="14px" maxW="65ch" />
          <HStack spacing={3}>
            <Skeleton height="40px" width="9rem" borderRadius="md" />
            <Skeleton height="40px" width="8rem" borderRadius="md" />
          </HStack>
        </Stack>
        <Box flex={{ lg: 1 }} pt={[6, 8, 12]} pl={[6, 8, 12]}>
          <Skeleton height="100%" aspectRatio="16 / 10" borderTopLeftRadius="xl" />
        </Box>
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} spacing={[3, 4, 6]}>
        {[1, 2, 3, 4].map((i) => (
          <Box key={i} p={[4, 6]} bg="card" borderRadius="2xl">
            <HStack spacing={3}>
              <Skeleton boxSize={10} flexShrink={0} borderRadius="lg" />
              <Skeleton height="1.2rem" width="60%" />
            </HStack>
            <SkeletonText mt={4} noOfLines={2} spacing={2} skeletonHeight="12px" />
          </Box>
        ))}
      </SimpleGrid>
    </Stack>
  </Box>
);

export default CompanySkeleton;
