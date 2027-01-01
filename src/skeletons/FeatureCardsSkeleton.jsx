import { Box, Flex, HStack, SimpleGrid, Skeleton, SkeletonText } from "@chakra-ui/react";
import SectionHeadingSkeleton from "./SectionHeadingSkeleton";

// Mirrors ui/FeatureCards (Services, Blogs, Packages)
const FeatureCardsSkeleton = (
  <Box>
    {SectionHeadingSkeleton}
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={[3, 4, 6]}>
      {[1, 2, 3, 4].map((i) => (
        <Flex key={i} direction={{ base: "column", "2xl": "row" }} bg="card" borderRadius="2xl" overflow="hidden">
          <Skeleton flexShrink={0} alignSelf="center" width={{ base: "100%", "2xl": "50%" }} ml={{ "2xl": 6 }} my={{ "2xl": 6 }} borderRadius={{ "2xl": "xl" }} aspectRatio="16 / 9" />
          <Box flex={1} p={[4, 6]}>
            <Skeleton height="1.4rem" width="65%" />
            <SkeletonText mt={4} noOfLines={4} spacing={3} skeletonHeight="14px" />
            <HStack spacing={1.5} mt={5}>
              {[3, 4, 5].map((w) => (
                <Skeleton key={w} height="1.25rem" width={`${w}rem`} borderRadius="full" />
              ))}
            </HStack>
            <Skeleton mt={5} height="2rem" width="5rem" borderRadius="md" />
          </Box>
        </Flex>
      ))}
    </SimpleGrid>
  </Box>
);

export default FeatureCardsSkeleton;
