import { Box, Flex, SimpleGrid, Skeleton } from "@chakra-ui/react";

// Mirrors components/Stats
const StatsSkeleton = (
  <SimpleGrid columns={{ base: 2, lg: 4 }} spacing={[3, 4, 6]}>
    {[1, 2, 3, 4].map((i) => (
      <Flex key={i} align="center" gap={[3, 4]} p={[3, 4]} borderRadius="2xl" bg="card">
        <Skeleton boxSize={[9, 12]} flexShrink={0} borderRadius="xl" />
        <Box flex={1}>
          <Skeleton height={["1.25rem", "1.6rem"]} width="50%" />
          <Skeleton mt={2} height="12px" width="75%" />
        </Box>
      </Flex>
    ))}
  </SimpleGrid>
);

export default StatsSkeleton;
