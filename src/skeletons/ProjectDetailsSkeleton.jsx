import { Box, Flex, SimpleGrid, Skeleton, SkeletonText, Stack } from "@chakra-ui/react";

// Mirrors components/ProjectDetails
const ProjectDetailsSkeleton = (
  <Box>
    <Skeleton height="1.25rem" width="7rem" mb={5} />
    <Flex direction={{ base: "column", lg: "row" }} gap={[6, 8]} align="center">
      <Stack flex={1} w="100%" spacing={4}>
        <Skeleton height="2.5rem" width="60%" />
        <SkeletonText noOfLines={4} spacing={3} skeletonHeight="14px" />
        <Skeleton height="2.5rem" width="10rem" borderRadius="md" />
      </Stack>
      <Skeleton flex={1} w="100%" aspectRatio="16 / 9" borderRadius="2xl" />
    </Flex>
    <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={[3, 4, 6]} mt={[6, 8]}>
      {[1, 2].map((i) => (
        <Skeleton key={i} height="11rem" borderRadius="2xl" />
      ))}
    </SimpleGrid>
  </Box>
);

export default ProjectDetailsSkeleton;
