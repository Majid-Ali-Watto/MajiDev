import { Box, Flex, Grid, Skeleton, Stack } from "@chakra-ui/react";
import SectionHeadingSkeleton from "./SectionHeadingSkeleton";

// Mirrors components/Skills: a panel per category, with a tile per skill
const SkillsSkeleton = (
  <Box>
    {SectionHeadingSkeleton}
    <Stack spacing={[3, 4]}>
      {[19, 6, 7, 9].map((count) => (
        <Grid key={count} templateColumns={{ base: "minmax(0, 1fr)", lg: "13rem minmax(0, 1fr)" }} gap={[4, 5, 6]} p={[4, 6]} bg="card" borderRadius="2xl">
          <Flex align="center" alignSelf="start" gap={4}>
            <Skeleton boxSize={12} flexShrink={0} borderRadius="xl" />
            <Box flex={1}>
              <Skeleton height="1.1rem" width="70%" />
              <Skeleton height="14px" width="45%" mt={2} />
            </Box>
          </Flex>
          <Grid gap={[2, 3]} templateColumns={{ base: "repeat(auto-fill, minmax(8.5rem, 1fr))", md: "repeat(auto-fill, minmax(10.5rem, 1fr))" }}>
            {Array.from({ length: count }, (_, i) => (
              <Skeleton key={i} height="2.6rem" borderRadius="lg" />
            ))}
          </Grid>
        </Grid>
      ))}
    </Stack>
  </Box>
);

export default SkillsSkeleton;
