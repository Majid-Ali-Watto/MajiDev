import { Box, Card, Flex, Grid, Heading, Icon, Stack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import SectionHeader from "../ui/SectionHeader";
import { skillColors } from "../data/skillColors";
import { skillIcons, FallbackSkillIcon } from "../data/skillIcons";
import useContent from "../hooks/useContent";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";

const Skill = ({ label, icon }) => {
  const [light, dark] = [skillColors[icon] ?? ["teal.500", "teal.300"]].flat();
  return (
    <Flex align="center" gap={2.5} minW={0} px={3} py={2.5} borderRadius="lg" bg="tile">
      <Icon as={skillIcons[icon] ?? FallbackSkillIcon} boxSize={5} flexShrink={0} color={light} _dark={{ color: dark ?? light }} aria-hidden />
      <Text fontSize="sm" fontWeight="500" lineHeight="1.3" minW={0}>
        {label}
      </Text>
    </Flex>
  );
};

Skill.propTypes = { label: PropTypes.string.isRequired, icon: PropTypes.string };

// One category: its name on the left (above, on small screens) and a tile per skill
const SkillPanel = ({ label, icon, items }) => (
  <motion.div initial="hidden" whileInView="visible" variants={fadeInUp} viewport={{ once: true }}>
    <Card variant="filled" bg="card" borderRadius="2xl" p={[4, 6]}>
      <Grid templateColumns={{ base: "minmax(0, 1fr)", lg: "13rem minmax(0, 1fr)" }} gap={[4, 5, 6]}>
        <Flex align="center" alignSelf="start" gap={4}>
          <Flex boxSize={12} flexShrink={0} align="center" justify="center" borderRadius="xl" bg="teal.500" color="white">
            <Icon as={skillIcons[icon] ?? FallbackSkillIcon} boxSize={5} aria-hidden />
          </Flex>
          <Box minW={0}>
            <Heading as="h2" size="sm" textAlign="left">
              {label}
            </Heading>
            <Text mt={1} fontSize="sm" opacity={0.7}>
              {items.length} skill{items.length === 1 ? "" : "s"}
            </Text>
          </Box>
        </Flex>
        <Grid gap={[2, 3]} templateColumns={{ base: "repeat(auto-fill, minmax(8.5rem, 1fr))", md: "repeat(auto-fill, minmax(10.5rem, 1fr))" }}>
          {items.map((skill) => (
            <Skill key={skill.label} {...skill} />
          ))}
        </Grid>
      </Grid>
    </Card>
  </motion.div>
);

SkillPanel.propTypes = {
  label: PropTypes.string.isRequired,
  icon: PropTypes.string,
  items: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string.isRequired, icon: PropTypes.string })).isRequired,
};

export default function Skills() {
  const categories = useContent("skills");
  return (
    <Box as="section" id="skills">
      <SectionHeader heading="Skills" />
      <Stack spacing={[3, 4]}>
        {categories.map((category) => (
          <SkillPanel key={category.label} {...category} />
        ))}
      </Stack>
    </Box>
  );
}
