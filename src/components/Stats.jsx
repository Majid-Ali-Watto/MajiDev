import { Box, SimpleGrid, Text, Icon, Flex } from "@chakra-ui/react";
import { FaBriefcase, FaBuilding, FaProjectDiagram, FaNpm } from "react-icons/fa";
import { motion } from "framer-motion";
import { fadeInUp } from "../data/fadeInUpTransitionConfig";
import { getTotalExperince } from "../utils/getExpYears";
import useContent from "../hooks/useContent";

export default function Stats() {
  // Figures only (statsFor in data/siteContent), not the experience/projects/packages sections themselves
  const { experience, projects, packages } = useContent("stats");
  const stats = [
    {
      label: "Experience",
      value: `${parseInt(getTotalExperince(experience))}+ years`,
      icon: FaBriefcase,
    },
    {
      label: "Companies",
      value: `${experience.length}`,
      icon: FaBuilding,
    },
    {
      label: "Projects",
      value: `${projects}`,
      icon: FaProjectDiagram,
    },
    {
      label: "npm Packages",
      value: `${packages}`,
      icon: FaNpm,
    },
  ];

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      variants={fadeInUp}
      viewport={{ once: true }}
    >
      <SimpleGrid columns={{ base: 2, lg: 4 }} spacing={[3, 4, 6]}>
        {stats.map((stat) => (
          <Flex key={stat.label} align="center" gap={[3, 4]} p={[3, 4]} borderRadius="2xl" bg="card">
            <Flex align="center" justify="center" boxSize={[9, 12]} flexShrink={0} borderRadius="xl" bg="teal.500" color="white">
              <Icon as={stat.icon} boxSize={[4, 5]} aria-hidden />
            </Flex>
            <Box minW={0}>
              <Text fontSize={["lg", "2xl"]} fontWeight="800" lineHeight="1.2">
                {stat.value}
              </Text>
              <Text fontSize={["xs", "sm"]} opacity={0.7}>
                {stat.label}
              </Text>
            </Box>
          </Flex>
        ))}
      </SimpleGrid>
    </motion.div>
  );
}
