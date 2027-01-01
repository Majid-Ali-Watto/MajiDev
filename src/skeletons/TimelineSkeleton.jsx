import { Box, Flex, Grid, HStack, Skeleton, SkeletonCircle, SkeletonText } from "@chakra-ui/react";
import SectionHeadingSkeleton from "./SectionHeadingSkeleton";

// Mirrors components/Experience: the dates, the line with a dot per job, and its card
const TimelineSkeleton = (
  <Box>
    {SectionHeadingSkeleton}
    {[1, 2, 3].map((i) => (
      <Grid key={i} templateColumns={{ base: "0.75rem minmax(0, 1fr)", lg: "10rem 0.75rem minmax(0, 1fr)" }} columnGap={[3, 5, 6]}>
        <Flex display={{ base: "none", lg: "flex" }} direction="column" align="flex-end" gap={2} pt={6}>
          <Skeleton height="1.1rem" width="90%" />
          <Skeleton height="14px" width="50%" />
        </Flex>
        <SkeletonCircle boxSize={3} mt={[5, 7]} />
        <Box bg="card" borderRadius="2xl" p={[4, 6]} mb={[4, 6]}>
          <Skeleton height="1.4rem" width="45%" />
          <Skeleton height="1rem" width="30%" mt={2} />
          <HStack spacing={1.5} mt={4}>
            {[3, 4, 5, 4].map((w, j) => (
              <Skeleton key={j} height="1.25rem" width={`${w}rem`} borderRadius="full" />
            ))}
          </HStack>
          <SkeletonText noOfLines={4} spacing={3} skeletonHeight="13px" mt={6} />
        </Box>
      </Grid>
    ))}
  </Box>
);

export default TimelineSkeleton;
