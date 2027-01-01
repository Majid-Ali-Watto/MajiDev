import { Box, Flex, Grid, HStack, SimpleGrid, Skeleton, SkeletonText } from "@chakra-ui/react";
import SectionHeadingSkeleton from "./SectionHeadingSkeleton";

// Mirrors components/ContactPage: the message form beside a grid of contact cards
const ContactSkeleton = (
  <Box>
    {SectionHeadingSkeleton}
    <Grid templateColumns={{ base: "minmax(0, 1fr)", lg: "repeat(2, minmax(0, 1fr))" }} gap={[3, 4, 6]}>
      <Box p={[4, 6]} bg="card" borderRadius="2xl">
        <Skeleton height="2.25rem" width="75%" />
        <Skeleton mt={3} height="14px" width="9rem" />
        <SkeletonText mt={4} noOfLines={2} spacing={3} skeletonHeight="14px" />
        <HStack spacing={2} mt={5}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height="2rem" width="5.5rem" borderRadius="full" />
          ))}
        </HStack>
        <Skeleton mt={12} height="2.5rem" borderRadius="md" />
        <Skeleton mt={12} height="160px" borderRadius="md" />
        <HStack spacing={2} mt={4}>
          <Skeleton height="2.5rem" width="6rem" borderRadius="md" />
          <Skeleton height="2.5rem" width="8rem" borderRadius="md" />
        </HStack>
      </Box>
      <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={[3, 4]}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <Flex key={i} align="center" gap={4} p={4} bg="card" borderRadius="2xl">
            <Skeleton boxSize={12} borderRadius="xl" flexShrink={0} />
            <Box flex={1}>
              <Skeleton height="1rem" width="45%" mb={2} />
              <Skeleton height="0.8rem" width="80%" />
            </Box>
          </Flex>
        ))}
      </SimpleGrid>
    </Grid>
  </Box>
);

export default ContactSkeleton;
